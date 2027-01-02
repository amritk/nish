%struct.Page = type { %struct.Builder*, i32 }
%struct.Builder = type { i64, i32, i32, i64 }
%struct.FileWriter = type { i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }
%struct.nish_builders = type { i8*, i32 }

@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\C3\A9\C3\A9n\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"two\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"more\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"39\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"[\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"]\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"plain\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"slice out of range: [\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c") of length \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8
@nish_builders = external global %struct.nish_builders, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_builder_open(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builder_reserve(i8* noundef nonnull align 8 nocapture, i32 noundef) #0
declare void @nish_builder_append(i8* noundef nonnull align 8 nocapture, i8* noundef readonly nocapture, i64 noundef) #0
declare void @nish_builder_append_i64(i8* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_builder_append_f64(i8* noundef nonnull align 8 nocapture, double noundef) #0
declare void @nish_builder_append_builder(i8* noundef nonnull align 8 nocapture, i8* noundef nonnull align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_builder_to_string(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builders_release(i32 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_at(i8* noundef nonnull readonly align 8 nocapture, i64 noundef, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #4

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

define internal void @Page.constructor(%struct.Page* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i32 noundef %n) #0 {
entry:
  %0 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 1
  store i32 %n, i32* %0, align 4, !tbaa !5
  %1 = call %struct.Builder* @nish.builder()
  %2 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 0
  store %struct.Builder* %1, %struct.Builder** %2, align 8, !tbaa !6
  ret void
}

define internal void @Page.line(%struct.Page* noundef nonnull readonly align 8 dereferenceable(16) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  %0 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 0
  %1 = load %struct.Builder*, %struct.Builder** %0, align 8, !tbaa !6
  %2 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 1
  %3 = load i32, i32* %2, align 4, !tbaa !5
  %4 = bitcast %struct.Builder* %1 to i8*
  %5 = sext i32 %3 to i64
  call void @nish_builder_append_i64(i8* %4, i64 %5)
  %6 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*) to i64*
  %7 = load i64, i64* %6, align 8
  %8 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), i64 8
  call void @nish_builder_append(i8* %4, i8* %8, i64 %7)
  %9 = bitcast i8* %text to i64*
  %10 = load i64, i64* %9, align 8
  %11 = getelementptr inbounds i8, i8* %text, i64 8
  call void @nish_builder_append(i8* %4, i8* %11, i64 %10)
  %12 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %13 = load i64, i64* %12, align 8
  %14 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @nish_builder_append(i8* %4, i8* %14, i64 %13)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @bytesOf() #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 5, i64* %2, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 5, i64* %3, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %4 = call i8* @nish_alloc_struct(i64 5)
  call void @llvm.memset.p0i8.i64(i8* align 8 %4, i8 0, i64 5, i1 false), !alias.scope !11, !noalias !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %6 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %9 = bitcast i8* %8 to i8*
  %10 = getelementptr inbounds i8, i8* %9, i64 0
  store i8 104, i8* %10, align 1, !alias.scope !11, !noalias !10, !tbaa !19
  %11 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %14 = bitcast i8* %13 to i8*
  %15 = getelementptr inbounds i8, i8* %14, i64 1
  store i8 195, i8* %15, align 1, !alias.scope !11, !noalias !10, !tbaa !19
  %16 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %19 = bitcast i8* %18 to i8*
  %20 = getelementptr inbounds i8, i8* %19, i64 2
  store i8 169, i8* %20, align 1, !alias.scope !11, !noalias !10, !tbaa !19
  %21 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %24 = bitcast i8* %23 to i8*
  %25 = getelementptr inbounds i8, i8* %24, i64 3
  store i8 33, i8* %25, align 1, !alias.scope !11, !noalias !10, !tbaa !19
  %26 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %29 = bitcast i8* %28 to i8*
  %30 = getelementptr inbounds i8, i8* %29, i64 4
  store i8 10, i8* %30, align 1, !alias.scope !11, !noalias !10, !tbaa !19
  %31 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %31
}

define noundef i32 @nish_main() #0 {
entry:
  %page.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %b.addr = alloca %struct.Builder*, align 8
  %text.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 7)
  store %struct.Page* %Page.obj, %struct.Page** %page.addr, align 8
  %1 = load %struct.Page*, %struct.Page** %page.addr, align 8
  call void @Page.line(%struct.Page* %1, i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*))
  %2 = load %struct.Page*, %struct.Page** %page.addr, align 8
  call void @Page.line(%struct.Page* %2, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  %3 = load %struct.Page*, %struct.Page** %page.addr, align 8
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %3, i32 0, i32 0
  %5 = load %struct.Builder*, %struct.Builder** %4, align 8, !tbaa !6
  store %struct.Builder* %5, %struct.Builder** %b.addr, align 8
  %6 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %7 = getelementptr inbounds %struct.Builder, %struct.Builder* %6, i32 0, i32 1
  %8 = load i32, i32* %7, align 4, !tbaa !22
  %9 = call i8* @nish_str_from_i32(i32 %8)
  call void @nish_print(i8* %9)
  %10 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish.Builder.reserve(%struct.Builder* %10, i32 1000)
  %11 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish.Builder.reserve(%struct.Builder* %11, i32 -1)
  %12 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %13 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish.Builder.appendBuilder(%struct.Builder* %12, %struct.Builder* %13)
  %14 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish.Builder.append(%struct.Builder* %14, i8* bitcast ({ i64, [1 x i8] }* @.str.4 to i8*))
  %15 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %16 = call %struct.nish_array* @bytesOf()
  call void @nish.Builder.appendBytes(%struct.Builder* %15, %struct.nish_array* %16, i32 0, i32 5)
  %17 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %18 = call %struct.nish_array* @bytesOf()
  call void @nish.Builder.appendBytes(%struct.Builder* %17, %struct.nish_array* %18, i32 1, i32 3)
  %19 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %20 = call %struct.nish_array* @bytesOf()
  call void @nish.Builder.appendBytes(%struct.Builder* %19, %struct.nish_array* %20, i32 5, i32 5)
  %21 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %22 = sext i32 5 to i64
  %23 = fdiv double 0x3FF0000000000000, 0x4024000000000000
  %24 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %25 = getelementptr inbounds %struct.Builder, %struct.Builder* %24, i32 0, i32 1
  %26 = load i32, i32* %25, align 4, !tbaa !22
  %27 = bitcast %struct.Builder* %21 to i8*
  call void @nish_builder_append_i64(i8* %27, i64 %22)
  %28 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*) to i64*
  %29 = load i64, i64* %28, align 8
  %30 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i64 8
  call void @nish_builder_append(i8* %27, i8* %30, i64 %29)
  %31 = sext i32 -3 to i64
  call void @nish_builder_append_i64(i8* %27, i64 %31)
  %32 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*) to i64*
  %33 = load i64, i64* %32, align 8
  %34 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i64 8
  call void @nish_builder_append(i8* %27, i8* %34, i64 %33)
  call void @nish_builder_append_f64(i8* %27, double %23)
  %35 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*) to i64*
  %36 = load i64, i64* %35, align 8
  %37 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i64 8
  call void @nish_builder_append(i8* %27, i8* %37, i64 %36)
  %38 = select i1 true, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  %39 = bitcast i8* %38 to i64*
  %40 = load i64, i64* %39, align 8
  %41 = getelementptr inbounds i8, i8* %38, i64 8
  call void @nish_builder_append(i8* %27, i8* %41, i64 %40)
  %42 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*) to i64*
  %43 = load i64, i64* %42, align 8
  %44 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i64 8
  call void @nish_builder_append(i8* %27, i8* %44, i64 %43)
  %45 = sext i32 %26 to i64
  call void @nish_builder_append_i64(i8* %27, i64 %45)
  %46 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %47 = call i64 @nish_arena_mark()
  %48 = call i8* @nish.Builder.toString(%struct.Builder* %46)
  %49 = call i8* @nish_arena_keep(i64 %47, i8* %48)
  call void @nish_print(i8* %49)
  %50 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %51 = call i64 @nish_arena_mark()
  %52 = call i8* @nish.Builder.toString(%struct.Builder* %50)
  %53 = call i8* @nish_arena_keep(i64 %51, i8* %52)
  store i8* %53, i8** %text.addr, align 8
  %54 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish.Builder.append(%struct.Builder* %54, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*))
  %55 = load i8*, i8** %text.addr, align 8
  %56 = bitcast i8* %55 to i64*
  %57 = load i64, i64* %56, align 8
  %58 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*) to i64*
  %59 = load i64, i64* %58, align 8
  %60 = sub i64 %57, %59
  %61 = call zeroext i1 @nish_str_at(i8* %55, i64 %60, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %62 = select i1 %61, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  %63 = call i8* @nish_str_concat(i8* %62, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %64 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %65 = getelementptr inbounds %struct.Builder, %struct.Builder* %64, i32 0, i32 1
  %66 = load i32, i32* %65, align 4, !tbaa !22
  %67 = call i8* @nish_str_from_i32(i32 %66)
  %68 = call i8* @nish_str_concat(i8* %63, i8* %67)
  call void @nish_print(i8* %68)
  %69 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish.Builder.clear(%struct.Builder* %69)
  %70 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %71 = getelementptr inbounds %struct.Builder, %struct.Builder* %70, i32 0, i32 1
  %72 = load i32, i32* %71, align 4, !tbaa !22
  %73 = call i8* @nish_str_from_i32(i32 %72)
  %74 = call i8* @nish_str_concat(i8* %73, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %75 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %76 = call i64 @nish_arena_mark()
  %77 = call i8* @nish.Builder.toString(%struct.Builder* %75)
  %78 = call i8* @nish_arena_keep(i64 %76, i8* %77)
  %79 = call i8* @nish_str_concat(i8* %74, i8* %78)
  %80 = call i8* @nish_str_concat(i8* %79, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  call void @nish_print(i8* %80)
  %81 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %82 = bitcast %struct.Builder* %81 to i8*
  %83 = bitcast i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*) to i64*
  %84 = load i64, i64* %83, align 8
  %85 = getelementptr inbounds i8, i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*), i64 8
  call void @nish_builder_append(i8* %82, i8* %85, i64 %84)
  %86 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %87 = call i64 @nish_arena_mark()
  %88 = call i8* @nish.Builder.toString(%struct.Builder* %86)
  %89 = call i8* @nish_arena_keep(i64 %87, i8* %88)
  call void @nish_print(i8* %89)
  %90 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %91 = icmp ugt i32 %90, %0
  br i1 %91, label %builders.free, label %builders.freed

builders.free:
  call void @nish_builders_release(i32 %0)
  br label %builders.freed

builders.freed:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.Builder.reserve(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, i32 noundef %bytes) #0 {
entry:
  call void @nish.reserveIn(%struct.Builder* %this, i32 %bytes)
  ret void
}

define internal void @nish.Builder.append(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  call void @nish.appendTo(%struct.Builder* %this, i8* %text)
  ret void
}

define internal void @nish.Builder.appendBytes(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = icmp slt i32 %start, 0
  br i1 %0, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %1 = icmp slt i32 %end, %start
  br label %lor.end.1

lor.end.1:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.1 ]
  br i1 %2, label %lor.end, label %lor.rhs

lor.rhs:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %5 = trunc i64 %4 to i32
  %6 = icmp sgt i32 %end, %5
  br label %lor.end

lor.end:
  %7 = phi i1 [ true, %lor.end.1 ], [ %6, %lor.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = call i8* @nish_str_from_i32(i32 %start)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.13 to i8*), i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [3 x i8] }* @.str.14 to i8*))
  %11 = call i8* @nish_str_from_i32(i32 %end)
  %12 = call i8* @nish_str_concat(i8* %10, i8* %11)
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [13 x i8] }* @.str.15 to i8*))
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %16 = trunc i64 %15 to i32
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* %13, i8* %17)
  call void @nish_panic(i8* %18)
  unreachable

if.end:
  call void @nish.appendRange(%struct.Builder* %this, %struct.nish_array* %bytes, i32 %start, i32 %end)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @nish.Builder.appendBuilder(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, %struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %other) #0 {
entry:
  call void @nish.appendOther(%struct.Builder* %this, %struct.Builder* %other)
  ret void
}

define internal noundef nonnull align 8 i8* @nish.Builder.toString(%struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %this) #0 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @nish.textOf(%struct.Builder* %this)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2
}

define internal void @nish.Builder.clear(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this) #1 {
entry:
  call void @nish.clearIn(%struct.Builder* %this)
  ret void
}

define internal void @nish.openIn(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  call void @nish_builder_open(i8* %0)
  ret void
}

define internal void @nish.reserveIn(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %bytes) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  call void @nish_builder_reserve(i8* %0, i32 %bytes)
  ret void
}

define internal void @nish.appendTo(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = bitcast i8* %text to i64*
  %2 = load i64, i64* %1, align 8
  %3 = getelementptr inbounds i8, i8* %text, i64 8
  call void @nish_builder_append(i8* %0, i8* %3, i64 %2)
  ret void
}

define internal void @nish.appendRange(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = sext i32 %start to i64
  %2 = sext i32 %end to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %5 = getelementptr inbounds i8, i8* %4, i64 %1
  %6 = sub i64 %2, %1
  call void @nish_builder_append(i8* %0, i8* %5, i64 %6)
  ret void
}

define internal void @nish.appendOther(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b, %struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %other) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = bitcast %struct.Builder* %other to i8*
  call void @nish_builder_append_builder(i8* %0, i8* %1)
  ret void
}

define internal noundef nonnull align 8 i8* @nish.textOf(%struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %b) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = call i8* @nish_builder_to_string(i8* %0)
  ret i8* %1
}

define internal void @nish.clearIn(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b) #1 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = getelementptr inbounds i8, i8* %0, i64 8
  %2 = bitcast i8* %1 to i32*
  store i32 0, i32* %2, align 4
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Builder* @nish.builder() #0 {
entry:
  %b.addr = alloca %struct.Builder*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Builder*
  %2 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 0
  store i64 0, i64* %2, align 8, !tbaa !23
  %3 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !22
  %4 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 2
  store i32 0, i32* %4, align 4, !tbaa !24
  %5 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 3
  store i64 0, i64* %5, align 8, !tbaa !25
  store %struct.Builder* %1, %struct.Builder** %b.addr, align 8
  %6 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish.openIn(%struct.Builder* %6)
  %7 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  ret %struct.Builder* %7
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!26, !27, !28, !29, !30}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"Page", !2, i64 0, !3, i64 8}
!5 = !{!4, !3, i64 8}
!6 = !{!4, !2, i64 0}
!7 = !{!"nish array"}
!8 = !{!"header", !7}
!9 = !{!"elements", !7}
!10 = !{!8}
!11 = !{!9}
!12 = !{!"header i64", !1, i64 0}
!13 = !{!"header ptr", !1, i64 0}
!14 = !{!"array header", !12, i64 0, !12, i64 8, !13, i64 16}
!15 = !{!14, !12, i64 0}
!16 = !{!14, !12, i64 8}
!17 = !{!14, !13, i64 16}
!18 = !{!"element i8", !1, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{!"i64", !1, i64 0}
!21 = !{!"Builder", !20, i64 0, !3, i64 8, !3, i64 12, !20, i64 16}
!22 = !{!21, !3, i64 8}
!23 = !{!21, !20, i64 0}
!24 = !{!21, !3, i64 12}
!25 = !{!21, !20, i64 16}
!26 = !{i32 8, !"cf-protection-branch", i32 1}
!27 = !{i32 8, !"cf-protection-return", i32 1}
!28 = !{i32 8, !"branch-target-enforcement", i32 1}
!29 = !{i32 8, !"sign-return-address", i32 1}
!30 = !{i32 4, !"probe-stack", !"inline-asm"}
