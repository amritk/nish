%struct.nish_result.i64.i32 = type { i1, i64, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"build/test\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"build/test/owner_checks.txt\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"build/test/owner_checks.missing\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"build/test/owner_checks.txt\00x\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"/bin/sh\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"/bin/sh\00x\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #3
declare noundef i32 @nish_lstat_owner_mode_into(i8* noundef nonnull readonly align 8 nocapture, i64* noundef nonnull nocapture writeonly) #3
declare i64 @nish_euid() #3
declare zeroext i1 @nish_is_executable(i8* noundef nonnull readonly align 8 nocapture) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #1

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #5 {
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

define internal noundef i64 @ownerOf(i64 noundef %ownerMode) #0 {
entry:
  %0 = sext i32 32 to i64
  %1 = and i64 %0, 63
  %2 = ashr i64 %ownerMode, %1
  %3 = sext i32 1 to i64
  %4 = sext i32 32 to i64
  %5 = and i64 %4, 63
  %6 = shl i64 %3, %5
  %7 = sext i32 1 to i64
  %8 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %6, i64 %7)
  %9 = extractvalue { i64, i1 } %8, 0
  %10 = extractvalue { i64, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  %11 = and i64 %2, %9
  ret i64 %11

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal noundef i64 @typeOf(i64 noundef %ownerMode) #1 {
entry:
  %0 = sext i32 61440 to i64
  %1 = and i64 %ownerMode, %0
  ret i64 %1
}

define internal noundef nonnull align 8 i8* @shape({ i1, i64, i64 } %r) #0 {
entry:
  %nish_result.i64.i32.obj = alloca %struct.nish_result.i64.i32, align 8
  %0 = extractvalue { i1, i64, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 1
  store i64 %2, i64* %3, align 8
  %4 = extractvalue { i1, i64, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %9 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 2
  %10 = load i32, i32* %9, align 4
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %11)
  br label %cond.end

cond.end:
  %13 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), %cond.true ], [ %12, %cond.false ]
  ret i8* %13
}

define noundef i32 @nish_main() #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %file.addr = alloca i8*, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %me.addr = alloca i64, align 8
  %answer.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out = alloca i64, align 8
  %om.addr = alloca i64, align 8
  %dir.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out.1 = alloca i64, align 8
  %highUid.addr = alloca i64, align 8
  %stat.out.2 = alloca i64, align 8
  %stat.out.3 = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  %7 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [11 x i8] }* @.str.3 to i8*))
  %8 = icmp eq i32 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %8, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %7, i32* %10, align 4
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = call i1 @llvm.expect.i1(i1 %12, i1 true)
  store i8* bitcast ({ i64, [28 x i8] }* @.str.4 to i8*), i8** %file.addr, align 8
  %14 = load i8*, i8** %file.addr, align 8
  %15 = call i32 @nish_write_file(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %16 = icmp eq i32 %15, 0
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %16, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %15, i32* %18, align 4
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  %21 = xor i1 %20, true
  %22 = call i1 @llvm.expect.i1(i1 %21, i1 false)
  br i1 %22, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %23 = call i64 @nish_euid()
  store i64 %23, i64* %me.addr, align 8
  %24 = load i64, i64* %me.addr, align 8
  %25 = sext i32 0 to i64
  %26 = icmp sge i64 %24, %25
  %27 = select i1 %26, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %27)
  %28 = load i8*, i8** %file.addr, align 8
  %29 = call i32 @nish_lstat_owner_mode_into(i8* %28, i64* %stat.out)
  %30 = load i64, i64* %stat.out, align 8
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.nish_result.i64.i32*
  %33 = icmp eq i32 %29, 0
  %34 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %32, i32 0, i32 0
  store i1 %33, i1* %34, align 1
  %35 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %32, i32 0, i32 1
  store i64 %30, i64* %35, align 8
  %36 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %32, i32 0, i32 2
  store i32 %29, i32* %36, align 4
  store %struct.nish_result.i64.i32* %32, %struct.nish_result.i64.i32** %answer.addr, align 8
  %37 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %answer.addr, align 8
  %38 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %37, i32 0, i32 0
  %39 = load i1, i1* %38, align 1
  %40 = call i1 @llvm.expect.i1(i1 %39, i1 true)
  %41 = select i1 %40, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %41)
  %42 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %answer.addr, align 8
  %43 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %42, i32 0, i32 0
  %44 = load i1, i1* %43, align 1
  %45 = xor i1 %44, true
  %46 = call i1 @llvm.expect.i1(i1 %45, i1 false)
  br i1 %46, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %47 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %answer.addr, align 8
  %48 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %47, i32 0, i32 1
  %49 = load i64, i64* %48, align 8
  store i64 %49, i64* %om.addr, align 8
  %50 = load i64, i64* %om.addr, align 8
  %51 = call i64 @ownerOf(i64 %50)
  %52 = load i64, i64* %me.addr, align 8
  %53 = icmp eq i64 %51, %52
  %54 = select i1 %53, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %54)
  %55 = load i64, i64* %om.addr, align 8
  %56 = call i64 @typeOf(i64 %55)
  %57 = sext i32 32768 to i64
  %58 = icmp eq i64 %56, %57
  %59 = select i1 %58, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %59)
  %60 = call i32 @nish_lstat_owner_mode_into(i8* bitcast ({ i64, [11 x i8] }* @.str.3 to i8*), i64* %stat.out.1)
  %61 = load i64, i64* %stat.out.1, align 8
  %62 = call i8* @nish_alloc_struct(i64 24)
  %63 = bitcast i8* %62 to %struct.nish_result.i64.i32*
  %64 = icmp eq i32 %60, 0
  %65 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %63, i32 0, i32 0
  store i1 %64, i1* %65, align 1
  %66 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %63, i32 0, i32 1
  store i64 %61, i64* %66, align 8
  %67 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %63, i32 0, i32 2
  store i32 %60, i32* %67, align 4
  store %struct.nish_result.i64.i32* %63, %struct.nish_result.i64.i32** %dir.addr, align 8
  %68 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %dir.addr, align 8
  %69 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %68, i32 0, i32 0
  %70 = load i1, i1* %69, align 1
  %71 = call i1 @llvm.expect.i1(i1 %70, i1 true)
  br i1 %71, label %land.rhs, label %land.end

land.rhs:
  %72 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %dir.addr, align 8
  %73 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %72, i32 0, i32 1
  %74 = load i64, i64* %73, align 8
  %75 = call i64 @typeOf(i64 %74)
  %76 = sext i32 16384 to i64
  %77 = icmp eq i64 %75, %76
  br label %land.end

land.end:
  %78 = phi i1 [ false, %if.end.1 ], [ %77, %land.rhs ]
  %79 = select i1 %78, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %79)
  %80 = sext i32 1 to i64
  %81 = sext i32 31 to i64
  %82 = and i64 %81, 63
  %83 = shl i64 %80, %82
  store i64 %83, i64* %highUid.addr, align 8
  %84 = load i64, i64* %highUid.addr, align 8
  %85 = sext i32 32 to i64
  %86 = and i64 %85, 63
  %87 = shl i64 %84, %86
  %88 = sext i32 33188 to i64
  %89 = or i64 %87, %88
  %90 = call i64 @ownerOf(i64 %89)
  %91 = load i64, i64* %highUid.addr, align 8
  %92 = icmp eq i64 %90, %91
  %93 = select i1 %92, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %93)
  %94 = call i32 @nish_lstat_owner_mode_into(i8* bitcast ({ i64, [32 x i8] }* @.str.8 to i8*), i64* %stat.out.2)
  %95 = load i64, i64* %stat.out.2, align 8
  %96 = call i8* @nish_alloc_struct(i64 24)
  %97 = bitcast i8* %96 to %struct.nish_result.i64.i32*
  %98 = icmp eq i32 %94, 0
  %99 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %97, i32 0, i32 0
  store i1 %98, i1* %99, align 1
  %100 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %97, i32 0, i32 1
  store i64 %95, i64* %100, align 8
  %101 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %97, i32 0, i32 2
  store i32 %94, i32* %101, align 4
  %102 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %97, i32 0, i32 0
  %103 = load i1, i1* %102, align 1
  %104 = insertvalue { i1, i64, i64 } undef, i1 %103, 0
  %105 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %97, i32 0, i32 2
  %106 = load i32, i32* %105, align 4
  %107 = zext i32 %106 to i64
  %108 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %97, i32 0, i32 1
  %109 = load i64, i64* %108, align 8
  %110 = insertvalue { i1, i64, i64 } %104, i64 %109, 1
  %111 = insertvalue { i1, i64, i64 } %110, i64 %107, 2
  %112 = call i64 @nish_arena_mark()
  %113 = call i8* @shape({ i1, i64, i64 } %111)
  %114 = call i8* @nish_arena_keep(i64 %112, i8* %113)
  call void @nish_print(i8* %114)
  %115 = call i32 @nish_lstat_owner_mode_into(i8* bitcast ({ i64, [30 x i8] }* @.str.9 to i8*), i64* %stat.out.3)
  %116 = load i64, i64* %stat.out.3, align 8
  %117 = call i8* @nish_alloc_struct(i64 24)
  %118 = bitcast i8* %117 to %struct.nish_result.i64.i32*
  %119 = icmp eq i32 %115, 0
  %120 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %118, i32 0, i32 0
  store i1 %119, i1* %120, align 1
  %121 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %118, i32 0, i32 1
  store i64 %116, i64* %121, align 8
  %122 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %118, i32 0, i32 2
  store i32 %115, i32* %122, align 4
  %123 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %118, i32 0, i32 0
  %124 = load i1, i1* %123, align 1
  %125 = insertvalue { i1, i64, i64 } undef, i1 %124, 0
  %126 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %118, i32 0, i32 2
  %127 = load i32, i32* %126, align 4
  %128 = zext i32 %127 to i64
  %129 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %118, i32 0, i32 1
  %130 = load i64, i64* %129, align 8
  %131 = insertvalue { i1, i64, i64 } %125, i64 %130, 1
  %132 = insertvalue { i1, i64, i64 } %131, i64 %128, 2
  %133 = call i64 @nish_arena_mark()
  %134 = call i8* @shape({ i1, i64, i64 } %132)
  %135 = call i8* @nish_arena_keep(i64 %133, i8* %134)
  call void @nish_print(i8* %135)
  %136 = load i8*, i8** %file.addr, align 8
  %137 = call zeroext i1 @nish_is_executable(i8* %136)
  %138 = select i1 %137, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %138)
  %139 = call zeroext i1 @nish_is_executable(i8* bitcast ({ i64, [8 x i8] }* @.str.10 to i8*))
  %140 = select i1 %139, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %140)
  %141 = call zeroext i1 @nish_is_executable(i8* bitcast ({ i64, [10 x i8] }* @.str.11 to i8*))
  %142 = select i1 %141, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %142)
  %143 = call zeroext i1 @nish_is_executable(i8* bitcast ({ i64, [32 x i8] }* @.str.8 to i8*))
  %144 = select i1 %143, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %144)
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
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
