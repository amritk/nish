%struct.Builder = type { i64, i32, i32, i64 }
%struct.FileWriter = type { i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }
%struct.nish_builders = type { i8*, i32 }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"line \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" of \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"turn \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"h\C3\A9llo \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"pass \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"in arena\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"z\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8
@nish_builders = external global %struct.nish_builders, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_builder_open(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builder_append(i8* noundef nonnull align 8 nocapture, i8* noundef readonly nocapture, i64 noundef) #0
declare void @nish_builder_append_i64(i8* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_builder_append_f64(i8* noundef nonnull align 8 nocapture, double noundef) #0
declare void @nish_builder_append_builder(i8* noundef nonnull align 8 nocapture, i8* noundef nonnull align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_builder_to_string(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builders_release(i32 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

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

define internal noundef i32 @file(i32 noundef %n) #0 {
entry:
  %b.addr = alloca %struct.Builder*, align 8
  %i.addr = alloca i32, align 4
  %s.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %1 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %1, %struct.Builder** %b.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, %n
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %7 = load i64, i64* %6, align 8
  %8 = load i32, i32* %i.addr, align 4
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i8* %9)
  store i8* %10, i8** %s.addr, align 8
  %11 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %12 = load i8*, i8** %s.addr, align 8
  call void @nish.Builder.append(%struct.Builder* %11, i8* %12)
  %13 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %14 = load i32, i32* %i.addr, align 4
  %15 = load i32, i32* %i.addr, align 4
  %16 = srem i32 %15, 2
  %17 = icmp eq i32 %16, 0
  %18 = load i32, i32* %i.addr, align 4
  %19 = sitofp i32 %18 to double
  %20 = fdiv double %19, 0x4000000000000000
  %21 = load i8*, i8** %s.addr, align 8
  %22 = bitcast %struct.Builder* %13 to i8*
  %23 = bitcast i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*) to i64*
  %24 = load i64, i64* %23, align 8
  %25 = getelementptr inbounds i8, i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*), i64 8
  call void @nish_builder_append(i8* %22, i8* %25, i64 %24)
  %26 = sext i32 %14 to i64
  call void @nish_builder_append_i64(i8* %22, i64 %26)
  %27 = bitcast i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*) to i64*
  %28 = load i64, i64* %27, align 8
  %29 = getelementptr inbounds i8, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i64 8
  call void @nish_builder_append(i8* %22, i8* %29, i64 %28)
  %30 = sext i32 %n to i64
  call void @nish_builder_append_i64(i8* %22, i64 %30)
  %31 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*) to i64*
  %32 = load i64, i64* %31, align 8
  %33 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*), i64 8
  call void @nish_builder_append(i8* %22, i8* %33, i64 %32)
  %34 = select i1 %17, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  %35 = bitcast i8* %34 to i64*
  %36 = load i64, i64* %35, align 8
  %37 = getelementptr inbounds i8, i8* %34, i64 8
  call void @nish_builder_append(i8* %22, i8* %37, i64 %36)
  %38 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*) to i64*
  %39 = load i64, i64* %38, align 8
  %40 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*), i64 8
  call void @nish_builder_append(i8* %22, i8* %40, i64 %39)
  call void @nish_builder_append_f64(i8* %22, double %20)
  %41 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*) to i64*
  %42 = load i64, i64* %41, align 8
  %43 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*), i64 8
  call void @nish_builder_append(i8* %22, i8* %43, i64 %42)
  %44 = bitcast i8* %21 to i64*
  %45 = load i64, i64* %44, align 8
  %46 = getelementptr inbounds i8, i8* %21, i64 8
  call void @nish_builder_append(i8* %22, i8* %46, i64 %45)
  %47 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*) to i64*
  %48 = load i64, i64* %47, align 8
  %49 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i64 8
  call void @nish_builder_append(i8* %22, i8* %49, i64 %48)
  %50 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %51 = load i8*, i8** %50, align 8
  %52 = icmp eq i8* %51, %5
  br i1 %52, label %pass.rewind, label %pass.free

pass.rewind:
  %53 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %7, i64* %53, align 8
  br label %pass.done

pass.free:
  %54 = ptrtoint i8* %5 to i64
  %55 = add i64 %54, %7
  call void @nish_arena_release(i64 %55)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %56 = load i32, i32* %i.addr, align 4
  %57 = add nsw i32 %56, 1
  store i32 %57, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %58 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %59 = getelementptr inbounds %struct.Builder, %struct.Builder* %58, i32 0, i32 1
  %60 = load i32, i32* %59, align 4, !tbaa !5
  %61 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %62 = icmp ugt i32 %61, %0
  br i1 %62, label %builders.free, label %builders.freed

builders.free:
  call void @nish_builders_release(i32 %0)
  br label %builders.freed

builders.freed:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %60
}

define internal noundef i32 @turns(i32 noundef %n) #0 {
entry:
  %bytes.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %a.addr = alloca i64, align 8
  %t.addr = alloca %struct.Builder*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  store i32 0, i32* %bytes.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp slt i32 %1, %n
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %4 = load i8*, i8** %3, align 8
  %5 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %6 = load i64, i64* %5, align 8
  %7 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %8 = call i64 @nish_arena_mark()
  store i64 %8, i64* %a.addr, align 8
  %9 = load i64, i64* %a.addr, align 8
  %10 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %11 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %11, %struct.Builder** %t.addr, align 8
  %12 = load %struct.Builder*, %struct.Builder** %t.addr, align 8
  %13 = load i32, i32* %i.addr, align 4
  %14 = bitcast %struct.Builder* %12 to i8*
  %15 = bitcast i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*) to i64*
  %16 = load i64, i64* %15, align 8
  %17 = getelementptr inbounds i8, i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*), i64 8
  call void @nish_builder_append(i8* %14, i8* %17, i64 %16)
  %18 = sext i32 %13 to i64
  call void @nish_builder_append_i64(i8* %14, i64 %18)
  %19 = load i32, i32* %i.addr, align 4
  %20 = icmp eq i32 %19, 1
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %22 = icmp ugt i32 %21, %10
  br i1 %22, label %builders.free, label %builders.freed

builders.free:
  call void @nish_builders_release(i32 %10)
  br label %builders.freed

builders.freed:
  call void @nish_arena_release(i64 %9)
  %23 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %24 = icmp ugt i32 %23, %7
  br i1 %24, label %builders.free.1, label %builders.freed.1

builders.free.1:
  call void @nish_builders_release(i32 %7)
  br label %builders.freed.1

builders.freed.1:
  %25 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %26 = load i8*, i8** %25, align 8
  %27 = icmp eq i8* %26, %4
  br i1 %27, label %pass.rewind, label %pass.free

pass.rewind:
  %28 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %6, i64* %28, align 8
  br label %pass.done

pass.free:
  %29 = ptrtoint i8* %4 to i64
  %30 = add i64 %29, %6
  call void @nish_arena_release(i64 %30)
  br label %pass.done

pass.done:
  br label %for.inc

if.end:
  %31 = load i32, i32* %i.addr, align 4
  %32 = icmp eq i32 %31, 3
  br i1 %32, label %if.then.1, label %if.end.1

if.then.1:
  %33 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %34 = icmp ugt i32 %33, %10
  br i1 %34, label %builders.free.2, label %builders.freed.2

builders.free.2:
  call void @nish_builders_release(i32 %10)
  br label %builders.freed.2

builders.freed.2:
  call void @nish_arena_release(i64 %9)
  %35 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %36 = icmp ugt i32 %35, %7
  br i1 %36, label %builders.free.3, label %builders.freed.3

builders.free.3:
  call void @nish_builders_release(i32 %7)
  br label %builders.freed.3

builders.freed.3:
  %37 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %38 = load i8*, i8** %37, align 8
  %39 = icmp eq i8* %38, %4
  br i1 %39, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %40 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %6, i64* %40, align 8
  br label %pass.done.1

pass.free.1:
  %41 = ptrtoint i8* %4 to i64
  %42 = add i64 %41, %6
  call void @nish_arena_release(i64 %42)
  br label %pass.done.1

pass.done.1:
  br label %for.end

if.end.1:
  %43 = load i32, i32* %bytes.addr, align 4
  %44 = load %struct.Builder*, %struct.Builder** %t.addr, align 8
  %45 = getelementptr inbounds %struct.Builder, %struct.Builder* %44, i32 0, i32 1
  %46 = load i32, i32* %45, align 4, !tbaa !5
  %47 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %43, i32 %46)
  %48 = extractvalue { i32, i1 } %47, 0
  %49 = extractvalue { i32, i1 } %47, 1
  br i1 %49, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %48, i32* %bytes.addr, align 4
  %50 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %51 = icmp ugt i32 %50, %10
  br i1 %51, label %builders.free.4, label %builders.freed.4

builders.free.4:
  call void @nish_builders_release(i32 %10)
  br label %builders.freed.4

builders.freed.4:
  call void @nish_arena_release(i64 %9)
  %52 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %53 = icmp ugt i32 %52, %7
  br i1 %53, label %builders.free.5, label %builders.freed.5

builders.free.5:
  call void @nish_builders_release(i32 %7)
  br label %builders.freed.5

builders.freed.5:
  %54 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %55 = load i8*, i8** %54, align 8
  %56 = icmp eq i8* %55, %4
  br i1 %56, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %57 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %6, i64* %57, align 8
  br label %pass.done.2

pass.free.2:
  %58 = ptrtoint i8* %4 to i64
  %59 = add i64 %58, %6
  call void @nish_arena_release(i64 %59)
  br label %pass.done.2

pass.done.2:
  br label %for.inc

for.inc:
  %60 = load i32, i32* %i.addr, align 4
  %61 = add nsw i32 %60, 1
  store i32 %61, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %62 = load i32, i32* %bytes.addr, align 4
  %63 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %64 = icmp ugt i32 %63, %0
  br i1 %64, label %builders.free.6, label %builders.freed.6

builders.free.6:
  call void @nish_builders_release(i32 %0)
  br label %builders.freed.6

builders.freed.6:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %62

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %older.addr = alloca %struct.Builder*, align 8
  %total.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %inner.addr = alloca %struct.Builder*, align 8
  %a.addr = alloca i64, align 8
  %t.addr = alloca %struct.Builder*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %1 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %1, %struct.Builder** %older.addr, align 8
  %2 = load %struct.Builder*, %struct.Builder** %older.addr, align 8
  call void @nish.Builder.append(%struct.Builder* %2, i8* bitcast ({ i64, [8 x i8] }* @.str.9 to i8*))
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 3
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %6 = load i8*, i8** %5, align 8
  %7 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %8 = load i64, i64* %7, align 8
  %9 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %10 = load i32, i32* %total.addr, align 4
  %11 = load i32, i32* %i.addr, align 4
  %12 = add nsw i32 %11, 1
  %13 = call i32 @file(i32 %12)
  %14 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %10, i32 %13)
  %15 = extractvalue { i32, i1 } %14, 0
  %16 = extractvalue { i32, i1 } %14, 1
  br i1 %16, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %15, i32* %total.addr, align 4
  %17 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %17, %struct.Builder** %inner.addr, align 8
  %18 = load %struct.Builder*, %struct.Builder** %inner.addr, align 8
  %19 = load i32, i32* %i.addr, align 4
  %20 = bitcast %struct.Builder* %18 to i8*
  %21 = bitcast i8* bitcast ({ i64, [6 x i8] }* @.str.10 to i8*) to i64*
  %22 = load i64, i64* %21, align 8
  %23 = getelementptr inbounds i8, i8* bitcast ({ i64, [6 x i8] }* @.str.10 to i8*), i64 8
  call void @nish_builder_append(i8* %20, i8* %23, i64 %22)
  %24 = sext i32 %19 to i64
  call void @nish_builder_append_i64(i8* %20, i64 %24)
  %25 = load %struct.Builder*, %struct.Builder** %older.addr, align 8
  %26 = load %struct.Builder*, %struct.Builder** %inner.addr, align 8
  call void @nish.Builder.appendBuilder(%struct.Builder* %25, %struct.Builder* %26)
  %27 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %28 = icmp ugt i32 %27, %9
  br i1 %28, label %builders.free, label %builders.freed

builders.free:
  call void @nish_builders_release(i32 %9)
  br label %builders.freed

builders.freed:
  %29 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %30 = load i8*, i8** %29, align 8
  %31 = icmp eq i8* %30, %6
  br i1 %31, label %pass.rewind, label %pass.free

pass.rewind:
  %32 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %8, i64* %32, align 8
  br label %pass.done

pass.free:
  %33 = ptrtoint i8* %6 to i64
  %34 = add i64 %33, %8
  call void @nish_arena_release(i64 %34)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %35 = load i32, i32* %i.addr, align 4
  %36 = add nsw i32 %35, 1
  store i32 %36, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %37 = call i64 @nish_arena_mark()
  store i64 %37, i64* %a.addr, align 8
  %38 = load i64, i64* %a.addr, align 8
  %39 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %40 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %40, %struct.Builder** %t.addr, align 8
  %41 = load %struct.Builder*, %struct.Builder** %t.addr, align 8
  call void @nish.Builder.append(%struct.Builder* %41, i8* bitcast ({ i64, [9 x i8] }* @.str.11 to i8*))
  %42 = load i32, i32* %total.addr, align 4
  %43 = load %struct.Builder*, %struct.Builder** %t.addr, align 8
  %44 = getelementptr inbounds %struct.Builder, %struct.Builder* %43, i32 0, i32 1
  %45 = load i32, i32* %44, align 4, !tbaa !5
  %46 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %42, i32 %45)
  %47 = extractvalue { i32, i1 } %46, 0
  %48 = extractvalue { i32, i1 } %46, 1
  br i1 %48, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %47, i32* %total.addr, align 4
  %49 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %50 = icmp ugt i32 %49, %39
  br i1 %50, label %builders.free.1, label %builders.freed.1

builders.free.1:
  call void @nish_builders_release(i32 %39)
  br label %builders.freed.1

builders.freed.1:
  call void @nish_arena_release(i64 %38)
  %51 = load %struct.Builder*, %struct.Builder** %older.addr, align 8
  %52 = call i64 @nish_arena_mark()
  %53 = call i8* @nish.Builder.toString(%struct.Builder* %51)
  %54 = call i8* @nish_arena_keep(i64 %52, i8* %53)
  call void @nish_print(i8* %54)
  %55 = load %struct.Builder*, %struct.Builder** %older.addr, align 8
  %56 = getelementptr inbounds %struct.Builder, %struct.Builder* %55, i32 0, i32 1
  %57 = load i32, i32* %56, align 4, !tbaa !5
  %58 = call i8* @nish_str_from_i32(i32 %57)
  %59 = call i8* @nish_str_concat(i8* %58, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  %60 = load i32, i32* %total.addr, align 4
  %61 = call i8* @nish_str_from_i32(i32 %60)
  %62 = call i8* @nish_str_concat(i8* %59, i8* %61)
  call void @nish_print(i8* %62)
  %63 = call i32 @turns(i32 9)
  %64 = call i8* @nish_str_from_i32(i32 %63)
  call void @nish_print(i8* %64)
  %65 = load %struct.Builder*, %struct.Builder** %older.addr, align 8
  call void @nish.Builder.clear(%struct.Builder* %65)
  %66 = load %struct.Builder*, %struct.Builder** %older.addr, align 8
  call void @nish.Builder.append(%struct.Builder* %66, i8* bitcast ({ i64, [2 x i8] }* @.str.13 to i8*))
  %67 = load %struct.Builder*, %struct.Builder** %older.addr, align 8
  %68 = call i64 @nish_arena_mark()
  %69 = call i8* @nish.Builder.toString(%struct.Builder* %67)
  %70 = call i8* @nish_arena_keep(i64 %68, i8* %69)
  call void @nish_print(i8* %70)
  %71 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %72 = icmp ugt i32 %71, %0
  br i1 %72, label %builders.free.2, label %builders.freed.2

builders.free.2:
  call void @nish_builders_release(i32 %0)
  br label %builders.freed.2

builders.freed.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.Builder.append(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  call void @nish.appendTo(%struct.Builder* %this, i8* %text)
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

define internal void @nish.appendTo(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = bitcast i8* %text to i64*
  %2 = load i64, i64* %1, align 8
  %3 = getelementptr inbounds i8, i8* %text, i64 8
  call void @nish_builder_append(i8* %0, i8* %3, i64 %2)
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
  store i64 0, i64* %2, align 8, !tbaa !6
  %3 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !5
  %4 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 2
  store i32 0, i32* %4, align 4, !tbaa !7
  %5 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 3
  store i64 0, i64* %5, align 8, !tbaa !8
  store %struct.Builder* %1, %struct.Builder** %b.addr, align 8
  %6 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish.openIn(%struct.Builder* %6)
  %7 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  ret %struct.Builder* %7
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!9, !10, !11, !12, !13}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i64", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"Builder", !2, i64 0, !3, i64 8, !3, i64 12, !2, i64 16}
!5 = !{!4, !3, i64 8}
!6 = !{!4, !2, i64 0}
!7 = !{!4, !3, i64 12}
!8 = !{!4, !2, i64 16}
!9 = !{i32 8, !"cf-protection-branch", i32 1}
!10 = !{i32 8, !"cf-protection-return", i32 1}
!11 = !{i32 8, !"branch-target-enforcement", i32 1}
!12 = !{i32 8, !"sign-return-address", i32 1}
!13 = !{i32 4, !"probe-stack", !"inline-asm"}
