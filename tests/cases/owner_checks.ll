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
  %6 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [11 x i8] }* @.str.3 to i8*))
  %7 = icmp eq i32 %6, 0
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %7, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %6, i32* %9, align 4
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  store i8* bitcast ({ i64, [28 x i8] }* @.str.4 to i8*), i8** %file.addr, align 8
  %12 = load i8*, i8** %file.addr, align 8
  %13 = call i32 @nish_write_file(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %14 = icmp eq i32 %13, 0
  %15 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %13, i32* %16, align 4
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = xor i1 %18, true
  br i1 %19, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %20 = call i64 @nish_euid()
  store i64 %20, i64* %me.addr, align 8
  %21 = load i64, i64* %me.addr, align 8
  %22 = sext i32 0 to i64
  %23 = icmp sge i64 %21, %22
  %24 = select i1 %23, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %24)
  %25 = load i8*, i8** %file.addr, align 8
  %26 = call i32 @nish_lstat_owner_mode_into(i8* %25, i64* %stat.out)
  %27 = load i64, i64* %stat.out, align 8
  %28 = call i8* @nish_alloc_struct(i64 24)
  %29 = bitcast i8* %28 to %struct.nish_result.i64.i32*
  %30 = icmp eq i32 %26, 0
  %31 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %29, i32 0, i32 0
  store i1 %30, i1* %31, align 1
  %32 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %29, i32 0, i32 1
  store i64 %27, i64* %32, align 8
  %33 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %29, i32 0, i32 2
  store i32 %26, i32* %33, align 4
  store %struct.nish_result.i64.i32* %29, %struct.nish_result.i64.i32** %answer.addr, align 8
  %34 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %answer.addr, align 8
  %35 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %34, i32 0, i32 0
  %36 = load i1, i1* %35, align 1
  %37 = select i1 %36, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %37)
  %38 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %answer.addr, align 8
  %39 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %38, i32 0, i32 0
  %40 = load i1, i1* %39, align 1
  %41 = xor i1 %40, true
  br i1 %41, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %42 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %answer.addr, align 8
  %43 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %42, i32 0, i32 1
  %44 = load i64, i64* %43, align 8
  store i64 %44, i64* %om.addr, align 8
  %45 = load i64, i64* %om.addr, align 8
  %46 = call i64 @ownerOf(i64 %45)
  %47 = load i64, i64* %me.addr, align 8
  %48 = icmp eq i64 %46, %47
  %49 = select i1 %48, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %49)
  %50 = load i64, i64* %om.addr, align 8
  %51 = call i64 @typeOf(i64 %50)
  %52 = sext i32 32768 to i64
  %53 = icmp eq i64 %51, %52
  %54 = select i1 %53, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %54)
  %55 = call i32 @nish_lstat_owner_mode_into(i8* bitcast ({ i64, [11 x i8] }* @.str.3 to i8*), i64* %stat.out.1)
  %56 = load i64, i64* %stat.out.1, align 8
  %57 = call i8* @nish_alloc_struct(i64 24)
  %58 = bitcast i8* %57 to %struct.nish_result.i64.i32*
  %59 = icmp eq i32 %55, 0
  %60 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %58, i32 0, i32 0
  store i1 %59, i1* %60, align 1
  %61 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %58, i32 0, i32 1
  store i64 %56, i64* %61, align 8
  %62 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %58, i32 0, i32 2
  store i32 %55, i32* %62, align 4
  store %struct.nish_result.i64.i32* %58, %struct.nish_result.i64.i32** %dir.addr, align 8
  %63 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %dir.addr, align 8
  %64 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %63, i32 0, i32 0
  %65 = load i1, i1* %64, align 1
  br i1 %65, label %land.rhs, label %land.end

land.rhs:
  %66 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %dir.addr, align 8
  %67 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %66, i32 0, i32 1
  %68 = load i64, i64* %67, align 8
  %69 = call i64 @typeOf(i64 %68)
  %70 = sext i32 16384 to i64
  %71 = icmp eq i64 %69, %70
  br label %land.end

land.end:
  %72 = phi i1 [ false, %if.end.1 ], [ %71, %land.rhs ]
  %73 = select i1 %72, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %73)
  %74 = sext i32 1 to i64
  %75 = sext i32 31 to i64
  %76 = and i64 %75, 63
  %77 = shl i64 %74, %76
  store i64 %77, i64* %highUid.addr, align 8
  %78 = load i64, i64* %highUid.addr, align 8
  %79 = sext i32 32 to i64
  %80 = and i64 %79, 63
  %81 = shl i64 %78, %80
  %82 = sext i32 33188 to i64
  %83 = or i64 %81, %82
  %84 = call i64 @ownerOf(i64 %83)
  %85 = load i64, i64* %highUid.addr, align 8
  %86 = icmp eq i64 %84, %85
  %87 = select i1 %86, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %87)
  %88 = call i32 @nish_lstat_owner_mode_into(i8* bitcast ({ i64, [32 x i8] }* @.str.8 to i8*), i64* %stat.out.2)
  %89 = load i64, i64* %stat.out.2, align 8
  %90 = call i8* @nish_alloc_struct(i64 24)
  %91 = bitcast i8* %90 to %struct.nish_result.i64.i32*
  %92 = icmp eq i32 %88, 0
  %93 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %91, i32 0, i32 0
  store i1 %92, i1* %93, align 1
  %94 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %91, i32 0, i32 1
  store i64 %89, i64* %94, align 8
  %95 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %91, i32 0, i32 2
  store i32 %88, i32* %95, align 4
  %96 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %91, i32 0, i32 0
  %97 = load i1, i1* %96, align 1
  %98 = insertvalue { i1, i64, i64 } undef, i1 %97, 0
  %99 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %91, i32 0, i32 2
  %100 = load i32, i32* %99, align 4
  %101 = zext i32 %100 to i64
  %102 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %91, i32 0, i32 1
  %103 = load i64, i64* %102, align 8
  %104 = insertvalue { i1, i64, i64 } %98, i64 %103, 1
  %105 = insertvalue { i1, i64, i64 } %104, i64 %101, 2
  %106 = call i64 @nish_arena_mark()
  %107 = call i8* @shape({ i1, i64, i64 } %105)
  %108 = call i8* @nish_arena_keep(i64 %106, i8* %107)
  call void @nish_print(i8* %108)
  %109 = call i32 @nish_lstat_owner_mode_into(i8* bitcast ({ i64, [30 x i8] }* @.str.9 to i8*), i64* %stat.out.3)
  %110 = load i64, i64* %stat.out.3, align 8
  %111 = call i8* @nish_alloc_struct(i64 24)
  %112 = bitcast i8* %111 to %struct.nish_result.i64.i32*
  %113 = icmp eq i32 %109, 0
  %114 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %112, i32 0, i32 0
  store i1 %113, i1* %114, align 1
  %115 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %112, i32 0, i32 1
  store i64 %110, i64* %115, align 8
  %116 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %112, i32 0, i32 2
  store i32 %109, i32* %116, align 4
  %117 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %112, i32 0, i32 0
  %118 = load i1, i1* %117, align 1
  %119 = insertvalue { i1, i64, i64 } undef, i1 %118, 0
  %120 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %112, i32 0, i32 2
  %121 = load i32, i32* %120, align 4
  %122 = zext i32 %121 to i64
  %123 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %112, i32 0, i32 1
  %124 = load i64, i64* %123, align 8
  %125 = insertvalue { i1, i64, i64 } %119, i64 %124, 1
  %126 = insertvalue { i1, i64, i64 } %125, i64 %122, 2
  %127 = call i64 @nish_arena_mark()
  %128 = call i8* @shape({ i1, i64, i64 } %126)
  %129 = call i8* @nish_arena_keep(i64 %127, i8* %128)
  call void @nish_print(i8* %129)
  %130 = load i8*, i8** %file.addr, align 8
  %131 = call zeroext i1 @nish_is_executable(i8* %130)
  %132 = select i1 %131, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %132)
  %133 = call zeroext i1 @nish_is_executable(i8* bitcast ({ i64, [8 x i8] }* @.str.10 to i8*))
  %134 = select i1 %133, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %134)
  %135 = call zeroext i1 @nish_is_executable(i8* bitcast ({ i64, [10 x i8] }* @.str.11 to i8*))
  %136 = select i1 %135, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %136)
  %137 = call zeroext i1 @nish_is_executable(i8* bitcast ({ i64, [32 x i8] }* @.str.8 to i8*))
  %138 = select i1 %137, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %138)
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
