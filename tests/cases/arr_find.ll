%struct.Item = type { i32, i8* }
%struct.Account = type { i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i32.bool = type { i1, i32, i1 }
%struct.nish_result.en$Level.bool = type { i1, i32, i1 }
%struct.nish_result.bool.bool = type { i1, i1, i1 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"made\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"zero\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"z\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"changed\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"y\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"three\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"[\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"] \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"high\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"low\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #7

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #8 {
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

define internal void @Account.constructor(%struct.Account* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %owner) #0 {
entry:
  %0 = getelementptr inbounds %struct.Account, %struct.Account* %this, i32 0, i32 0
  store i8* %owner, i8** %0, align 8, !tbaa !4
  ret void
}

define hidden noundef zeroext i1 @isBig$(i32 noundef %x) #1 {
entry:
  %0 = icmp sgt i32 %x, 3
  ret i1 %0
}

define internal noundef i32 @firstOver(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %limit) #2 {
entry:
  %0 = call { i1, i32, i32 } @nish.findScalar$i32$fn.16.firstOver$arrow0(%struct.nish_array* %xs, i32 %limit)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = extractvalue { i1, i32, i32 } %0, 1
  br i1 %1, label %nullish.value, label %nullish.default

nullish.value:
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %3 = phi i32 [ %2, %nullish.value ], [ -1, %nullish.default ]
  ret i32 %3
}

define internal noundef i32 @named(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %items, i8* noundef nonnull noalias readonly align 8 %name) #3 {
entry:
  %0 = call %struct.Item* @nish.find$$Item$fn.12.named$arrow0(%struct.nish_array* %items, i8* %name)
  %1 = icmp ne %struct.Item* %0, null
  %2 = xor i1 %1, true
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %3 = getelementptr inbounds %struct.Item, %struct.Item* %0, i32 0, i32 0
  %4 = load i32, i32* %3, align 4
  ret i32 %4
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @make() #0 {
entry:
  call void @nish_print(i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 2, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 2, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = call i8* @nish_alloc_struct(i64 8)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %6 = bitcast i8* %4 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 0
  store i32 5, i32* %7, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %6, i64 1
  store i32 6, i32* %8, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  ret %struct.nish_array* %1
}

define noundef i32 @nish_main() #2 {
entry:
  %xs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i32], align 8
  %empty.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %zeros.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i32], align 8
  %items.addr = alloca %struct.nish_array*, align 8
  %Item.obj = alloca %struct.Item, align 8
  %Item.obj.1 = alloca %struct.Item, align 8
  %accounts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [2 x %struct.Account*], align 8
  %words.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [3 x i8*], align 8
  %rows.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [2 x %struct.nish_array*], align 8
  %levels.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [2 x i32], align 8
  %flags.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [2 x i8], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %2 = bitcast [5 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 3, i32* %5, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 1, i32* %6, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 4, i32* %7, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 1, i32* %8, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 5, i32* %9, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %xs.addr, align 8
  %10 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %11 = call i32 @firstOver(%struct.nish_array* %10, i32 3)
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %14 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %15 = call i32 @firstOver(%struct.nish_array* %14, i32 9)
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %13, i8* %16)
  call void @nish_print(i8* %17)
  %18 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %19 = call { i1, i32, i32 } @nish.findScalar$i32$fn.5.isBig(%struct.nish_array* %18)
  %20 = extractvalue { i1, i32, i32 } %19, 0
  %21 = extractvalue { i1, i32, i32 } %19, 1
  %22 = select i1 %20, i32 %21, i32 0
  %23 = call i8* @nish_str_from_i32(i32 %22)
  call void @nish_print(i8* %23)
  %24 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %25 = call { i1, i32, i32 } @nish.findScalarIndexed$i32$fn.16.nish_main$arrow0(%struct.nish_array* %24)
  %26 = extractvalue { i1, i32, i32 } %25, 0
  %27 = extractvalue { i1, i32, i32 } %25, 1
  %28 = select i1 %26, i32 %27, i32 0
  %29 = call i8* @nish_str_from_i32(i32 %28)
  call void @nish_print(i8* %29)
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %32, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %empty.addr, align 8
  %33 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %34 = call { i1, i32, i32 } @nish.findScalar$i32$fn.16.nish_main$arrow1(%struct.nish_array* %33)
  %35 = extractvalue { i1, i32, i32 } %34, 0
  %36 = extractvalue { i1, i32, i32 } %34, 1
  br i1 %35, label %nullish.value, label %nullish.default

nullish.value:
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %37 = phi i32 [ %36, %nullish.value ], [ -2, %nullish.default ]
  %38 = call i8* @nish_str_from_i32(i32 %37)
  call void @nish_print(i8* %38)
  %39 = call %struct.nish_array* @make()
  %40 = call { i1, i32, i32 } @nish.findScalar$i32$fn.16.nish_main$arrow2(%struct.nish_array* %39)
  %41 = extractvalue { i1, i32, i32 } %40, 0
  %42 = extractvalue { i1, i32, i32 } %40, 1
  %43 = select i1 %41, i32 %42, i32 0
  %44 = call i8* @nish_str_from_i32(i32 %43)
  call void @nish_print(i8* %44)
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 2, i64* %45, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 2, i64* %46, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %47 = bitcast [2 x i32]* %arr.data.1 to i8*
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %47, i8** %48, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %49 = bitcast i8* %47 to i32*
  %50 = getelementptr inbounds i32, i32* %49, i64 0
  store i32 2, i32* %50, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %51 = getelementptr inbounds i32, i32* %49, i64 1
  store i32 0, i32* %51, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %zeros.addr, align 8
  %52 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %53 = call { i1, i32, i32 } @nish.findScalar$i32$fn.16.nish_main$arrow3(%struct.nish_array* %52)
  %54 = extractvalue { i1, i32, i32 } %53, 0
  %55 = extractvalue { i1, i32, i32 } %53, 1
  %56 = xor i1 %54, true
  br i1 %56, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %57 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %cond.true ], [ bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), %cond.false ]
  call void @nish_print(i8* %57)
  %58 = getelementptr inbounds %struct.Item, %struct.Item* %Item.obj, i32 0, i32 0
  store i32 1, i32* %58, align 4
  %59 = getelementptr inbounds %struct.Item, %struct.Item* %Item.obj, i32 0, i32 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i8** %59, align 8
  %60 = getelementptr inbounds %struct.Item, %struct.Item* %Item.obj.1, i32 0, i32 0
  store i32 2, i32* %60, align 4
  %61 = getelementptr inbounds %struct.Item, %struct.Item* %Item.obj.1, i32 0, i32 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %61, align 8
  %62 = call i8* @nish_alloc_struct(i64 24)
  %63 = bitcast i8* %62 to %struct.nish_array*
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 0
  store i64 2, i64* %64, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 1
  store i64 2, i64* %65, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %66 = call i8* @nish_alloc_struct(i64 32)
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  store i8* %66, i8** %67, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %68 = bitcast i8* %66 to %struct.Item*
  %69 = getelementptr inbounds %struct.Item, %struct.Item* %68, i64 0
  %70 = bitcast %struct.Item* %69 to i8*
  %71 = bitcast %struct.Item* %Item.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %70, i8* align 8 %71, i64 16, i1 false), !alias.scope !9, !noalias !8
  %72 = getelementptr inbounds %struct.Item, %struct.Item* %68, i64 1
  %73 = bitcast %struct.Item* %72 to i8*
  %74 = bitcast %struct.Item* %Item.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %73, i8* align 8 %74, i64 16, i1 false), !alias.scope !9, !noalias !8
  store %struct.nish_array* %63, %struct.nish_array** %items.addr, align 8
  %75 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %76 = call i32 @named(%struct.nish_array* %75, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %77 = call i8* @nish_str_from_i32(i32 %76)
  %78 = call i8* @nish_str_concat(i8* %77, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %79 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %80 = call i32 @named(%struct.nish_array* %79, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %81 = call i8* @nish_str_from_i32(i32 %80)
  %82 = call i8* @nish_str_concat(i8* %78, i8* %81)
  call void @nish_print(i8* %82)
  %83 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %84 = call %struct.Item* @nish.find$$Item$fn.16.nish_main$arrow4(%struct.nish_array* %83)
  %85 = icmp ne %struct.Item* %84, null
  br i1 %85, label %if.then, label %if.end

if.then:
  %86 = getelementptr inbounds %struct.Item, %struct.Item* %84, i32 0, i32 1
  store i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*), i8** %86, align 8
  br label %if.end

if.end:
  %87 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %87, i64 0, i32 0
  %89 = load i64, i64* %88, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %90 = icmp ult i64 1, %89
  br i1 %90, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %89)
  unreachable

bounds.ok:
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %87, i64 0, i32 2
  %92 = load i8*, i8** %91, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %93 = bitcast i8* %92 to %struct.Item*
  %94 = getelementptr inbounds %struct.Item, %struct.Item* %93, i64 1
  %95 = getelementptr inbounds %struct.Item, %struct.Item* %94, i32 0, i32 1
  %96 = load i8*, i8** %95, align 8
  call void @nish_print(i8* %96)
  %97 = call i8* @nish_alloc_struct(i64 8)
  %98 = bitcast i8* %97 to %struct.Account*
  call void @Account.constructor(%struct.Account* %98, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %99 = call i8* @nish_alloc_struct(i64 8)
  %100 = bitcast i8* %99 to %struct.Account*
  call void @Account.constructor(%struct.Account* %100, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 2, i64* %101, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 2, i64* %102, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %103 = bitcast [2 x %struct.Account*]* %arr.data.2 to i8*
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %103, i8** %104, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %105 = bitcast i8* %103 to %struct.Account**
  %106 = getelementptr inbounds %struct.Account*, %struct.Account** %105, i64 0
  store %struct.Account* %98, %struct.Account** %106, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %107 = getelementptr inbounds %struct.Account*, %struct.Account** %105, i64 1
  store %struct.Account* %100, %struct.Account** %107, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %accounts.addr, align 8
  %108 = load %struct.nish_array*, %struct.nish_array** %accounts.addr, align 8
  %109 = call %struct.Account* @nish.find$$Account$fn.16.nish_main$arrow5(%struct.nish_array* %108)
  %110 = icmp ne %struct.Account* %109, null
  br i1 %110, label %if.then.1, label %if.end.1

if.then.1:
  %111 = getelementptr inbounds %struct.Account, %struct.Account* %109, i32 0, i32 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*), i8** %111, align 8, !tbaa !4
  br label %if.end.1

if.end.1:
  %112 = load %struct.nish_array*, %struct.nish_array** %accounts.addr, align 8
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %112, i64 0, i32 0
  %114 = load i64, i64* %113, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %115 = icmp ult i64 1, %114
  br i1 %115, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 1, i64 %114)
  unreachable

bounds.ok.1:
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %112, i64 0, i32 2
  %117 = load i8*, i8** %116, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %118 = bitcast i8* %117 to %struct.Account**
  %119 = getelementptr inbounds %struct.Account*, %struct.Account** %118, i64 1
  %120 = load %struct.Account*, %struct.Account** %119, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %121 = getelementptr inbounds %struct.Account, %struct.Account* %120, i32 0, i32 0
  %122 = load i8*, i8** %121, align 8, !tbaa !4
  call void @nish_print(i8* %122)
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 3, i64* %123, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 3, i64* %124, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %125 = bitcast [3 x i8*]* %arr.data.3 to i8*
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %125, i8** %126, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %127 = bitcast i8* %125 to i8**
  %128 = getelementptr inbounds i8*, i8** %127, i64 0
  store i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*), i8** %128, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %129 = getelementptr inbounds i8*, i8** %127, i64 1
  store i8* bitcast ({ i64, [1 x i8] }* @.str.11 to i8*), i8** %129, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %130 = getelementptr inbounds i8*, i8** %127, i64 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*), i8** %130, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %words.addr, align 8
  %131 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %132 = call i8* @nish.find$str$fn.16.nish_main$arrow6(%struct.nish_array* %131)
  %133 = icmp ne i8* %132, null
  %134 = select i1 %133, i8* %132, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*)
  %135 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.13 to i8*), i8* %134)
  %136 = call i8* @nish_str_concat(i8* %135, i8* bitcast ({ i64, [3 x i8] }* @.str.14 to i8*))
  %137 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %138 = call i8* @nish.find$str$fn.16.nish_main$arrow7(%struct.nish_array* %137)
  %139 = icmp ne i8* %138, null
  %140 = select i1 %139, i8* %138, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*)
  %141 = call i8* @nish_str_concat(i8* %136, i8* %140)
  call void @nish_print(i8* %141)
  %142 = call i8* @nish_alloc_struct(i64 24)
  %143 = bitcast i8* %142 to %struct.nish_array*
  %144 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 0
  store i64 1, i64* %144, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 1
  store i64 1, i64* %145, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %146 = call i8* @nish_alloc_struct(i64 4)
  %147 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 2
  store i8* %146, i8** %147, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %148 = bitcast i8* %146 to i32*
  %149 = getelementptr inbounds i32, i32* %148, i64 0
  store i32 1, i32* %149, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %150 = call i8* @nish_alloc_struct(i64 24)
  %151 = bitcast i8* %150 to %struct.nish_array*
  %152 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %151, i64 0, i32 0
  store i64 2, i64* %152, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %151, i64 0, i32 1
  store i64 2, i64* %153, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %154 = call i8* @nish_alloc_struct(i64 8)
  %155 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %151, i64 0, i32 2
  store i8* %154, i8** %155, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %156 = bitcast i8* %154 to i32*
  %157 = getelementptr inbounds i32, i32* %156, i64 0
  store i32 2, i32* %157, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %158 = getelementptr inbounds i32, i32* %156, i64 1
  store i32 3, i32* %158, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %159 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 2, i64* %159, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %160 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 2, i64* %160, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %161 = bitcast [2 x %struct.nish_array*]* %arr.data.4 to i8*
  %162 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %161, i8** %162, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %163 = bitcast i8* %161 to %struct.nish_array**
  %164 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %163, i64 0
  store %struct.nish_array* %143, %struct.nish_array** %164, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %165 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %163, i64 1
  store %struct.nish_array* %151, %struct.nish_array** %165, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %rows.addr, align 8
  %166 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %167 = call %struct.nish_array* @nish.find$arr.i32$fn.16.nish_main$arrow8(%struct.nish_array* %166)
  %168 = icmp ne %struct.nish_array* %167, null
  %169 = xor i1 %168, true
  br i1 %169, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %170 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %167, i64 0, i32 0
  %171 = load i64, i64* %170, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %172 = icmp ult i64 1, %171
  br i1 %172, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 1, i64 %171)
  unreachable

bounds.ok.2:
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %167, i64 0, i32 2
  %174 = load i8*, i8** %173, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %175 = bitcast i8* %174 to i32*
  %176 = getelementptr inbounds i32, i32* %175, i64 1
  %177 = load i32, i32* %176, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %178 = call i8* @nish_str_from_i32(i32 %177)
  br label %cond.end.1

cond.end.1:
  %179 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %cond.true.1 ], [ %178, %bounds.ok.2 ]
  call void @nish_print(i8* %179)
  %180 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 2, i64* %180, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %181 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 2, i64* %181, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %182 = bitcast [2 x i32]* %arr.data.5 to i8*
  %183 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %182, i8** %183, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %184 = bitcast i8* %182 to i32*
  %185 = getelementptr inbounds i32, i32* %184, i64 0
  store i32 1, i32* %185, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %186 = getelementptr inbounds i32, i32* %184, i64 1
  store i32 7, i32* %186, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %levels.addr, align 8
  %187 = load %struct.nish_array*, %struct.nish_array** %levels.addr, align 8
  %188 = call { i1, i32, i32 } @nish.findScalar$en$Level$fn.16.nish_main$arrow9(%struct.nish_array* %187)
  %189 = extractvalue { i1, i32, i32 } %188, 0
  %190 = extractvalue { i1, i32, i32 } %188, 1
  br i1 %189, label %land.rhs, label %land.end

land.rhs:
  %191 = icmp eq i32 %190, 7
  br label %land.end

land.end:
  %192 = phi i1 [ false, %cond.end.1 ], [ %191, %land.rhs ]
  br i1 %192, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %193 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), %cond.true.2 ], [ bitcast ({ i64, [4 x i8] }* @.str.16 to i8*), %cond.false.2 ]
  call void @nish_print(i8* %193)
  %194 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 2, i64* %194, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %195 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 2, i64* %195, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %196 = bitcast [2 x i8]* %arr.data.6 to i8*
  %197 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %196, i8** %197, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %198 = bitcast i8* %196 to i8*
  %199 = getelementptr inbounds i8, i8* %198, i64 0
  %200 = zext i1 true to i8
  store i8 %200, i8* %199, align 1, !alias.scope !9, !noalias !8, !tbaa !21
  %201 = getelementptr inbounds i8, i8* %198, i64 1
  %202 = zext i1 false to i8
  store i8 %202, i8* %201, align 1, !alias.scope !9, !noalias !8, !tbaa !21
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %flags.addr, align 8
  %203 = load %struct.nish_array*, %struct.nish_array** %flags.addr, align 8
  %204 = call { i1, i32, i32 } @nish.findScalar$bool$fn.17.nish_main$arrow10(%struct.nish_array* %203)
  %205 = extractvalue { i1, i32, i32 } %204, 0
  %206 = extractvalue { i1, i32, i32 } %204, 1
  %207 = trunc i32 %206 to i1
  %208 = xor i1 %205, true
  br i1 %208, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %209 = select i1 %207, i8* bitcast ({ i64, [5 x i8] }* @.str.17 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.18 to i8*)
  br label %cond.end.3

cond.end.3:
  %210 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %cond.true.3 ], [ %209, %cond.false.3 ]
  call void @nish_print(i8* %210)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define hidden noundef zeroext i1 @firstOver$arrow0(i32 noundef %x, i32 noundef %limit) #1 {
entry:
  %0 = icmp sgt i32 %x, %limit
  ret i1 %0
}

define hidden noundef zeroext i1 @named$arrow0(%struct.Item* noundef nonnull readonly align 8 dereferenceable(16) nocapture %item, i8* noundef nonnull noalias readonly align 8 nocapture %name) #4 {
entry:
  %0 = getelementptr inbounds %struct.Item, %struct.Item* %item, i32 0, i32 1
  %1 = load i8*, i8** %0, align 8
  %2 = call zeroext i1 @nish_str_eq(i8* %1, i8* %name)
  ret i1 %2
}

define hidden noundef zeroext i1 @nish_main$arrow0(i32 noundef %x, i32 noundef %i) #1 {
entry:
  %0 = icmp sgt i32 %i, 1
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = icmp slt i32 %x, 4
  br label %land.end

land.end:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs ]
  ret i1 %2
}

define hidden noundef zeroext i1 @nish_main$arrow1(i32 noundef %x) #1 {
entry:
  %0 = icmp eq i32 %x, 0
  ret i1 %0
}

define hidden noundef zeroext i1 @nish_main$arrow2(i32 noundef %x) #1 {
entry:
  %0 = icmp sgt i32 %x, 5
  ret i1 %0
}

define hidden noundef zeroext i1 @nish_main$arrow3(i32 noundef %x) #1 {
entry:
  %0 = icmp slt i32 %x, 1
  ret i1 %0
}

define hidden noundef zeroext i1 @nish_main$arrow4(%struct.Item* noundef nonnull readonly align 8 dereferenceable(16) nocapture %item) #4 {
entry:
  %0 = getelementptr inbounds %struct.Item, %struct.Item* %item, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = icmp eq i32 %1, 2
  ret i1 %2
}

define hidden noundef zeroext i1 @nish_main$arrow5(%struct.Account* noundef nonnull readonly align 8 dereferenceable(8) nocapture %account) #4 {
entry:
  %0 = getelementptr inbounds %struct.Account, %struct.Account* %account, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !4
  %2 = call zeroext i1 @nish_str_eq(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  ret i1 %2
}

define hidden noundef zeroext i1 @nish_main$arrow6(i8* noundef nonnull noalias readonly align 8 nocapture %w) #4 {
entry:
  %0 = bitcast i8* %w to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = icmp eq i32 %2, 0
  ret i1 %3
}

define hidden noundef zeroext i1 @nish_main$arrow7(i8* noundef nonnull noalias readonly align 8 nocapture %w) #4 {
entry:
  %0 = bitcast i8* %w to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = icmp sgt i32 %2, 9
  ret i1 %3
}

define hidden noundef zeroext i1 @nish_main$arrow8(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #4 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %r, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  %3 = icmp eq i32 %2, 2
  ret i1 %3
}

define hidden noundef zeroext i1 @nish_main$arrow9(i32 noundef %l) #1 {
entry:
  %0 = icmp ne i32 %l, 1
  ret i1 %0
}

define hidden noundef zeroext i1 @nish_main$arrow10(i1 noundef zeroext %f) #1 {
entry:
  %0 = xor i1 %f, true
  ret i1 %0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal { i1, i32, i32 } @nish.findScalar$i32$fn.16.firstOver$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %cap.0) #2 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store i32 %18, i32* %x.addr, align 4
  %19 = load i32, i32* %x.addr, align 4
  %20 = call i1 @firstOver$arrow0(i32 %19, i32 %cap.0)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i32, i32* %x.addr, align 4
  %22 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %21, 1
  ret { i1, i32, i32 } %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = zext i1 false to i32
  %26 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %25, 2
  ret { i1, i32, i32 } %26
}

define internal noundef align 8 %struct.Item* @nish.find$$Item$fn.12.named$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs, i8* noundef nonnull noalias readonly align 8 nocapture %cap.0) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.Item*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to %struct.Item*
  %17 = getelementptr inbounds %struct.Item, %struct.Item* %16, i64 %15
  store %struct.Item* %17, %struct.Item** %x.addr, align 8
  %18 = load %struct.Item*, %struct.Item** %x.addr, align 8
  %19 = call i1 @named$arrow0(%struct.Item* %18, i8* %cap.0)
  br i1 %19, label %if.then, label %if.end

if.then:
  %20 = load %struct.Item*, %struct.Item** %x.addr, align 8
  ret %struct.Item* %20

if.end:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret %struct.Item* null
}

define internal { i1, i32, i32 } @nish.findScalar$i32$fn.5.isBig(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #2 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store i32 %18, i32* %x.addr, align 4
  %19 = load i32, i32* %x.addr, align 4
  %20 = call i1 @isBig$(i32 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i32, i32* %x.addr, align 4
  %22 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %21, 1
  ret { i1, i32, i32 } %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = zext i1 false to i32
  %26 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %25, 2
  ret { i1, i32, i32 } %26
}

define internal { i1, i32, i32 } @nish.findScalarIndexed$i32$fn.16.nish_main$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #2 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store i32 %18, i32* %x.addr, align 4
  %19 = load i32, i32* %x.addr, align 4
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i1 @nish_main$arrow0(i32 %19, i32 %20)
  br i1 %21, label %if.then, label %if.end

if.then:
  %22 = load i32, i32* %x.addr, align 4
  %23 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %22, 1
  ret { i1, i32, i32 } %23

if.end:
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = zext i1 false to i32
  %27 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %26, 2
  ret { i1, i32, i32 } %27
}

define internal { i1, i32, i32 } @nish.findScalar$i32$fn.16.nish_main$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #2 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store i32 %18, i32* %x.addr, align 4
  %19 = load i32, i32* %x.addr, align 4
  %20 = call i1 @nish_main$arrow1(i32 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i32, i32* %x.addr, align 4
  %22 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %21, 1
  ret { i1, i32, i32 } %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = zext i1 false to i32
  %26 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %25, 2
  ret { i1, i32, i32 } %26
}

define internal { i1, i32, i32 } @nish.findScalar$i32$fn.16.nish_main$arrow2(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #2 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store i32 %18, i32* %x.addr, align 4
  %19 = load i32, i32* %x.addr, align 4
  %20 = call i1 @nish_main$arrow2(i32 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i32, i32* %x.addr, align 4
  %22 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %21, 1
  ret { i1, i32, i32 } %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = zext i1 false to i32
  %26 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %25, 2
  ret { i1, i32, i32 } %26
}

define internal { i1, i32, i32 } @nish.findScalar$i32$fn.16.nish_main$arrow3(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #2 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store i32 %18, i32* %x.addr, align 4
  %19 = load i32, i32* %x.addr, align 4
  %20 = call i1 @nish_main$arrow3(i32 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i32, i32* %x.addr, align 4
  %22 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %21, 1
  ret { i1, i32, i32 } %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = zext i1 false to i32
  %26 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %25, 2
  ret { i1, i32, i32 } %26
}

define internal noundef align 8 %struct.Item* @nish.find$$Item$fn.16.nish_main$arrow4(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.Item*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to %struct.Item*
  %17 = getelementptr inbounds %struct.Item, %struct.Item* %16, i64 %15
  store %struct.Item* %17, %struct.Item** %x.addr, align 8
  %18 = load %struct.Item*, %struct.Item** %x.addr, align 8
  %19 = call i1 @nish_main$arrow4(%struct.Item* %18)
  br i1 %19, label %if.then, label %if.end

if.then:
  %20 = load %struct.Item*, %struct.Item** %x.addr, align 8
  ret %struct.Item* %20

if.end:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret %struct.Item* null
}

define internal noundef align 8 %struct.Account* @nish.find$$Account$fn.16.nish_main$arrow5(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.Account*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to %struct.Account**
  %17 = getelementptr inbounds %struct.Account*, %struct.Account** %16, i64 %15
  %18 = load %struct.Account*, %struct.Account** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  store %struct.Account* %18, %struct.Account** %x.addr, align 8
  %19 = load %struct.Account*, %struct.Account** %x.addr, align 8
  %20 = call i1 @nish_main$arrow5(%struct.Account* %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load %struct.Account*, %struct.Account** %x.addr, align 8
  ret %struct.Account* %21

if.end:
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret %struct.Account* null
}

define internal noundef align 8 i8* @nish.find$str$fn.16.nish_main$arrow6(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %15
  %18 = load i8*, i8** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  store i8* %18, i8** %x.addr, align 8
  %19 = load i8*, i8** %x.addr, align 8
  %20 = call i1 @nish_main$arrow6(i8* %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i8*, i8** %x.addr, align 8
  ret i8* %21

if.end:
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i8* null
}

define internal noundef align 8 i8* @nish.find$str$fn.16.nish_main$arrow7(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %15
  %18 = load i8*, i8** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  store i8* %18, i8** %x.addr, align 8
  %19 = load i8*, i8** %x.addr, align 8
  %20 = call i1 @nish_main$arrow7(i8* %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i8*, i8** %x.addr, align 8
  ret i8* %21

if.end:
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i8* null
}

define internal noundef align 8 %struct.nish_array* @nish.find$arr.i32$fn.16.nish_main$arrow8(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.nish_array*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %15
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !19, !nonnull !22, !dereferenceable !23, !align !24
  store %struct.nish_array* %18, %struct.nish_array** %x.addr, align 8
  %19 = load %struct.nish_array*, %struct.nish_array** %x.addr, align 8
  %20 = call i1 @nish_main$arrow8(%struct.nish_array* %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load %struct.nish_array*, %struct.nish_array** %x.addr, align 8
  ret %struct.nish_array* %21

if.end:
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret %struct.nish_array* null
}

define internal { i1, i32, i32 } @nish.findScalar$en$Level$fn.16.nish_main$arrow9(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #2 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store i32 %18, i32* %x.addr, align 4
  %19 = load i32, i32* %x.addr, align 4
  %20 = call i1 @nish_main$arrow9(i32 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i32, i32* %x.addr, align 4
  %22 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %21, 1
  ret { i1, i32, i32 } %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = zext i1 false to i32
  %26 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %25, 2
  ret { i1, i32, i32 } %26
}

define internal { i1, i32, i32 } @nish.findScalar$bool$fn.17.nish_main$arrow10(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #2 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i1, align 1
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i8*
  %17 = getelementptr inbounds i8, i8* %16, i64 %15
  %18 = load i8, i8* %17, align 1, !alias.scope !9, !noalias !8, !tbaa !21, !range !25
  %19 = trunc i8 %18 to i1
  store i1 %19, i1* %x.addr, align 1
  %20 = load i1, i1* %x.addr, align 1
  %21 = call i1 @nish_main$arrow10(i1 %20)
  br i1 %21, label %if.then, label %if.end

if.then:
  %22 = load i1, i1* %x.addr, align 1
  %23 = zext i1 %22 to i32
  %24 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %23, 1
  ret { i1, i32, i32 } %24

if.end:
  br label %for.inc

for.inc:
  %25 = load i32, i32* %i.addr, align 4
  %26 = add nsw i32 %25, 1
  store i32 %26, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %27 = zext i1 false to i32
  %28 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %27, 2
  ret { i1, i32, i32 } %28
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #7 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!26, !27, !28, !29, !30}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Account", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"nish array"}
!6 = !{!"header", !5}
!7 = !{!"elements", !5}
!8 = !{!6}
!9 = !{!7}
!10 = !{!"header i64", !1, i64 0}
!11 = !{!"header ptr", !1, i64 0}
!12 = !{!"array header", !10, i64 0, !10, i64 8, !11, i64 16}
!13 = !{!12, !10, i64 0}
!14 = !{!12, !10, i64 8}
!15 = !{!12, !11, i64 16}
!16 = !{!"element i32", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{!"element ptr", !1, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{!"element i1", !1, i64 0}
!21 = !{!20, !20, i64 0}
!22 = !{}
!23 = !{i64 24}
!24 = !{i64 8}
!25 = !{i8 0, i8 2}
!26 = !{i32 8, !"cf-protection-branch", i32 1}
!27 = !{i32 8, !"cf-protection-return", i32 1}
!28 = !{i32 8, !"branch-target-enforcement", i32 1}
!29 = !{i32 8, !"sign-return-address", i32 1}
!30 = !{i32 4, !"probe-stack", !"inline-asm"}
