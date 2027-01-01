%struct.Shelf = type { i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"word \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"build/test/arr_sort_loop_payload.txt\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #1
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1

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

define internal { i1, i8*, i64 } @noted(%struct.Shelf* noundef nonnull align 8 dereferenceable(8) nocapture %shelf, { i1, i8*, i64 } %read, i1 noundef zeroext %keeps) #0 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = extractvalue { i1, i8*, i64 } %read, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %read, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %read, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  br i1 %keeps, label %if.then, label %if.end

if.then:
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %res.ok, label %res.alt

res.ok:
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %11 = phi i8* [ %10, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %res.alt ]
  %12 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %shelf, i32 0, i32 0
  store i8* %11, i8** %12, align 8, !tbaa !4
  br label %if.end

if.end:
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %14 = load i1, i1* %13, align 1
  %15 = insertvalue { i1, i8*, i64 } undef, i1 %14, 0
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %17 = load i32, i32* %16, align 4
  %18 = zext i32 %17 to i64
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %20 = load i8*, i8** %19, align 8
  %21 = insertvalue { i1, i8*, i64 } %15, i8* %20, 1
  %22 = insertvalue { i1, i8*, i64 } %21, i64 %18, 2
  ret { i1, i8*, i64 } %22
}

define internal noundef i32 @readBack(%struct.Shelf* noundef nonnull align 8 dereferenceable(8) nocapture %shelf, i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %count.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  store i32 0, i32* %count.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 4
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %i.addr, align 4
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*), i8* %3)
  %5 = call i32 @nish_write_file(i8* %path, i8* %4)
  %6 = icmp eq i32 %5, 0
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %6, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %5, i32* %8, align 4
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %13 = call i32 @nish_read_file(i8* %path, i8** %read.out)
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
  store %struct.nish_result.str.i32* %16, %struct.nish_result.str.i32** %read.addr, align 8
  %21 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %21, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  %24 = insertvalue { i1, i8*, i64 } undef, i1 %23, 0
  %25 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %21, i32 0, i32 2
  %26 = load i32, i32* %25, align 4
  %27 = zext i32 %26 to i64
  %28 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %21, i32 0, i32 1
  %29 = load i8*, i8** %28, align 8
  %30 = insertvalue { i1, i8*, i64 } %24, i8* %29, 1
  %31 = insertvalue { i1, i8*, i64 } %30, i64 %27, 2
  %32 = load i32, i32* %i.addr, align 4
  %33 = icmp eq i32 %32, 1
  %34 = call { i1, i8*, i64 } @noted(%struct.Shelf* %shelf, { i1, i8*, i64 } %31, i1 %33)
  %35 = extractvalue { i1, i8*, i64 } %34, 0
  %36 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %35, i1* %36, align 1
  %37 = extractvalue { i1, i8*, i64 } %34, 1
  %38 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %37, i8** %38, align 8
  %39 = extractvalue { i1, i8*, i64 } %34, 2
  %40 = trunc i64 %39 to i32
  %41 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %40, i32* %41, align 4
  %42 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %43 = load i1, i1* %42, align 1
  %44 = call i1 @llvm.expect.i1(i1 %43, i1 true)
  br i1 %44, label %if.then.1, label %if.end.1

if.then.1:
  %45 = load i32, i32* %count.addr, align 4
  %46 = add nsw i32 %45, 1
  store i32 %46, i32* %count.addr, align 4
  br label %if.end.1

if.end.1:
  br label %for.inc

for.inc:
  %47 = load i32, i32* %i.addr, align 4
  %48 = add nsw i32 %47, 1
  store i32 %48, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %49 = load i32, i32* %count.addr, align 4
  ret i32 %49
}

define noundef i32 @nish_main() #1 {
entry:
  %shelf.addr = alloca %struct.Shelf*, align 8
  %Shelf.obj = alloca %struct.Shelf, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %Shelf.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %0, align 8, !tbaa !4
  store %struct.Shelf* %Shelf.obj, %struct.Shelf** %shelf.addr, align 8
  %1 = load %struct.Shelf*, %struct.Shelf** %shelf.addr, align 8
  %2 = call i32 @readBack(%struct.Shelf* %1, i8* bitcast ({ i64, [37 x i8] }* @.str.2 to i8*))
  %3 = call i8* @nish_str_from_i32(i32 %2)
  call void @nish_print(i8* %3)
  %4 = load %struct.Shelf*, %struct.Shelf** %shelf.addr, align 8
  %5 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %4, i32 0, i32 0
  %6 = load i8*, i8** %5, align 8, !tbaa !4
  call void @nish_print(i8* %6)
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
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!5, !6, !7, !8, !9}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Shelf", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{i32 8, !"cf-protection-branch", i32 1}
!6 = !{i32 8, !"cf-protection-return", i32 1}
!7 = !{i32 8, !"branch-target-enforcement", i32 1}
!8 = !{i32 8, !"sign-return-address", i32 1}
!9 = !{i32 4, !"probe-stack", !"inline-asm"}
