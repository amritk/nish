%struct.Named = type { i8* }
%struct.Label = type { i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"nobody\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"ABC 123\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c" [\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"]\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"stra\C3\9Fe, caf\C3\A9\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"\CE\9F\CE\94\CE\9F\CE\A3 \CE\A3\CE\91\CE\A3 \CE\A3\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a\C3\A9\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"zo\C3\AB\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"y\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"cd\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"qw\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"yz\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"-\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\CE\A3\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c":\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\C3\89\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noundef nonnull align 8 i8* @nish.toUpperCase(i8* noundef nonnull noalias readonly align 8) #2
declare noundef nonnull align 8 i8* @nish.toLowerCase(i8* noundef nonnull noalias readonly align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef i64 @nish_arena_used() #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #3

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #6 {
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

define internal void @Label.constructor(%struct.Label* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %width) #0 {
entry:
  %0 = getelementptr inbounds %struct.Label, %struct.Label* %this, i32 0, i32 0
  store i32 %width, i32* %0, align 4, !tbaa !4
  ret void
}

define internal noundef i32 @Label.toUpperCase(%struct.Label* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Label, %struct.Label* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  ret i32 %1
}

define internal noundef nonnull align 8 i8* @loud(i8* noundef nonnull noalias readonly align 8 %s) #2 {
entry:
  %0 = call i8* @nish.toUpperCase(i8* %s)
  ret i8* %0
}

define internal noundef nonnull align 8 i8* @quiet(i8* noundef nonnull noalias readonly align 8 %s) #2 {
entry:
  %0 = call i8* @nish.toLowerCase(i8* %s)
  ret i8* %0
}

define internal noundef nonnull align 8 i8* @loudOrNone(i8* noundef noalias readonly align 8 %s) #2 {
entry:
  %0 = icmp eq i8* %s, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = call i8* @nish.toUpperCase(i8* %s)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %2 = phi i8* [ %1, %chain.next ], [ bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %nullish.default ]
  ret i8* %2
}

define internal noundef nonnull align 8 i8* @loudName(%struct.Named* noundef readonly align 8 nocapture %h) #2 {
entry:
  %0 = icmp eq %struct.Named* %h, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = getelementptr inbounds %struct.Named, %struct.Named* %h, i32 0, i32 0
  %2 = load i8*, i8** %1, align 8
  %3 = call i8* @nish.toUpperCase(i8* %2)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %4 = phi i8* [ %3, %chain.next ], [ bitcast ({ i64, [7 x i8] }* @.str.1 to i8*), %nullish.default ]
  ret i8* %4
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Named* @pick(%struct.Named* noundef nonnull align 8 dereferenceable(8) %named) #3 {
entry:
  ret %struct.Named* %named
}

define void @nish_main() #2 {
entry:
  %plain.addr = alloca i8*, align 8
  %before.addr = alloca i64, align 8
  %same.addr = alloca i8*, align 8
  %none.addr = alloca i8*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %count.addr = alloca i32, align 4
  %nobody.addr = alloca i8*, align 8
  %Label.obj = alloca %struct.Label, align 8
  %words.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8*], align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %join.total.1 = alloca i64, align 8
  %join.at.1 = alloca i64, align 8
  %join.p.1 = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*), i8** %plain.addr, align 8
  %0 = call i64 @nish_arena_used()
  store i64 %0, i64* %before.addr, align 8
  %1 = load i8*, i8** %plain.addr, align 8
  %2 = call i8* @loud(i8* %1)
  store i8* %2, i8** %same.addr, align 8
  %3 = call i8* @quiet(i8* bitcast ({ i64, [1 x i8] }* @.str.3 to i8*))
  store i8* %3, i8** %none.addr, align 8
  %4 = call i64 @nish_arena_used()
  %5 = load i64, i64* %before.addr, align 8
  %6 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %4, i64 %5)
  %7 = extractvalue { i64, i1 } %6, 0
  %8 = extractvalue { i64, i1 } %6, 1
  br i1 %8, label %ovf.fail, label %ovf.ok

ovf.ok:
  %9 = call i8* @nish_str_from_i64(i64 %7)
  call void @nish_print(i8* %9)
  %10 = load i8*, i8** %same.addr, align 8
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*))
  %12 = load i8*, i8** %none.addr, align 8
  %13 = call i8* @nish_str_concat(i8* %11, i8* %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  call void @nish_print(i8* %14)
  %15 = call i8* @loud(i8* bitcast ({ i64, [15 x i8] }* @.str.6 to i8*))
  call void @nish_print(i8* %15)
  %16 = call i8* @quiet(i8* bitcast ({ i64, [19 x i8] }* @.str.7 to i8*))
  call void @nish_print(i8* %16)
  %17 = call i8* @loudOrNone(i8* bitcast ({ i64, [4 x i8] }* @.str.8 to i8*))
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %19 = call i8* @loudOrNone(i8* null)
  %20 = call i8* @nish_str_concat(i8* %18, i8* %19)
  call void @nish_print(i8* %20)
  %21 = getelementptr inbounds %struct.Named, %struct.Named* %Named.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8** %21, align 8
  %22 = call i8* @loudName(%struct.Named* %Named.obj)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %24 = call i8* @loudName(%struct.Named* null)
  %25 = call i8* @nish_str_concat(i8* %23, i8* %24)
  call void @nish_print(i8* %25)
  store i32 3, i32* %count.addr, align 4
  store i8* null, i8** %nobody.addr, align 8
  %26 = load i32, i32* %count.addr, align 4
  %27 = call i8* @tag$i32(i32 %26, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  %28 = call i8* @nish_str_concat(i8* %27, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %29 = load i8*, i8** %nobody.addr, align 8
  %30 = call i8* @tag$str(i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*), i8* %29)
  %31 = call i8* @nish_str_concat(i8* %28, i8* %30)
  call void @nish_print(i8* %31)
  call void @Label.constructor(%struct.Label* %Label.obj, i32 7)
  %32 = call i32 @Label.toUpperCase(%struct.Label* %Label.obj)
  %33 = call i8* @nish_str_from_i32(i32 %32)
  call void @nish_print(i8* %33)
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %34, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %35, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %36 = bitcast [2 x i8*]* %arr.data to i8*
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %36, i8** %37, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %38 = bitcast i8* %36 to i8**
  %39 = getelementptr inbounds i8*, i8** %38, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.13 to i8*), i8** %39, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %40 = getelementptr inbounds i8*, i8** %38, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.14 to i8*), i8** %40, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %words.addr, align 8
  %41 = call i8* @nish_alloc_struct(i64 8)
  %42 = bitcast i8* %41 to %struct.Named*
  %43 = getelementptr inbounds %struct.Named, %struct.Named* %42, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.15 to i8*), i8** %43, align 8
  %44 = call %struct.Named* @pick(%struct.Named* %42)
  %45 = getelementptr inbounds %struct.Named, %struct.Named* %44, i32 0, i32 0
  %46 = load i8*, i8** %45, align 8
  %47 = call i8* @nish.toUpperCase(i8* %46)
  %48 = call i8* @nish.toLowerCase(i8* %47)
  call void @nish_print(i8* %48)
  %49 = load i32, i32* %count.addr, align 4
  %50 = call i8* @nish_str_from_i32(i32 %49)
  %51 = call i8* @nish_str_concat(i8* %50, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  %52 = call i8* @nish.toUpperCase(i8* %51)
  call void @nish_print(i8* %52)
  %53 = load i32, i32* %count.addr, align 4
  %54 = call i8* @nish_str_from_i32(i32 %53)
  %55 = call i8* @nish_str_concat(i8* %54, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  %56 = call i8* @nish_str_concat(i8* %55, i8* bitcast ({ i64, [3 x i8] }* @.str.16 to i8*))
  %57 = call i8* @nish.toUpperCase(i8* %56)
  call void @nish_print(i8* %57)
  %58 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %59 = call %struct.nish_array* @nish.map$str$str$fn.16.nish_main$arrow0(%struct.nish_array* %58)
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 0
  %61 = load i64, i64* %60, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %62 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*) to i64*
  %63 = load i64, i64* %62, align 8
  %64 = sub i64 %61, 1
  %65 = mul i64 %63, %64
  %66 = icmp eq i64 %61, 0
  %67 = select i1 %66, i64 0, i64 %65
  store i64 %67, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %68 = load i64, i64* %join.at, align 8
  %69 = icmp ult i64 %68, %61
  br i1 %69, label %join.sum.body, label %join.copy

join.sum.body:
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 2
  %71 = load i8*, i8** %70, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %72 = bitcast i8* %71 to i8**
  %73 = getelementptr inbounds i8*, i8** %72, i64 %68
  %74 = load i8*, i8** %73, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %75 = load i64, i64* %join.total, align 8
  %76 = bitcast i8* %74 to i64*
  %77 = load i64, i64* %76, align 8
  %78 = add i64 %75, %77
  store i64 %78, i64* %join.total, align 8
  %79 = add i64 %68, 1
  store i64 %79, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %80 = load i64, i64* %join.total, align 8
  %81 = icmp ugt i64 %80, 2147483647
  %82 = add i64 %80, 9
  %83 = select i1 %81, i64 4611686018427387904, i64 %82
  %84 = call i8* @nish_alloc_struct(i64 %83)
  %85 = bitcast i8* %84 to i64*
  store i64 %80, i64* %85, align 8
  %86 = getelementptr inbounds i8, i8* %84, i64 8
  store i8* %86, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %87 = load i64, i64* %join.at, align 8
  %88 = icmp ult i64 %87, %61
  br i1 %88, label %join.part, label %join.end

join.part:
  %89 = load i8*, i8** %join.p, align 8
  %90 = icmp eq i64 %87, 0
  %91 = select i1 %90, i64 0, i64 %63
  %92 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %89, i8* %92, i64 %91, i1 false)
  %93 = getelementptr inbounds i8, i8* %89, i64 %91
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 2
  %95 = load i8*, i8** %94, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %96 = bitcast i8* %95 to i8**
  %97 = getelementptr inbounds i8*, i8** %96, i64 %87
  %98 = load i8*, i8** %97, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %99 = bitcast i8* %98 to i64*
  %100 = load i64, i64* %99, align 8
  %101 = getelementptr inbounds i8, i8* %98, i64 8
  %102 = icmp eq i64 %100, 1
  br i1 %102, label %join.byte, label %join.bulk

join.byte:
  %103 = load i8, i8* %101, align 1
  store i8 %103, i8* %93, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %93, i8* %101, i64 %100, i1 false)
  br label %join.next

join.next:
  %104 = getelementptr inbounds i8, i8* %93, i64 %100
  store i8* %104, i8** %join.p, align 8
  %105 = add i64 %87, 1
  store i64 %105, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %106 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %106, align 1
  call void @nish_print(i8* %84)
  %107 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 0
  %109 = load i64, i64* %108, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %110 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.18 to i8*) to i64*
  %111 = load i64, i64* %110, align 8
  %112 = sub i64 %109, 1
  %113 = mul i64 %111, %112
  %114 = icmp eq i64 %109, 0
  %115 = select i1 %114, i64 0, i64 %113
  store i64 %115, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %116 = load i64, i64* %join.at.1, align 8
  %117 = icmp ult i64 %116, %109
  br i1 %117, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 2
  %119 = load i8*, i8** %118, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %120 = bitcast i8* %119 to i8**
  %121 = getelementptr inbounds i8*, i8** %120, i64 %116
  %122 = load i8*, i8** %121, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %123 = load i64, i64* %join.total.1, align 8
  %124 = bitcast i8* %122 to i64*
  %125 = load i64, i64* %124, align 8
  %126 = add i64 %123, %125
  store i64 %126, i64* %join.total.1, align 8
  %127 = add i64 %116, 1
  store i64 %127, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %128 = load i64, i64* %join.total.1, align 8
  %129 = icmp ugt i64 %128, 2147483647
  %130 = add i64 %128, 9
  %131 = select i1 %129, i64 4611686018427387904, i64 %130
  %132 = call i8* @nish_alloc_struct(i64 %131)
  %133 = bitcast i8* %132 to i64*
  store i64 %128, i64* %133, align 8
  %134 = getelementptr inbounds i8, i8* %132, i64 8
  store i8* %134, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %135 = load i64, i64* %join.at.1, align 8
  %136 = icmp ult i64 %135, %109
  br i1 %136, label %join.part.1, label %join.end.1

join.part.1:
  %137 = load i8*, i8** %join.p.1, align 8
  %138 = icmp eq i64 %135, 0
  %139 = select i1 %138, i64 0, i64 %111
  %140 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.18 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %137, i8* %140, i64 %139, i1 false)
  %141 = getelementptr inbounds i8, i8* %137, i64 %139
  %142 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 2
  %143 = load i8*, i8** %142, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %144 = bitcast i8* %143 to i8**
  %145 = getelementptr inbounds i8*, i8** %144, i64 %135
  %146 = load i8*, i8** %145, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %147 = bitcast i8* %146 to i64*
  %148 = load i64, i64* %147, align 8
  %149 = getelementptr inbounds i8, i8* %146, i64 8
  %150 = icmp eq i64 %148, 1
  br i1 %150, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %151 = load i8, i8* %149, align 1
  store i8 %151, i8* %141, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %141, i8* %149, i64 %148, i1 false)
  br label %join.next.1

join.next.1:
  %152 = getelementptr inbounds i8, i8* %141, i64 %148
  store i8* %152, i8** %join.p.1, align 8
  %153 = add i64 %135, 1
  store i64 %153, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %154 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %154, align 1
  %155 = call i8* @nish.toLowerCase(i8* %132)
  call void @nish_print(i8* %155)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define hidden noundef nonnull align 8 i8* @nish_main$arrow0(i8* noundef nonnull noalias readonly align 8 %word) #2 {
entry:
  %0 = call i8* @nish.toUpperCase(i8* %word)
  ret i8* %0
}

define internal noundef nonnull align 8 i8* @tag$i32(i32 noundef %value, i8* noundef noalias readonly align 8 %name) #2 {
entry:
  %loudest.addr = alloca i8*, align 8
  %0 = icmp eq i8* %name, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = call i8* @nish.toUpperCase(i8* %name)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %2 = phi i8* [ %1, %chain.next ], [ bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %nullish.default ]
  store i8* %2, i8** %loudest.addr, align 8
  %3 = load i8*, i8** %loudest.addr, align 8
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*))
  %5 = call i8* @nish.toLowerCase(i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
  %6 = call i8* @nish_str_concat(i8* %4, i8* %5)
  ret i8* %6
}

define internal noundef nonnull align 8 i8* @tag$str(i8* noundef nonnull noalias readonly align 8 nocapture %value, i8* noundef noalias readonly align 8 %name) #2 {
entry:
  %loudest.addr = alloca i8*, align 8
  %0 = icmp eq i8* %name, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = call i8* @nish.toUpperCase(i8* %name)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %2 = phi i8* [ %1, %chain.next ], [ bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %nullish.default ]
  store i8* %2, i8** %loudest.addr, align 8
  %3 = load i8*, i8** %loudest.addr, align 8
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*))
  %5 = call i8* @nish.toLowerCase(i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
  %6 = call i8* @nish_str_concat(i8* %4, i8* %5)
  ret i8* %6
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$str$str$fn.16.nish_main$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #2 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = trunc i64 %6 to i32
  store i32 %7, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %i.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = trunc i64 %13 to i32
  %15 = icmp slt i32 %11, %14
  br label %land.end

land.end:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs ]
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %19
  %24 = load i8*, i8** %23, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %25 = call i8* @nish_main$arrow0(i8* %24)
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %29 = load i64, i64* %28, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %30 = icmp eq i64 %27, %29
  br i1 %30, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 8)
  br label %push.store

push.store:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %33 = bitcast i8* %32 to i8**
  %34 = getelementptr inbounds i8*, i8** %33, i64 %27
  store i8* %25, i8** %34, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %35 = add i64 %27, 1
  store i64 %35, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %36 = trunc i64 %35 to i32
  br label %for.inc

for.inc:
  %37 = load i32, i32* %i.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %39 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %39
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Label", !2, i64 0}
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
!16 = !{!"element ptr", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
