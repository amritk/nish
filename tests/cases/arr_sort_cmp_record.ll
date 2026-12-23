%struct.Row = type { i32, i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"pear\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"fig\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"apple\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"kiwi\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"date\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"banana\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #4
declare noundef i64 @nish_arena_mark() #4
declare void @nish_arena_release(i64 noundef) #4
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #4
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #4
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #4
declare void @nish_panic_index(i64 noundef, i64 noundef) #5
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #2
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #2
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #2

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

define hidden noundef i32 @byKey$(%struct.Row* noundef nonnull readonly align 4 dereferenceable(12) nocapture %a, %struct.Row* noundef nonnull readonly align 4 dereferenceable(12) nocapture %b) #0 {
entry:
  %0 = getelementptr inbounds %struct.Row, %struct.Row* %a, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = getelementptr inbounds %struct.Row, %struct.Row* %b, i32 0, i32 0
  %3 = load i32, i32* %2, align 4
  %4 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %1, i32 %3)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %5

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define hidden noundef i32 @byLength$(i8* noundef nonnull noalias readonly align 8 nocapture %a, i8* noundef nonnull noalias readonly align 8 nocapture %b) #1 {
entry:
  %0 = bitcast i8* %a to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = bitcast i8* %b to i64*
  %4 = load i64, i64* %3, align 8
  %5 = trunc i64 %4 to i32
  %6 = sub nsw i32 %2, %5
  ret i32 %6
}

define void @nish_main() #0 {
entry:
  %rows.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %Row.obj = alloca %struct.Row, align 8
  %same.addr = alloca i1, align 1
  %stable.addr = alloca i1, align 1
  %i.addr.1 = alloca i32, align 4
  %a.addr = alloca %struct.Row*, align 8
  %b.addr = alloca %struct.Row*, align 8
  %words.addr = alloca %struct.nish_array*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %rows.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp slt i32 %5, 200
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %8 = load i32, i32* %i.addr, align 4
  %9 = mul nsw i32 %8, 37
  %10 = srem i32 %9, 7
  %11 = getelementptr inbounds %struct.Row, %struct.Row* %Row.obj, i32 0, i32 0
  store i32 %10, i32* %11, align 4
  %12 = load i32, i32* %i.addr, align 4
  %13 = getelementptr inbounds %struct.Row, %struct.Row* %Row.obj, i32 0, i32 1
  store i32 %12, i32* %13, align 4
  %14 = load i32, i32* %i.addr, align 4
  %15 = mul nsw i32 %14, 3
  %16 = add nsw i32 %15, 1
  %17 = getelementptr inbounds %struct.Row, %struct.Row* %Row.obj, i32 0, i32 2
  store i32 %16, i32* %17, align 4
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 12)
  br label %push.store

push.store:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %25 = bitcast i8* %24 to %struct.Row*
  %26 = getelementptr inbounds %struct.Row, %struct.Row* %25, i64 %19
  %27 = bitcast %struct.Row* %26 to i8*
  %28 = bitcast %struct.Row* %Row.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %27, i8* align 4 %28, i64 12, i1 false), !alias.scope !4, !noalias !3
  %29 = add i64 %19, 1
  store i64 %29, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = trunc i64 %29 to i32
  br label %for.inc

for.inc:
  %31 = load i32, i32* %i.addr, align 4
  %32 = add nsw i32 %31, 1
  store i32 %32, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %33 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %34 = call %struct.nish_array* @nish.sortWith$$Row$fn.5.byKey(%struct.nish_array* %33)
  %35 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %36 = icmp eq %struct.nish_array* %34, %35
  store i1 %36, i1* %same.addr, align 1
  store i1 true, i1* %stable.addr, align 1
  store i32 1, i32* %i.addr.1, align 4
  %37 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.1

for.cond.1:
  %42 = load i32, i32* %i.addr.1, align 4
  %43 = trunc i64 %39 to i32
  %44 = icmp slt i32 %42, %43
  br i1 %44, label %for.body.1, label %for.end.1

for.body.1:
  %45 = load i32, i32* %i.addr.1, align 4
  %46 = sub nsw i32 %45, 1
  %47 = sext i32 %46 to i64
  %48 = bitcast i8* %41 to %struct.Row*
  %49 = getelementptr inbounds %struct.Row, %struct.Row* %48, i64 %47
  store %struct.Row* %49, %struct.Row** %a.addr, align 8
  %50 = load i32, i32* %i.addr.1, align 4
  %51 = sext i32 %50 to i64
  %52 = bitcast i8* %41 to %struct.Row*
  %53 = getelementptr inbounds %struct.Row, %struct.Row* %52, i64 %51
  store %struct.Row* %53, %struct.Row** %b.addr, align 8
  %54 = load %struct.Row*, %struct.Row** %a.addr, align 8
  %55 = getelementptr inbounds %struct.Row, %struct.Row* %54, i32 0, i32 0
  %56 = load i32, i32* %55, align 4
  %57 = load %struct.Row*, %struct.Row** %b.addr, align 8
  %58 = getelementptr inbounds %struct.Row, %struct.Row* %57, i32 0, i32 0
  %59 = load i32, i32* %58, align 4
  %60 = icmp sgt i32 %56, %59
  br i1 %60, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %61 = load %struct.Row*, %struct.Row** %a.addr, align 8
  %62 = getelementptr inbounds %struct.Row, %struct.Row* %61, i32 0, i32 0
  %63 = load i32, i32* %62, align 4
  %64 = load %struct.Row*, %struct.Row** %b.addr, align 8
  %65 = getelementptr inbounds %struct.Row, %struct.Row* %64, i32 0, i32 0
  %66 = load i32, i32* %65, align 4
  %67 = icmp eq i32 %63, %66
  br i1 %67, label %land.rhs, label %land.end

land.rhs:
  %68 = load %struct.Row*, %struct.Row** %a.addr, align 8
  %69 = getelementptr inbounds %struct.Row, %struct.Row* %68, i32 0, i32 1
  %70 = load i32, i32* %69, align 4
  %71 = load %struct.Row*, %struct.Row** %b.addr, align 8
  %72 = getelementptr inbounds %struct.Row, %struct.Row* %71, i32 0, i32 1
  %73 = load i32, i32* %72, align 4
  %74 = icmp sge i32 %70, %73
  br label %land.end

land.end:
  %75 = phi i1 [ false, %lor.rhs.1 ], [ %74, %land.rhs ]
  br label %lor.end.1

lor.end.1:
  %76 = phi i1 [ true, %for.body.1 ], [ %75, %land.end ]
  br i1 %76, label %lor.end, label %lor.rhs

lor.rhs:
  %77 = load %struct.Row*, %struct.Row** %b.addr, align 8
  %78 = getelementptr inbounds %struct.Row, %struct.Row* %77, i32 0, i32 2
  %79 = load i32, i32* %78, align 4
  %80 = load %struct.Row*, %struct.Row** %b.addr, align 8
  %81 = getelementptr inbounds %struct.Row, %struct.Row* %80, i32 0, i32 1
  %82 = load i32, i32* %81, align 4
  %83 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %82, i32 3)
  %84 = extractvalue { i32, i1 } %83, 0
  %85 = extractvalue { i32, i1 } %83, 1
  br i1 %85, label %ovf.fail, label %ovf.ok

ovf.ok:
  %86 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %84, i32 1)
  %87 = extractvalue { i32, i1 } %86, 0
  %88 = extractvalue { i32, i1 } %86, 1
  br i1 %88, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %89 = icmp ne i32 %79, %87
  br label %lor.end

lor.end:
  %90 = phi i1 [ true, %lor.end.1 ], [ %89, %ovf.ok.1 ]
  br i1 %90, label %if.then, label %if.end

if.then:
  store i1 false, i1* %stable.addr, align 1
  br label %if.end

if.end:
  br label %for.inc.1

for.inc.1:
  %91 = load i32, i32* %i.addr.1, align 4
  %92 = add nsw i32 %91, 1
  store i32 %92, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %93 = load i1, i1* %same.addr, align 1
  %94 = select i1 %93, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %95 = call i8* @nish_str_concat(i8* %94, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %96 = load i1, i1* %stable.addr, align 1
  %97 = select i1 %96, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %98 = call i8* @nish_str_concat(i8* %95, i8* %97)
  %99 = call i8* @nish_str_concat(i8* %98, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %100 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %100, i64 0, i32 0
  %102 = load i64, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %103 = icmp ult i64 0, %102
  br i1 %103, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %102)
  unreachable

bounds.ok:
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %100, i64 0, i32 2
  %105 = load i8*, i8** %104, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %106 = bitcast i8* %105 to %struct.Row*
  %107 = getelementptr inbounds %struct.Row, %struct.Row* %106, i64 0
  %108 = getelementptr inbounds %struct.Row, %struct.Row* %107, i32 0, i32 1
  %109 = load i32, i32* %108, align 4
  %110 = call i8* @nish_str_from_i32(i32 %109)
  %111 = call i8* @nish_str_concat(i8* %99, i8* %110)
  %112 = call i8* @nish_str_concat(i8* %111, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %113 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %113, i64 0, i32 0
  %115 = load i64, i64* %114, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %116 = icmp ult i64 1, %115
  br i1 %116, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 1, i64 %115)
  unreachable

bounds.ok.1:
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %113, i64 0, i32 2
  %118 = load i8*, i8** %117, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %119 = bitcast i8* %118 to %struct.Row*
  %120 = getelementptr inbounds %struct.Row, %struct.Row* %119, i64 1
  %121 = getelementptr inbounds %struct.Row, %struct.Row* %120, i32 0, i32 1
  %122 = load i32, i32* %121, align 4
  %123 = call i8* @nish_str_from_i32(i32 %122)
  %124 = call i8* @nish_str_concat(i8* %112, i8* %123)
  %125 = call i8* @nish_str_concat(i8* %124, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %126 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %126, i64 0, i32 0
  %128 = load i64, i64* %127, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %129 = icmp ult i64 199, %128
  br i1 %129, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 199, i64 %128)
  unreachable

bounds.ok.2:
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %126, i64 0, i32 2
  %131 = load i8*, i8** %130, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %132 = bitcast i8* %131 to %struct.Row*
  %133 = getelementptr inbounds %struct.Row, %struct.Row* %132, i64 199
  %134 = getelementptr inbounds %struct.Row, %struct.Row* %133, i32 0, i32 0
  %135 = load i32, i32* %134, align 4
  %136 = call i8* @nish_str_from_i32(i32 %135)
  %137 = call i8* @nish_str_concat(i8* %125, i8* %136)
  %138 = call i8* @nish_str_concat(i8* %137, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %139 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 2
  %141 = load i8*, i8** %140, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %142 = bitcast i8* %141 to %struct.Row*
  %143 = getelementptr inbounds %struct.Row, %struct.Row* %142, i64 199
  %144 = getelementptr inbounds %struct.Row, %struct.Row* %143, i32 0, i32 1
  %145 = load i32, i32* %144, align 4
  %146 = call i8* @nish_str_from_i32(i32 %145)
  %147 = call i8* @nish_str_concat(i8* %138, i8* %146)
  call void @nish_print(i8* %147)
  %148 = call i8* @nish_alloc_struct(i64 24)
  %149 = bitcast i8* %148 to %struct.nish_array*
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 0
  store i64 7, i64* %150, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 1
  store i64 7, i64* %151, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %152 = call i8* @nish_alloc_struct(i64 56)
  %153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 2
  store i8* %152, i8** %153, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %154 = bitcast i8* %152 to i8**
  %155 = getelementptr inbounds i8*, i8** %154, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8** %155, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %156 = getelementptr inbounds i8*, i8** %154, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.4 to i8*), i8** %156, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %157 = getelementptr inbounds i8*, i8** %154, i64 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*), i8** %157, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %158 = getelementptr inbounds i8*, i8** %154, i64 3
  store i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8** %158, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %159 = getelementptr inbounds i8*, i8** %154, i64 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), i8** %159, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %160 = getelementptr inbounds i8*, i8** %154, i64 5
  store i8* bitcast ({ i64, [4 x i8] }* @.str.4 to i8*), i8** %160, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %161 = getelementptr inbounds i8*, i8** %154, i64 6
  store i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*), i8** %161, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %149, %struct.nish_array** %words.addr, align 8
  %162 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %163 = call %struct.nish_array* @nish.sortWith$str$fn.8.byLength(%struct.nish_array* %162)
  %164 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %164, i64 0, i32 0
  %166 = load i64, i64* %165, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %167 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*) to i64*
  %168 = load i64, i64* %167, align 8
  %169 = sub i64 %166, 1
  %170 = mul i64 %168, %169
  %171 = icmp eq i64 %166, 0
  %172 = select i1 %171, i64 0, i64 %170
  store i64 %172, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %173 = load i64, i64* %join.at, align 8
  %174 = icmp ult i64 %173, %166
  br i1 %174, label %join.sum.body, label %join.copy

join.sum.body:
  %175 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %164, i64 0, i32 2
  %176 = load i8*, i8** %175, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %177 = bitcast i8* %176 to i8**
  %178 = getelementptr inbounds i8*, i8** %177, i64 %173
  %179 = load i8*, i8** %178, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %180 = load i64, i64* %join.total, align 8
  %181 = bitcast i8* %179 to i64*
  %182 = load i64, i64* %181, align 8
  %183 = add i64 %180, %182
  store i64 %183, i64* %join.total, align 8
  %184 = add i64 %173, 1
  store i64 %184, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %185 = load i64, i64* %join.total, align 8
  %186 = icmp ugt i64 %185, 2147483647
  %187 = add i64 %185, 9
  %188 = select i1 %186, i64 4611686018427387904, i64 %187
  %189 = call i8* @nish_alloc_struct(i64 %188)
  %190 = bitcast i8* %189 to i64*
  store i64 %185, i64* %190, align 8
  %191 = getelementptr inbounds i8, i8* %189, i64 8
  store i8* %191, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %192 = load i64, i64* %join.at, align 8
  %193 = icmp ult i64 %192, %166
  br i1 %193, label %join.part, label %join.end

join.part:
  %194 = load i8*, i8** %join.p, align 8
  %195 = icmp eq i64 %192, 0
  %196 = select i1 %195, i64 0, i64 %168
  %197 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %194, i8* %197, i64 %196, i1 false)
  %198 = getelementptr inbounds i8, i8* %194, i64 %196
  %199 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %164, i64 0, i32 2
  %200 = load i8*, i8** %199, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %201 = bitcast i8* %200 to i8**
  %202 = getelementptr inbounds i8*, i8** %201, i64 %192
  %203 = load i8*, i8** %202, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %204 = bitcast i8* %203 to i64*
  %205 = load i64, i64* %204, align 8
  %206 = getelementptr inbounds i8, i8* %203, i64 8
  %207 = icmp eq i64 %205, 1
  br i1 %207, label %join.byte, label %join.bulk

join.byte:
  %208 = load i8, i8* %206, align 1
  store i8 %208, i8* %198, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %198, i8* %206, i64 %205, i1 false)
  br label %join.next

join.next:
  %209 = getelementptr inbounds i8, i8* %198, i64 %205
  store i8* %209, i8** %join.p, align 8
  %210 = add i64 %192, 1
  store i64 %210, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %211 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %211, align 1
  call void @nish_print(i8* %189)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 2, %lor.rhs ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

define internal noundef i32 @nish.stepTo(i32 noundef %lo, i32 noundef %step, i32 noundef %n) #2 {
entry:
  %0 = sub i32 %n, %lo
  %1 = icmp sgt i32 %0, %step
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = add i32 %lo, %step
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %3 = phi i32 [ %2, %cond.true ], [ %n, %cond.false ]
  ret i32 %3
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sortWith$$Row$fn.5.byKey(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %tmp.addr = alloca %struct.nish_array*, align 8
  %lo.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  %inTmp.addr = alloca i1, align 1
  %width.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  %3 = load i32, i32* %n.addr, align 4
  %4 = icmp slt i32 %3, 2
  br i1 %4, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.nish_array* %xs

if.end:
  %5 = load i32, i32* %n.addr, align 4
  %6 = sext i32 %5 to i64
  %7 = call i8* @nish_alloc_struct(i64 24)
  %8 = bitcast i8* %7 to %struct.nish_array*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  store i64 %6, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 1
  store i64 %6, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = mul i64 %6, 12
  %12 = call i8* @nish_alloc_struct(i64 %11)
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  store i8* %12, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %8, %struct.nish_array** %tmp.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %15 = load i32, i32* %n.addr, align 4
  call void @nish.copyRun$$Row(%struct.nish_array* %xs, %struct.nish_array* %14, i32 0, i32 %15)
  store i32 0, i32* %lo.addr, align 4
  br label %while.cond

while.cond:
  %16 = load i32, i32* %lo.addr, align 4
  %17 = icmp sge i32 %16, 0
  br i1 %17, label %land.rhs, label %land.end

land.rhs:
  %18 = load i32, i32* %lo.addr, align 4
  %19 = load i32, i32* %n.addr, align 4
  %20 = icmp slt i32 %18, %19
  br label %land.end

land.end:
  %21 = phi i1 [ false, %while.cond ], [ %20, %land.rhs ]
  br i1 %21, label %while.body, label %while.end

while.body:
  %22 = load i32, i32* %lo.addr, align 4
  %23 = load i32, i32* %n.addr, align 4
  %24 = call i32 @nish.stepTo(i32 %22, i32 32, i32 %23)
  store i32 %24, i32* %hi.addr, align 4
  %25 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %26 = load i32, i32* %lo.addr, align 4
  %27 = load i32, i32* %hi.addr, align 4
  call void @nish.insertionRun$$Row$fn.5.byKey(%struct.nish_array* %25, %struct.nish_array* %xs, i32 %26, i32 %27)
  %28 = load i32, i32* %hi.addr, align 4
  store i32 %28, i32* %lo.addr, align 4
  br label %while.cond

while.end:
  store i1 false, i1* %inTmp.addr, align 1
  store i32 32, i32* %width.addr, align 4
  br label %while.cond.1

while.cond.1:
  %29 = load i32, i32* %width.addr, align 4
  %30 = icmp sgt i32 %29, 0
  br i1 %30, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %31 = load i32, i32* %width.addr, align 4
  %32 = load i32, i32* %n.addr, align 4
  %33 = icmp slt i32 %31, %32
  br label %land.end.1

land.end.1:
  %34 = phi i1 [ false, %while.cond.1 ], [ %33, %land.rhs.1 ]
  br i1 %34, label %while.body.1, label %while.end.1

while.body.1:
  %35 = load i1, i1* %inTmp.addr, align 1
  br i1 %35, label %if.then.1, label %if.else

if.then.1:
  %36 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %37 = load i32, i32* %n.addr, align 4
  %38 = load i32, i32* %width.addr, align 4
  call void @nish.mergePass$$Row$fn.5.byKey(%struct.nish_array* %36, %struct.nish_array* %xs, i32 %37, i32 %38)
  br label %if.end.1

if.else:
  %39 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %40 = load i32, i32* %n.addr, align 4
  %41 = load i32, i32* %width.addr, align 4
  call void @nish.mergePass$$Row$fn.5.byKey(%struct.nish_array* %xs, %struct.nish_array* %39, i32 %40, i32 %41)
  br label %if.end.1

if.end.1:
  %42 = load i1, i1* %inTmp.addr, align 1
  %43 = xor i1 %42, true
  store i1 %43, i1* %inTmp.addr, align 1
  %44 = load i32, i32* %width.addr, align 4
  %45 = load i32, i32* %width.addr, align 4
  %46 = load i32, i32* %n.addr, align 4
  %47 = call i32 @nish.stepTo(i32 %44, i32 %45, i32 %46)
  store i32 %47, i32* %width.addr, align 4
  br label %while.cond.1

while.end.1:
  %48 = load i1, i1* %inTmp.addr, align 1
  br i1 %48, label %if.then.2, label %if.end.2

if.then.2:
  %49 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %50 = load i32, i32* %n.addr, align 4
  call void @nish.copyRun$$Row(%struct.nish_array* %49, %struct.nish_array* %xs, i32 0, i32 %50)
  br label %if.end.2

if.end.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.nish_array* %xs
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sortWith$str$fn.8.byLength(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %tmp.addr = alloca %struct.nish_array*, align 8
  %lo.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  %inTmp.addr = alloca i1, align 1
  %width.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  %3 = load i32, i32* %n.addr, align 4
  %4 = icmp slt i32 %3, 2
  br i1 %4, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.nish_array* %xs

if.end:
  %5 = load i32, i32* %n.addr, align 4
  %6 = sext i32 %5 to i64
  %7 = call i8* @nish_alloc_struct(i64 24)
  %8 = bitcast i8* %7 to %struct.nish_array*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  store i64 %6, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 1
  store i64 %6, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = mul i64 %6, 8
  %12 = call i8* @nish_alloc_struct(i64 %11)
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  store i8* %12, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %8, %struct.nish_array** %tmp.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %15 = load i32, i32* %n.addr, align 4
  call void @nish.copyRun$str(%struct.nish_array* %xs, %struct.nish_array* %14, i32 0, i32 %15)
  store i32 0, i32* %lo.addr, align 4
  br label %while.cond

while.cond:
  %16 = load i32, i32* %lo.addr, align 4
  %17 = icmp sge i32 %16, 0
  br i1 %17, label %land.rhs, label %land.end

land.rhs:
  %18 = load i32, i32* %lo.addr, align 4
  %19 = load i32, i32* %n.addr, align 4
  %20 = icmp slt i32 %18, %19
  br label %land.end

land.end:
  %21 = phi i1 [ false, %while.cond ], [ %20, %land.rhs ]
  br i1 %21, label %while.body, label %while.end

while.body:
  %22 = load i32, i32* %lo.addr, align 4
  %23 = load i32, i32* %n.addr, align 4
  %24 = call i32 @nish.stepTo(i32 %22, i32 32, i32 %23)
  store i32 %24, i32* %hi.addr, align 4
  %25 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %26 = load i32, i32* %lo.addr, align 4
  %27 = load i32, i32* %hi.addr, align 4
  call void @nish.insertionRun$str$fn.8.byLength(%struct.nish_array* %25, %struct.nish_array* %xs, i32 %26, i32 %27)
  %28 = load i32, i32* %hi.addr, align 4
  store i32 %28, i32* %lo.addr, align 4
  br label %while.cond

while.end:
  store i1 false, i1* %inTmp.addr, align 1
  store i32 32, i32* %width.addr, align 4
  br label %while.cond.1

while.cond.1:
  %29 = load i32, i32* %width.addr, align 4
  %30 = icmp sgt i32 %29, 0
  br i1 %30, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %31 = load i32, i32* %width.addr, align 4
  %32 = load i32, i32* %n.addr, align 4
  %33 = icmp slt i32 %31, %32
  br label %land.end.1

land.end.1:
  %34 = phi i1 [ false, %while.cond.1 ], [ %33, %land.rhs.1 ]
  br i1 %34, label %while.body.1, label %while.end.1

while.body.1:
  %35 = load i1, i1* %inTmp.addr, align 1
  br i1 %35, label %if.then.1, label %if.else

if.then.1:
  %36 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %37 = load i32, i32* %n.addr, align 4
  %38 = load i32, i32* %width.addr, align 4
  call void @nish.mergePass$str$fn.8.byLength(%struct.nish_array* %36, %struct.nish_array* %xs, i32 %37, i32 %38)
  br label %if.end.1

if.else:
  %39 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %40 = load i32, i32* %n.addr, align 4
  %41 = load i32, i32* %width.addr, align 4
  call void @nish.mergePass$str$fn.8.byLength(%struct.nish_array* %xs, %struct.nish_array* %39, i32 %40, i32 %41)
  br label %if.end.1

if.end.1:
  %42 = load i1, i1* %inTmp.addr, align 1
  %43 = xor i1 %42, true
  store i1 %43, i1* %inTmp.addr, align 1
  %44 = load i32, i32* %width.addr, align 4
  %45 = load i32, i32* %width.addr, align 4
  %46 = load i32, i32* %n.addr, align 4
  %47 = call i32 @nish.stepTo(i32 %44, i32 %45, i32 %46)
  store i32 %47, i32* %width.addr, align 4
  br label %while.cond.1

while.end.1:
  %48 = load i1, i1* %inTmp.addr, align 1
  br i1 %48, label %if.then.2, label %if.end.2

if.then.2:
  %49 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %50 = load i32, i32* %n.addr, align 4
  call void @nish.copyRun$str(%struct.nish_array* %49, %struct.nish_array* %xs, i32 0, i32 %50)
  br label %if.end.2

if.end.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.nish_array* %xs
}

define internal void @nish.copyRun$$Row(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %hi) #0 {
entry:
  %k.addr = alloca i32, align 4
  store i32 %lo, i32* %k.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %8 = load i32, i32* %k.addr, align 4
  %9 = icmp sge i32 %8, 0
  br i1 %9, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %10 = load i32, i32* %k.addr, align 4
  %11 = icmp slt i32 %10, %hi
  br label %land.end.2

land.end.2:
  %12 = phi i1 [ false, %for.cond ], [ %11, %land.rhs.2 ]
  br i1 %12, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %13 = load i32, i32* %k.addr, align 4
  %14 = trunc i64 %1 to i32
  %15 = icmp slt i32 %13, %14
  br label %land.end.1

land.end.1:
  %16 = phi i1 [ false, %land.end.2 ], [ %15, %land.rhs.1 ]
  br i1 %16, label %land.rhs, label %land.end

land.rhs:
  %17 = load i32, i32* %k.addr, align 4
  %18 = trunc i64 %5 to i32
  %19 = icmp slt i32 %17, %18
  br label %land.end

land.end:
  %20 = phi i1 [ false, %land.end.1 ], [ %19, %land.rhs ]
  br i1 %20, label %for.body, label %for.end

for.body:
  %21 = load i32, i32* %k.addr, align 4
  %22 = sext i32 %21 to i64
  %23 = load i32, i32* %k.addr, align 4
  %24 = sext i32 %23 to i64
  %25 = bitcast i8* %3 to %struct.Row*
  %26 = getelementptr inbounds %struct.Row, %struct.Row* %25, i64 %24
  %27 = bitcast i8* %7 to %struct.Row*
  %28 = getelementptr inbounds %struct.Row, %struct.Row* %27, i64 %22
  %29 = bitcast %struct.Row* %28 to i8*
  %30 = bitcast %struct.Row* %26 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %29, i8* align 4 %30, i64 12, i1 false), !alias.scope !4, !noalias !3
  br label %for.inc

for.inc:
  %31 = load i32, i32* %k.addr, align 4
  %32 = add nsw i32 %31, 1
  store i32 %32, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.insertionRun$$Row$fn.5.byKey(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %hi) #0 {
entry:
  %d.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %r.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr.1 = alloca i32, align 4
  %0 = add i32 %lo, 1
  store i32 %0, i32* %d.addr, align 4
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %while.cond

while.cond:
  %5 = load i32, i32* %d.addr, align 4
  %6 = icmp sgt i32 %5, 0
  br i1 %6, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %7 = load i32, i32* %d.addr, align 4
  %8 = icmp slt i32 %7, %hi
  br label %land.end.1

land.end.1:
  %9 = phi i1 [ false, %while.cond ], [ %8, %land.rhs.1 ]
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %d.addr, align 4
  %11 = trunc i64 %2 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %land.end.1 ], [ %12, %land.rhs ]
  br i1 %13, label %while.body, label %while.end

while.body:
  %14 = load i32, i32* %d.addr, align 4
  %15 = sub nsw i32 %14, 1
  store i32 %15, i32* %p.addr, align 4
  %16 = load i32, i32* %p.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = bitcast i8* %4 to %struct.Row*
  %19 = getelementptr inbounds %struct.Row, %struct.Row* %18, i64 %17
  %20 = load i32, i32* %d.addr, align 4
  %21 = sext i32 %20 to i64
  %22 = bitcast i8* %4 to %struct.Row*
  %23 = getelementptr inbounds %struct.Row, %struct.Row* %22, i64 %21
  %24 = call i32 @byKey$(%struct.Row* %19, %struct.Row* %23)
  %25 = icmp sgt i32 %24, 0
  %26 = xor i1 %25, true
  br i1 %26, label %if.then, label %if.end

if.then:
  br label %while.end

if.end:
  %27 = load i32, i32* %d.addr, align 4
  %28 = add i32 %27, 1
  store i32 %28, i32* %d.addr, align 4
  br label %while.cond

while.end:
  %29 = load i32, i32* %d.addr, align 4
  %30 = icmp sge i32 %29, %hi
  br i1 %30, label %if.then.1, label %if.end.1

if.then.1:
  %31 = sub i32 %hi, 1
  store i32 %31, i32* %r.addr, align 4
  store i32 %lo, i32* %k.addr, align 4
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %40 = load i32, i32* %k.addr, align 4
  %41 = icmp sge i32 %40, 0
  br i1 %41, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %42 = load i32, i32* %k.addr, align 4
  %43 = icmp slt i32 %42, %hi
  br label %land.end.5

land.end.5:
  %44 = phi i1 [ false, %for.cond ], [ %43, %land.rhs.5 ]
  br i1 %44, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %45 = load i32, i32* %k.addr, align 4
  %46 = trunc i64 %33 to i32
  %47 = icmp slt i32 %45, %46
  br label %land.end.4

land.end.4:
  %48 = phi i1 [ false, %land.end.5 ], [ %47, %land.rhs.4 ]
  br i1 %48, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %49 = load i32, i32* %r.addr, align 4
  %50 = icmp sge i32 %49, 0
  br label %land.end.3

land.end.3:
  %51 = phi i1 [ false, %land.end.4 ], [ %50, %land.rhs.3 ]
  br i1 %51, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %52 = load i32, i32* %r.addr, align 4
  %53 = trunc i64 %37 to i32
  %54 = icmp slt i32 %52, %53
  br label %land.end.2

land.end.2:
  %55 = phi i1 [ false, %land.end.3 ], [ %54, %land.rhs.2 ]
  br i1 %55, label %for.body, label %for.end

for.body:
  %56 = load i32, i32* %k.addr, align 4
  %57 = sext i32 %56 to i64
  %58 = load i32, i32* %r.addr, align 4
  %59 = sext i32 %58 to i64
  %60 = bitcast i8* %39 to %struct.Row*
  %61 = getelementptr inbounds %struct.Row, %struct.Row* %60, i64 %59
  %62 = bitcast i8* %35 to %struct.Row*
  %63 = getelementptr inbounds %struct.Row, %struct.Row* %62, i64 %57
  %64 = bitcast %struct.Row* %63 to i8*
  %65 = bitcast %struct.Row* %61 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %64, i8* align 4 %65, i64 12, i1 false), !alias.scope !4, !noalias !3
  %66 = load i32, i32* %r.addr, align 4
  %67 = sub i32 %66, 1
  store i32 %67, i32* %r.addr, align 4
  br label %for.inc

for.inc:
  %68 = load i32, i32* %k.addr, align 4
  %69 = add nsw i32 %68, 1
  store i32 %69, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void

if.end.1:
  store i32 %lo, i32* %i.addr, align 4
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %71 = load i64, i64* %70, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %73 = load i8*, i8** %72, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %75 = load i64, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.1

for.cond.1:
  %78 = load i32, i32* %i.addr, align 4
  %79 = icmp sge i32 %78, 0
  br i1 %79, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %80 = load i32, i32* %i.addr, align 4
  %81 = icmp slt i32 %80, %hi
  br label %land.end.6

land.end.6:
  %82 = phi i1 [ false, %for.cond.1 ], [ %81, %land.rhs.6 ]
  br i1 %82, label %for.body.1, label %for.end.1

for.body.1:
  %83 = load i32, i32* %i.addr, align 4
  store i32 %83, i32* %j.addr, align 4
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %85 = load i64, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %87 = load i8*, i8** %86, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %89 = load i64, i64* %88, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %91 = load i8*, i8** %90, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %while.cond.1

while.cond.1:
  %92 = load i32, i32* %j.addr, align 4
  %93 = icmp sgt i32 %92, %lo
  br i1 %93, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %94 = load i32, i32* %j.addr, align 4
  %95 = icmp sgt i32 %94, 0
  br label %land.end.9

land.end.9:
  %96 = phi i1 [ false, %while.cond.1 ], [ %95, %land.rhs.9 ]
  br i1 %96, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %97 = load i32, i32* %j.addr, align 4
  %98 = trunc i64 %85 to i32
  %99 = icmp slt i32 %97, %98
  br label %land.end.8

land.end.8:
  %100 = phi i1 [ false, %land.end.9 ], [ %99, %land.rhs.8 ]
  br i1 %100, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %101 = load i32, i32* %i.addr, align 4
  %102 = trunc i64 %89 to i32
  %103 = icmp slt i32 %101, %102
  br label %land.end.7

land.end.7:
  %104 = phi i1 [ false, %land.end.8 ], [ %103, %land.rhs.7 ]
  br i1 %104, label %while.body.1, label %while.end.1

while.body.1:
  %105 = load i32, i32* %j.addr, align 4
  %106 = sub nsw i32 %105, 1
  store i32 %106, i32* %k.addr.1, align 4
  %107 = load i32, i32* %k.addr.1, align 4
  %108 = sext i32 %107 to i64
  %109 = bitcast i8* %87 to %struct.Row*
  %110 = getelementptr inbounds %struct.Row, %struct.Row* %109, i64 %108
  %111 = load i32, i32* %i.addr, align 4
  %112 = sext i32 %111 to i64
  %113 = bitcast i8* %91 to %struct.Row*
  %114 = getelementptr inbounds %struct.Row, %struct.Row* %113, i64 %112
  %115 = call i32 @byKey$(%struct.Row* %110, %struct.Row* %114)
  %116 = icmp sgt i32 %115, 0
  %117 = xor i1 %116, true
  br i1 %117, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %118 = load i32, i32* %k.addr.1, align 4
  %119 = icmp slt i32 %118, 0
  br label %lor.end.2

lor.end.2:
  %120 = phi i1 [ true, %while.body.1 ], [ %119, %lor.rhs.2 ]
  br i1 %120, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %121 = load i32, i32* %k.addr.1, align 4
  %122 = trunc i64 %85 to i32
  %123 = icmp sge i32 %121, %122
  br label %lor.end.1

lor.end.1:
  %124 = phi i1 [ true, %lor.end.2 ], [ %123, %lor.rhs.1 ]
  br i1 %124, label %lor.end, label %lor.rhs

lor.rhs:
  %125 = load i32, i32* %j.addr, align 4
  %126 = trunc i64 %85 to i32
  %127 = icmp sge i32 %125, %126
  br label %lor.end

lor.end:
  %128 = phi i1 [ true, %lor.end.1 ], [ %127, %lor.rhs ]
  br i1 %128, label %if.then.2, label %if.end.2

if.then.2:
  br label %while.end.1

if.end.2:
  %129 = load i32, i32* %j.addr, align 4
  %130 = sext i32 %129 to i64
  %131 = load i32, i32* %k.addr.1, align 4
  %132 = sext i32 %131 to i64
  %133 = bitcast i8* %87 to %struct.Row*
  %134 = getelementptr inbounds %struct.Row, %struct.Row* %133, i64 %132
  %135 = bitcast i8* %87 to %struct.Row*
  %136 = getelementptr inbounds %struct.Row, %struct.Row* %135, i64 %130
  %137 = bitcast %struct.Row* %136 to i8*
  %138 = bitcast %struct.Row* %134 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %137, i8* align 4 %138, i64 12, i1 false), !alias.scope !4, !noalias !3
  %139 = load i32, i32* %k.addr.1, align 4
  store i32 %139, i32* %j.addr, align 4
  br label %while.cond.1

while.end.1:
  %140 = load i32, i32* %i.addr, align 4
  %141 = trunc i64 %75 to i32
  %142 = icmp slt i32 %140, %141
  br i1 %142, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %143 = load i32, i32* %j.addr, align 4
  %144 = icmp sge i32 %143, 0
  br label %land.end.11

land.end.11:
  %145 = phi i1 [ false, %while.end.1 ], [ %144, %land.rhs.11 ]
  br i1 %145, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %146 = load i32, i32* %j.addr, align 4
  %147 = trunc i64 %71 to i32
  %148 = icmp slt i32 %146, %147
  br label %land.end.10

land.end.10:
  %149 = phi i1 [ false, %land.end.11 ], [ %148, %land.rhs.10 ]
  br i1 %149, label %if.then.3, label %if.end.3

if.then.3:
  %150 = load i32, i32* %j.addr, align 4
  %151 = sext i32 %150 to i64
  %152 = load i32, i32* %i.addr, align 4
  %153 = sext i32 %152 to i64
  %154 = bitcast i8* %77 to %struct.Row*
  %155 = getelementptr inbounds %struct.Row, %struct.Row* %154, i64 %153
  %156 = bitcast i8* %73 to %struct.Row*
  %157 = getelementptr inbounds %struct.Row, %struct.Row* %156, i64 %151
  %158 = bitcast %struct.Row* %157 to i8*
  %159 = bitcast %struct.Row* %155 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %158, i8* align 4 %159, i64 12, i1 false), !alias.scope !4, !noalias !3
  br label %if.end.3

if.end.3:
  br label %for.inc.1

for.inc.1:
  %160 = load i32, i32* %i.addr, align 4
  %161 = add nsw i32 %160, 1
  store i32 %161, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  ret void
}

define internal void @nish.mergePass$$Row$fn.5.byKey(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %n, i32 noundef %width) #0 {
entry:
  %lo.addr = alloca i32, align 4
  %mid.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  store i32 0, i32* %lo.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %lo.addr, align 4
  %1 = icmp sge i32 %0, 0
  br i1 %1, label %land.rhs, label %land.end

land.rhs:
  %2 = load i32, i32* %lo.addr, align 4
  %3 = icmp slt i32 %2, %n
  br label %land.end

land.end:
  %4 = phi i1 [ false, %while.cond ], [ %3, %land.rhs ]
  br i1 %4, label %while.body, label %while.end

while.body:
  %5 = load i32, i32* %lo.addr, align 4
  %6 = call i32 @nish.stepTo(i32 %5, i32 %width, i32 %n)
  store i32 %6, i32* %mid.addr, align 4
  %7 = load i32, i32* %mid.addr, align 4
  %8 = call i32 @nish.stepTo(i32 %7, i32 %width, i32 %n)
  store i32 %8, i32* %hi.addr, align 4
  %9 = load i32, i32* %lo.addr, align 4
  %10 = load i32, i32* %mid.addr, align 4
  %11 = load i32, i32* %hi.addr, align 4
  call void @nish.mergeRuns$$Row$fn.5.byKey(%struct.nish_array* %src, %struct.nish_array* %dst, i32 %9, i32 %10, i32 %11)
  %12 = load i32, i32* %hi.addr, align 4
  store i32 %12, i32* %lo.addr, align 4
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.copyRun$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %hi) #0 {
entry:
  %k.addr = alloca i32, align 4
  store i32 %lo, i32* %k.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %8 = load i32, i32* %k.addr, align 4
  %9 = icmp sge i32 %8, 0
  br i1 %9, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %10 = load i32, i32* %k.addr, align 4
  %11 = icmp slt i32 %10, %hi
  br label %land.end.2

land.end.2:
  %12 = phi i1 [ false, %for.cond ], [ %11, %land.rhs.2 ]
  br i1 %12, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %13 = load i32, i32* %k.addr, align 4
  %14 = trunc i64 %1 to i32
  %15 = icmp slt i32 %13, %14
  br label %land.end.1

land.end.1:
  %16 = phi i1 [ false, %land.end.2 ], [ %15, %land.rhs.1 ]
  br i1 %16, label %land.rhs, label %land.end

land.rhs:
  %17 = load i32, i32* %k.addr, align 4
  %18 = trunc i64 %5 to i32
  %19 = icmp slt i32 %17, %18
  br label %land.end

land.end:
  %20 = phi i1 [ false, %land.end.1 ], [ %19, %land.rhs ]
  br i1 %20, label %for.body, label %for.end

for.body:
  %21 = load i32, i32* %k.addr, align 4
  %22 = sext i32 %21 to i64
  %23 = load i32, i32* %k.addr, align 4
  %24 = sext i32 %23 to i64
  %25 = bitcast i8* %3 to i8**
  %26 = getelementptr inbounds i8*, i8** %25, i64 %24
  %27 = load i8*, i8** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %28 = bitcast i8* %7 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 %22
  store i8* %27, i8** %29, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  br label %for.inc

for.inc:
  %30 = load i32, i32* %k.addr, align 4
  %31 = add nsw i32 %30, 1
  store i32 %31, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.insertionRun$str$fn.8.byLength(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %hi) #0 {
entry:
  %d.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %r.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr.1 = alloca i32, align 4
  %0 = add i32 %lo, 1
  store i32 %0, i32* %d.addr, align 4
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %while.cond

while.cond:
  %5 = load i32, i32* %d.addr, align 4
  %6 = icmp sgt i32 %5, 0
  br i1 %6, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %7 = load i32, i32* %d.addr, align 4
  %8 = icmp slt i32 %7, %hi
  br label %land.end.1

land.end.1:
  %9 = phi i1 [ false, %while.cond ], [ %8, %land.rhs.1 ]
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %d.addr, align 4
  %11 = trunc i64 %2 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %land.end.1 ], [ %12, %land.rhs ]
  br i1 %13, label %while.body, label %while.end

while.body:
  %14 = load i32, i32* %d.addr, align 4
  %15 = sub nsw i32 %14, 1
  store i32 %15, i32* %p.addr, align 4
  %16 = load i32, i32* %p.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = bitcast i8* %4 to i8**
  %19 = getelementptr inbounds i8*, i8** %18, i64 %17
  %20 = load i8*, i8** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %21 = load i32, i32* %d.addr, align 4
  %22 = sext i32 %21 to i64
  %23 = bitcast i8* %4 to i8**
  %24 = getelementptr inbounds i8*, i8** %23, i64 %22
  %25 = load i8*, i8** %24, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %26 = call i32 @byLength$(i8* %20, i8* %25)
  %27 = icmp sgt i32 %26, 0
  %28 = xor i1 %27, true
  br i1 %28, label %if.then, label %if.end

if.then:
  br label %while.end

if.end:
  %29 = load i32, i32* %d.addr, align 4
  %30 = add i32 %29, 1
  store i32 %30, i32* %d.addr, align 4
  br label %while.cond

while.end:
  %31 = load i32, i32* %d.addr, align 4
  %32 = icmp sge i32 %31, %hi
  br i1 %32, label %if.then.1, label %if.end.1

if.then.1:
  %33 = sub i32 %hi, 1
  store i32 %33, i32* %r.addr, align 4
  store i32 %lo, i32* %k.addr, align 4
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %42 = load i32, i32* %k.addr, align 4
  %43 = icmp sge i32 %42, 0
  br i1 %43, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %44 = load i32, i32* %k.addr, align 4
  %45 = icmp slt i32 %44, %hi
  br label %land.end.5

land.end.5:
  %46 = phi i1 [ false, %for.cond ], [ %45, %land.rhs.5 ]
  br i1 %46, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %47 = load i32, i32* %k.addr, align 4
  %48 = trunc i64 %35 to i32
  %49 = icmp slt i32 %47, %48
  br label %land.end.4

land.end.4:
  %50 = phi i1 [ false, %land.end.5 ], [ %49, %land.rhs.4 ]
  br i1 %50, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %51 = load i32, i32* %r.addr, align 4
  %52 = icmp sge i32 %51, 0
  br label %land.end.3

land.end.3:
  %53 = phi i1 [ false, %land.end.4 ], [ %52, %land.rhs.3 ]
  br i1 %53, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %54 = load i32, i32* %r.addr, align 4
  %55 = trunc i64 %39 to i32
  %56 = icmp slt i32 %54, %55
  br label %land.end.2

land.end.2:
  %57 = phi i1 [ false, %land.end.3 ], [ %56, %land.rhs.2 ]
  br i1 %57, label %for.body, label %for.end

for.body:
  %58 = load i32, i32* %k.addr, align 4
  %59 = sext i32 %58 to i64
  %60 = load i32, i32* %r.addr, align 4
  %61 = sext i32 %60 to i64
  %62 = bitcast i8* %41 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %61
  %64 = load i8*, i8** %63, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %65 = bitcast i8* %37 to i8**
  %66 = getelementptr inbounds i8*, i8** %65, i64 %59
  store i8* %64, i8** %66, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %67 = load i32, i32* %r.addr, align 4
  %68 = sub i32 %67, 1
  store i32 %68, i32* %r.addr, align 4
  br label %for.inc

for.inc:
  %69 = load i32, i32* %k.addr, align 4
  %70 = add nsw i32 %69, 1
  store i32 %70, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void

if.end.1:
  store i32 %lo, i32* %i.addr, align 4
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %72 = load i64, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %74 = load i8*, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %76 = load i64, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %78 = load i8*, i8** %77, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.1

for.cond.1:
  %79 = load i32, i32* %i.addr, align 4
  %80 = icmp sge i32 %79, 0
  br i1 %80, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %81 = load i32, i32* %i.addr, align 4
  %82 = icmp slt i32 %81, %hi
  br label %land.end.6

land.end.6:
  %83 = phi i1 [ false, %for.cond.1 ], [ %82, %land.rhs.6 ]
  br i1 %83, label %for.body.1, label %for.end.1

for.body.1:
  %84 = load i32, i32* %i.addr, align 4
  store i32 %84, i32* %j.addr, align 4
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %86 = load i64, i64* %85, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %88 = load i8*, i8** %87, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %90 = load i64, i64* %89, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %92 = load i8*, i8** %91, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %while.cond.1

while.cond.1:
  %93 = load i32, i32* %j.addr, align 4
  %94 = icmp sgt i32 %93, %lo
  br i1 %94, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %95 = load i32, i32* %j.addr, align 4
  %96 = icmp sgt i32 %95, 0
  br label %land.end.9

land.end.9:
  %97 = phi i1 [ false, %while.cond.1 ], [ %96, %land.rhs.9 ]
  br i1 %97, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %98 = load i32, i32* %j.addr, align 4
  %99 = trunc i64 %86 to i32
  %100 = icmp slt i32 %98, %99
  br label %land.end.8

land.end.8:
  %101 = phi i1 [ false, %land.end.9 ], [ %100, %land.rhs.8 ]
  br i1 %101, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %102 = load i32, i32* %i.addr, align 4
  %103 = trunc i64 %90 to i32
  %104 = icmp slt i32 %102, %103
  br label %land.end.7

land.end.7:
  %105 = phi i1 [ false, %land.end.8 ], [ %104, %land.rhs.7 ]
  br i1 %105, label %while.body.1, label %while.end.1

while.body.1:
  %106 = load i32, i32* %j.addr, align 4
  %107 = sub nsw i32 %106, 1
  store i32 %107, i32* %k.addr.1, align 4
  %108 = load i32, i32* %k.addr.1, align 4
  %109 = sext i32 %108 to i64
  %110 = bitcast i8* %88 to i8**
  %111 = getelementptr inbounds i8*, i8** %110, i64 %109
  %112 = load i8*, i8** %111, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %113 = load i32, i32* %i.addr, align 4
  %114 = sext i32 %113 to i64
  %115 = bitcast i8* %92 to i8**
  %116 = getelementptr inbounds i8*, i8** %115, i64 %114
  %117 = load i8*, i8** %116, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %118 = call i32 @byLength$(i8* %112, i8* %117)
  %119 = icmp sgt i32 %118, 0
  %120 = xor i1 %119, true
  br i1 %120, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %121 = load i32, i32* %k.addr.1, align 4
  %122 = icmp slt i32 %121, 0
  br label %lor.end.2

lor.end.2:
  %123 = phi i1 [ true, %while.body.1 ], [ %122, %lor.rhs.2 ]
  br i1 %123, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %124 = load i32, i32* %k.addr.1, align 4
  %125 = trunc i64 %86 to i32
  %126 = icmp sge i32 %124, %125
  br label %lor.end.1

lor.end.1:
  %127 = phi i1 [ true, %lor.end.2 ], [ %126, %lor.rhs.1 ]
  br i1 %127, label %lor.end, label %lor.rhs

lor.rhs:
  %128 = load i32, i32* %j.addr, align 4
  %129 = trunc i64 %86 to i32
  %130 = icmp sge i32 %128, %129
  br label %lor.end

lor.end:
  %131 = phi i1 [ true, %lor.end.1 ], [ %130, %lor.rhs ]
  br i1 %131, label %if.then.2, label %if.end.2

if.then.2:
  br label %while.end.1

if.end.2:
  %132 = load i32, i32* %j.addr, align 4
  %133 = sext i32 %132 to i64
  %134 = load i32, i32* %k.addr.1, align 4
  %135 = sext i32 %134 to i64
  %136 = bitcast i8* %88 to i8**
  %137 = getelementptr inbounds i8*, i8** %136, i64 %135
  %138 = load i8*, i8** %137, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %139 = bitcast i8* %88 to i8**
  %140 = getelementptr inbounds i8*, i8** %139, i64 %133
  store i8* %138, i8** %140, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %141 = load i32, i32* %k.addr.1, align 4
  store i32 %141, i32* %j.addr, align 4
  br label %while.cond.1

while.end.1:
  %142 = load i32, i32* %i.addr, align 4
  %143 = trunc i64 %76 to i32
  %144 = icmp slt i32 %142, %143
  br i1 %144, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %145 = load i32, i32* %j.addr, align 4
  %146 = icmp sge i32 %145, 0
  br label %land.end.11

land.end.11:
  %147 = phi i1 [ false, %while.end.1 ], [ %146, %land.rhs.11 ]
  br i1 %147, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %148 = load i32, i32* %j.addr, align 4
  %149 = trunc i64 %72 to i32
  %150 = icmp slt i32 %148, %149
  br label %land.end.10

land.end.10:
  %151 = phi i1 [ false, %land.end.11 ], [ %150, %land.rhs.10 ]
  br i1 %151, label %if.then.3, label %if.end.3

if.then.3:
  %152 = load i32, i32* %j.addr, align 4
  %153 = sext i32 %152 to i64
  %154 = load i32, i32* %i.addr, align 4
  %155 = sext i32 %154 to i64
  %156 = bitcast i8* %78 to i8**
  %157 = getelementptr inbounds i8*, i8** %156, i64 %155
  %158 = load i8*, i8** %157, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %159 = bitcast i8* %74 to i8**
  %160 = getelementptr inbounds i8*, i8** %159, i64 %153
  store i8* %158, i8** %160, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  br label %if.end.3

if.end.3:
  br label %for.inc.1

for.inc.1:
  %161 = load i32, i32* %i.addr, align 4
  %162 = add nsw i32 %161, 1
  store i32 %162, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  ret void
}

define internal void @nish.mergePass$str$fn.8.byLength(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %n, i32 noundef %width) #0 {
entry:
  %lo.addr = alloca i32, align 4
  %mid.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  store i32 0, i32* %lo.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %lo.addr, align 4
  %1 = icmp sge i32 %0, 0
  br i1 %1, label %land.rhs, label %land.end

land.rhs:
  %2 = load i32, i32* %lo.addr, align 4
  %3 = icmp slt i32 %2, %n
  br label %land.end

land.end:
  %4 = phi i1 [ false, %while.cond ], [ %3, %land.rhs ]
  br i1 %4, label %while.body, label %while.end

while.body:
  %5 = load i32, i32* %lo.addr, align 4
  %6 = call i32 @nish.stepTo(i32 %5, i32 %width, i32 %n)
  store i32 %6, i32* %mid.addr, align 4
  %7 = load i32, i32* %mid.addr, align 4
  %8 = call i32 @nish.stepTo(i32 %7, i32 %width, i32 %n)
  store i32 %8, i32* %hi.addr, align 4
  %9 = load i32, i32* %lo.addr, align 4
  %10 = load i32, i32* %mid.addr, align 4
  %11 = load i32, i32* %hi.addr, align 4
  call void @nish.mergeRuns$str$fn.8.byLength(%struct.nish_array* %src, %struct.nish_array* %dst, i32 %9, i32 %10, i32 %11)
  %12 = load i32, i32* %hi.addr, align 4
  store i32 %12, i32* %lo.addr, align 4
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.mergeRuns$$Row$fn.5.byKey(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %mid, i32 noundef %hi) #0 {
entry:
  %last.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %right.addr = alloca i1, align 1
  %0 = icmp sgt i32 %mid, 0
  br i1 %0, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %1 = icmp slt i32 %mid, %hi
  br label %land.end.1

land.end.1:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs.1 ]
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %mid, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %land.end.1 ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = sub nsw i32 %mid, 1
  store i32 %8, i32* %last.addr, align 4
  %9 = load i32, i32* %last.addr, align 4
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = trunc i64 %11 to i32
  %13 = icmp slt i32 %9, %12
  br i1 %13, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %14 = load i32, i32* %last.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %18 = bitcast i8* %17 to %struct.Row*
  %19 = getelementptr inbounds %struct.Row, %struct.Row* %18, i64 %15
  %20 = sext i32 %mid to i64
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %23 = bitcast i8* %22 to %struct.Row*
  %24 = getelementptr inbounds %struct.Row, %struct.Row* %23, i64 %20
  %25 = call i32 @byKey$(%struct.Row* %19, %struct.Row* %24)
  %26 = icmp sgt i32 %25, 0
  %27 = xor i1 %26, true
  br label %land.end.2

land.end.2:
  %28 = phi i1 [ false, %if.then ], [ %27, %land.rhs.2 ]
  br i1 %28, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish.copyRun$$Row(%struct.nish_array* %src, %struct.nish_array* %dst, i32 %lo, i32 %hi)
  ret void

if.end.1:
  br label %if.end

if.end:
  store i32 %lo, i32* %i.addr, align 4
  store i32 %mid, i32* %j.addr, align 4
  store i32 %lo, i32* %k.addr, align 4
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %37 = load i32, i32* %k.addr, align 4
  %38 = icmp sge i32 %37, 0
  br i1 %38, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %39 = load i32, i32* %k.addr, align 4
  %40 = icmp slt i32 %39, %hi
  br label %land.end.3

land.end.3:
  %41 = phi i1 [ false, %for.cond ], [ %40, %land.rhs.3 ]
  br i1 %41, label %for.body, label %for.end

for.body:
  %42 = load i32, i32* %i.addr, align 4
  %43 = icmp sge i32 %42, %mid
  store i1 %43, i1* %right.addr, align 1
  %44 = load i1, i1* %right.addr, align 1
  %45 = xor i1 %44, true
  br i1 %45, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %46 = load i32, i32* %j.addr, align 4
  %47 = icmp slt i32 %46, %hi
  br label %land.end.8

land.end.8:
  %48 = phi i1 [ false, %for.body ], [ %47, %land.rhs.8 ]
  br i1 %48, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %49 = load i32, i32* %i.addr, align 4
  %50 = icmp sge i32 %49, 0
  br label %land.end.7

land.end.7:
  %51 = phi i1 [ false, %land.end.8 ], [ %50, %land.rhs.7 ]
  br i1 %51, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %52 = load i32, i32* %i.addr, align 4
  %53 = trunc i64 %30 to i32
  %54 = icmp slt i32 %52, %53
  br label %land.end.6

land.end.6:
  %55 = phi i1 [ false, %land.end.7 ], [ %54, %land.rhs.6 ]
  br i1 %55, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %56 = load i32, i32* %j.addr, align 4
  %57 = icmp sge i32 %56, 0
  br label %land.end.5

land.end.5:
  %58 = phi i1 [ false, %land.end.6 ], [ %57, %land.rhs.5 ]
  br i1 %58, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %59 = load i32, i32* %j.addr, align 4
  %60 = trunc i64 %30 to i32
  %61 = icmp slt i32 %59, %60
  br label %land.end.4

land.end.4:
  %62 = phi i1 [ false, %land.end.5 ], [ %61, %land.rhs.4 ]
  br i1 %62, label %if.then.2, label %if.end.2

if.then.2:
  %63 = load i32, i32* %i.addr, align 4
  %64 = sext i32 %63 to i64
  %65 = bitcast i8* %32 to %struct.Row*
  %66 = getelementptr inbounds %struct.Row, %struct.Row* %65, i64 %64
  %67 = load i32, i32* %j.addr, align 4
  %68 = sext i32 %67 to i64
  %69 = bitcast i8* %32 to %struct.Row*
  %70 = getelementptr inbounds %struct.Row, %struct.Row* %69, i64 %68
  %71 = call i32 @byKey$(%struct.Row* %66, %struct.Row* %70)
  %72 = icmp sgt i32 %71, 0
  store i1 %72, i1* %right.addr, align 1
  br label %if.end.2

if.end.2:
  %73 = load i1, i1* %right.addr, align 1
  br i1 %73, label %if.then.3, label %if.else

if.then.3:
  %74 = load i32, i32* %j.addr, align 4
  %75 = icmp sge i32 %74, 0
  br i1 %75, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %76 = load i32, i32* %j.addr, align 4
  %77 = trunc i64 %30 to i32
  %78 = icmp slt i32 %76, %77
  br label %land.end.10

land.end.10:
  %79 = phi i1 [ false, %if.then.3 ], [ %78, %land.rhs.10 ]
  br i1 %79, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %80 = load i32, i32* %k.addr, align 4
  %81 = trunc i64 %34 to i32
  %82 = icmp slt i32 %80, %81
  br label %land.end.9

land.end.9:
  %83 = phi i1 [ false, %land.end.10 ], [ %82, %land.rhs.9 ]
  br i1 %83, label %if.then.4, label %if.end.4

if.then.4:
  %84 = load i32, i32* %k.addr, align 4
  %85 = sext i32 %84 to i64
  %86 = load i32, i32* %j.addr, align 4
  %87 = sext i32 %86 to i64
  %88 = bitcast i8* %32 to %struct.Row*
  %89 = getelementptr inbounds %struct.Row, %struct.Row* %88, i64 %87
  %90 = bitcast i8* %36 to %struct.Row*
  %91 = getelementptr inbounds %struct.Row, %struct.Row* %90, i64 %85
  %92 = bitcast %struct.Row* %91 to i8*
  %93 = bitcast %struct.Row* %89 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %92, i8* align 4 %93, i64 12, i1 false), !alias.scope !4, !noalias !3
  br label %if.end.4

if.end.4:
  %94 = load i32, i32* %j.addr, align 4
  %95 = add i32 %94, 1
  store i32 %95, i32* %j.addr, align 4
  br label %if.end.3

if.else:
  %96 = load i32, i32* %i.addr, align 4
  %97 = icmp sge i32 %96, 0
  br i1 %97, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %98 = load i32, i32* %i.addr, align 4
  %99 = trunc i64 %30 to i32
  %100 = icmp slt i32 %98, %99
  br label %land.end.12

land.end.12:
  %101 = phi i1 [ false, %if.else ], [ %100, %land.rhs.12 ]
  br i1 %101, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %102 = load i32, i32* %k.addr, align 4
  %103 = trunc i64 %34 to i32
  %104 = icmp slt i32 %102, %103
  br label %land.end.11

land.end.11:
  %105 = phi i1 [ false, %land.end.12 ], [ %104, %land.rhs.11 ]
  br i1 %105, label %if.then.5, label %if.end.5

if.then.5:
  %106 = load i32, i32* %k.addr, align 4
  %107 = sext i32 %106 to i64
  %108 = load i32, i32* %i.addr, align 4
  %109 = sext i32 %108 to i64
  %110 = bitcast i8* %32 to %struct.Row*
  %111 = getelementptr inbounds %struct.Row, %struct.Row* %110, i64 %109
  %112 = bitcast i8* %36 to %struct.Row*
  %113 = getelementptr inbounds %struct.Row, %struct.Row* %112, i64 %107
  %114 = bitcast %struct.Row* %113 to i8*
  %115 = bitcast %struct.Row* %111 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %114, i8* align 4 %115, i64 12, i1 false), !alias.scope !4, !noalias !3
  br label %if.end.5

if.end.5:
  %116 = load i32, i32* %i.addr, align 4
  %117 = add i32 %116, 1
  store i32 %117, i32* %i.addr, align 4
  br label %if.end.3

if.end.3:
  br label %for.inc

for.inc:
  %118 = load i32, i32* %k.addr, align 4
  %119 = add nsw i32 %118, 1
  store i32 %119, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.mergeRuns$str$fn.8.byLength(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %mid, i32 noundef %hi) #0 {
entry:
  %last.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %right.addr = alloca i1, align 1
  %0 = icmp sgt i32 %mid, 0
  br i1 %0, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %1 = icmp slt i32 %mid, %hi
  br label %land.end.1

land.end.1:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs.1 ]
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %mid, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %land.end.1 ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = sub nsw i32 %mid, 1
  store i32 %8, i32* %last.addr, align 4
  %9 = load i32, i32* %last.addr, align 4
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = trunc i64 %11 to i32
  %13 = icmp slt i32 %9, %12
  br i1 %13, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %14 = load i32, i32* %last.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %18 = bitcast i8* %17 to i8**
  %19 = getelementptr inbounds i8*, i8** %18, i64 %15
  %20 = load i8*, i8** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %21 = sext i32 %mid to i64
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %21
  %26 = load i8*, i8** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %27 = call i32 @byLength$(i8* %20, i8* %26)
  %28 = icmp sgt i32 %27, 0
  %29 = xor i1 %28, true
  br label %land.end.2

land.end.2:
  %30 = phi i1 [ false, %if.then ], [ %29, %land.rhs.2 ]
  br i1 %30, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish.copyRun$str(%struct.nish_array* %src, %struct.nish_array* %dst, i32 %lo, i32 %hi)
  ret void

if.end.1:
  br label %if.end

if.end:
  store i32 %lo, i32* %i.addr, align 4
  store i32 %mid, i32* %j.addr, align 4
  store i32 %lo, i32* %k.addr, align 4
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %39 = load i32, i32* %k.addr, align 4
  %40 = icmp sge i32 %39, 0
  br i1 %40, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %41 = load i32, i32* %k.addr, align 4
  %42 = icmp slt i32 %41, %hi
  br label %land.end.3

land.end.3:
  %43 = phi i1 [ false, %for.cond ], [ %42, %land.rhs.3 ]
  br i1 %43, label %for.body, label %for.end

for.body:
  %44 = load i32, i32* %i.addr, align 4
  %45 = icmp sge i32 %44, %mid
  store i1 %45, i1* %right.addr, align 1
  %46 = load i1, i1* %right.addr, align 1
  %47 = xor i1 %46, true
  br i1 %47, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %48 = load i32, i32* %j.addr, align 4
  %49 = icmp slt i32 %48, %hi
  br label %land.end.8

land.end.8:
  %50 = phi i1 [ false, %for.body ], [ %49, %land.rhs.8 ]
  br i1 %50, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %51 = load i32, i32* %i.addr, align 4
  %52 = icmp sge i32 %51, 0
  br label %land.end.7

land.end.7:
  %53 = phi i1 [ false, %land.end.8 ], [ %52, %land.rhs.7 ]
  br i1 %53, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %54 = load i32, i32* %i.addr, align 4
  %55 = trunc i64 %32 to i32
  %56 = icmp slt i32 %54, %55
  br label %land.end.6

land.end.6:
  %57 = phi i1 [ false, %land.end.7 ], [ %56, %land.rhs.6 ]
  br i1 %57, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %58 = load i32, i32* %j.addr, align 4
  %59 = icmp sge i32 %58, 0
  br label %land.end.5

land.end.5:
  %60 = phi i1 [ false, %land.end.6 ], [ %59, %land.rhs.5 ]
  br i1 %60, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %61 = load i32, i32* %j.addr, align 4
  %62 = trunc i64 %32 to i32
  %63 = icmp slt i32 %61, %62
  br label %land.end.4

land.end.4:
  %64 = phi i1 [ false, %land.end.5 ], [ %63, %land.rhs.4 ]
  br i1 %64, label %if.then.2, label %if.end.2

if.then.2:
  %65 = load i32, i32* %i.addr, align 4
  %66 = sext i32 %65 to i64
  %67 = bitcast i8* %34 to i8**
  %68 = getelementptr inbounds i8*, i8** %67, i64 %66
  %69 = load i8*, i8** %68, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %70 = load i32, i32* %j.addr, align 4
  %71 = sext i32 %70 to i64
  %72 = bitcast i8* %34 to i8**
  %73 = getelementptr inbounds i8*, i8** %72, i64 %71
  %74 = load i8*, i8** %73, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %75 = call i32 @byLength$(i8* %69, i8* %74)
  %76 = icmp sgt i32 %75, 0
  store i1 %76, i1* %right.addr, align 1
  br label %if.end.2

if.end.2:
  %77 = load i1, i1* %right.addr, align 1
  br i1 %77, label %if.then.3, label %if.else

if.then.3:
  %78 = load i32, i32* %j.addr, align 4
  %79 = icmp sge i32 %78, 0
  br i1 %79, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %80 = load i32, i32* %j.addr, align 4
  %81 = trunc i64 %32 to i32
  %82 = icmp slt i32 %80, %81
  br label %land.end.10

land.end.10:
  %83 = phi i1 [ false, %if.then.3 ], [ %82, %land.rhs.10 ]
  br i1 %83, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %84 = load i32, i32* %k.addr, align 4
  %85 = trunc i64 %36 to i32
  %86 = icmp slt i32 %84, %85
  br label %land.end.9

land.end.9:
  %87 = phi i1 [ false, %land.end.10 ], [ %86, %land.rhs.9 ]
  br i1 %87, label %if.then.4, label %if.end.4

if.then.4:
  %88 = load i32, i32* %k.addr, align 4
  %89 = sext i32 %88 to i64
  %90 = load i32, i32* %j.addr, align 4
  %91 = sext i32 %90 to i64
  %92 = bitcast i8* %34 to i8**
  %93 = getelementptr inbounds i8*, i8** %92, i64 %91
  %94 = load i8*, i8** %93, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %95 = bitcast i8* %38 to i8**
  %96 = getelementptr inbounds i8*, i8** %95, i64 %89
  store i8* %94, i8** %96, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  br label %if.end.4

if.end.4:
  %97 = load i32, i32* %j.addr, align 4
  %98 = add i32 %97, 1
  store i32 %98, i32* %j.addr, align 4
  br label %if.end.3

if.else:
  %99 = load i32, i32* %i.addr, align 4
  %100 = icmp sge i32 %99, 0
  br i1 %100, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %101 = load i32, i32* %i.addr, align 4
  %102 = trunc i64 %32 to i32
  %103 = icmp slt i32 %101, %102
  br label %land.end.12

land.end.12:
  %104 = phi i1 [ false, %if.else ], [ %103, %land.rhs.12 ]
  br i1 %104, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %105 = load i32, i32* %k.addr, align 4
  %106 = trunc i64 %36 to i32
  %107 = icmp slt i32 %105, %106
  br label %land.end.11

land.end.11:
  %108 = phi i1 [ false, %land.end.12 ], [ %107, %land.rhs.11 ]
  br i1 %108, label %if.then.5, label %if.end.5

if.then.5:
  %109 = load i32, i32* %k.addr, align 4
  %110 = sext i32 %109 to i64
  %111 = load i32, i32* %i.addr, align 4
  %112 = sext i32 %111 to i64
  %113 = bitcast i8* %34 to i8**
  %114 = getelementptr inbounds i8*, i8** %113, i64 %112
  %115 = load i8*, i8** %114, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %116 = bitcast i8* %38 to i8**
  %117 = getelementptr inbounds i8*, i8** %116, i64 %110
  store i8* %115, i8** %117, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  br label %if.end.5

if.end.5:
  %118 = load i32, i32* %i.addr, align 4
  %119 = add i32 %118, 1
  store i32 %119, i32* %i.addr, align 4
  br label %if.end.3

if.end.3:
  br label %for.inc

for.inc:
  %120 = load i32, i32* %k.addr, align 4
  %121 = add nsw i32 %120, 1
  store i32 %121, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!15, !16, !17, !18, !19}
!0 = !{!"nish array"}
!1 = !{!"header", !0}
!2 = !{!"elements", !0}
!3 = !{!1}
!4 = !{!2}
!5 = !{!"nish TBAA"}
!6 = !{!"omnipotent char", !5, i64 0}
!7 = !{!"header i64", !6, i64 0}
!8 = !{!"header ptr", !6, i64 0}
!9 = !{!"array header", !7, i64 0, !7, i64 8, !8, i64 16}
!10 = !{!9, !7, i64 0}
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{!"element ptr", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
