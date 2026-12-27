%struct.nish_array = type { i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"twice: \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"square: \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"passed on twice: \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"called too: \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"generic: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"box: \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"nested: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"named as a generic: \00" }, align 8
@square$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@square$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.12 = private unnamed_addr constant { i64, [81 x i8] } { i64 80, [81 x i8] c"C called the callback `square` on a thread other than the one that registered it\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [74 x i8] } { i64 73, [74 x i8] c"C called the callback `square` after the call that registered it returned\00" }, align 8
@twice$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@twice$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.14 = private unnamed_addr constant { i64, [80 x i8] } { i64 79, [80 x i8] c"C called the callback `twice` on a thread other than the one that registered it\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [73 x i8] } { i64 72, [73 x i8] c"C called the callback `twice` after the call that registered it returned\00" }, align 8
@readBox$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@readBox$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.16 = private unnamed_addr constant { i64, [82 x i8] } { i64 81, [82 x i8] c"C called the callback `readBox` on a thread other than the one that registered it\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [75 x i8] } { i64 74, [75 x i8] c"C called the callback `readBox` after the call that registered it returned\00" }, align 8
@nested$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@nested$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.18 = private unnamed_addr constant { i64, [81 x i8] } { i64 80, [81 x i8] c"C called the callback `nested` on a thread other than the one that registered it\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [74 x i8] } { i64 73, [74 x i8] c"C called the callback `nested` after the call that registered it returned\00" }, align 8

declare i32 @cb_each(i32, i8*)
declare i32 @cb_with_box(i8*)
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #1

define linkonce_odr hidden i32 @square$.cb.entry(i32 %p0) {
entry:
  %depth = load i32, i32* @square$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  %r = tail call i32 @square$(i32 %p0)
  ret i32 %r
refuse:
  %live = load atomic i32, i32* @square$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [81 x i8] }* @.str.12 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [74 x i8] }* @.str.13 to i8*))
  unreachable
}

define linkonce_odr hidden i32 @twice$.cb.entry(i32 %p0) {
entry:
  %depth = load i32, i32* @twice$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  %r = tail call i32 @twice$(i32 %p0)
  ret i32 %r
refuse:
  %live = load atomic i32, i32* @twice$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [80 x i8] }* @.str.14 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [73 x i8] }* @.str.15 to i8*))
  unreachable
}

define linkonce_odr hidden i32 @readBox$.cb.entry(i8* %p0) {
entry:
  %depth = load i32, i32* @readBox$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  %r = tail call i32 @readBox$(i8* %p0)
  ret i32 %r
refuse:
  %live = load atomic i32, i32* @readBox$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [82 x i8] }* @.str.16 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [75 x i8] }* @.str.17 to i8*))
  unreachable
}

define linkonce_odr hidden i32 @nested$.cb.entry(i32 %p0) {
entry:
  %depth = load i32, i32* @nested$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  %r = tail call i32 @nested$(i32 %p0)
  ret i32 %r
refuse:
  %live = load atomic i32, i32* @nested$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [81 x i8] }* @.str.18 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [74 x i8] }* @.str.19 to i8*))
  unreachable
}

define hidden noundef i32 @twice$(i32 noundef %i) #0 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %i, i32 2)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define hidden noundef i32 @square$(i32 noundef %i) #0 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %i, i32 %i)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define hidden noundef i32 @readBox$(i8* noundef align 8 nocapture %box) #1 {
entry:
  %0 = icmp eq i8* %box, null
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi i32 [ -1, %cond.true ], [ 1, %cond.false ]
  ret i32 %1
}

define hidden noundef i32 @nested$(i32 noundef %i) #0 {
entry:
  %0 = call i32 @each$fn.6.square(i32 %i)
  ret i32 %0
}

define noundef i32 @run() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i8*], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i8], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @each$fn.5.twice(i32 4)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*), i8* %1)
  call void @nish_print(i8* %2)
  %3 = call i32 @each$fn.6.square(i32 4)
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.1 to i8*), i8* %4)
  call void @nish_print(i8* %5)
  %6 = call i32 @eachTwice$fn.5.twice(i32 4)
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [18 x i8] }* @.str.2 to i8*), i8* %7)
  call void @nish_print(i8* %8)
  %9 = call i32 @eachAndOne$fn.5.twice(i32 4)
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.3 to i8*), i8* %10)
  call void @nish_print(i8* %11)
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = bitcast [3 x i8*]* %arr.data to i8*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %14, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %16 = bitcast i8* %14 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %18 = getelementptr inbounds i8*, i8** %16, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*), i8** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %19 = getelementptr inbounds i8*, i8** %16, i64 2
  store i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*), i8** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %20 = call i32 @eachOf$str$fn.6.square(%struct.nish_array* %arr.hdr)
  %21 = call i8* @nish_str_from_i32(i32 %20)
  %22 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.4 to i8*), i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = bitcast [2 x i8]* %arr.data.1 to i8*
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %26, i8** %27, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %28 = bitcast i8* %26 to i8*
  %29 = getelementptr inbounds i8, i8* %28, i64 0
  %30 = zext i1 true to i8
  store i8 %30, i8* %29, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %31 = getelementptr inbounds i8, i8* %28, i64 1
  %32 = zext i1 false to i8
  store i8 %32, i8* %31, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %33 = call i32 @eachOf$bool$fn.5.twice(%struct.nish_array* %arr.hdr.1)
  %34 = call i8* @nish_str_from_i32(i32 %33)
  %35 = call i8* @nish_str_concat(i8* %23, i8* %34)
  call void @nish_print(i8* %35)
  %36 = call i32 @withBox$fn.7.readBox()
  %37 = call i8* @nish_str_from_i32(i32 %36)
  %38 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*), i8* %37)
  call void @nish_print(i8* %38)
  %39 = call i32 @each$fn.6.nested(i32 4)
  %40 = call i8* @nish_str_from_i32(i32 %39)
  %41 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.10 to i8*), i8* %40)
  call void @nish_print(i8* %41)
  %42 = call i32 @eachNamed$fn.6.square(i32 4)
  %43 = call i8* @nish_str_from_i32(i32 %42)
  %44 = call i8* @nish_str_concat(i8* bitcast ({ i64, [21 x i8] }* @.str.11 to i8*), i8* %43)
  %45 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %46 = call i32 @same$i32(i32 1)
  %47 = call i8* @nish_str_from_i32(i32 %46)
  %48 = call i8* @nish_str_concat(i8* %45, i8* %47)
  call void @nish_print(i8* %48)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef i32 @each$fn.6.square(i32 noundef %n) #0 {
entry:
  %0 = load i32, i32* @square$.cb.depth, align 4
  %1 = add i32 %0, 1
  store i32 %1, i32* @square$.cb.depth, align 4
  %2 = atomicrmw add i32* @square$.cb.live, i32 1 monotonic
  %3 = call i32 @cb_each(i32 %n, i8* @square$.cb.entry)
  %4 = load i32, i32* @square$.cb.depth, align 4
  %5 = add i32 %4, -1
  store i32 %5, i32* @square$.cb.depth, align 4
  %6 = atomicrmw add i32* @square$.cb.live, i32 -1 monotonic
  ret i32 %3
}

define internal noundef i32 @each$fn.5.twice(i32 noundef %n) #0 {
entry:
  %0 = load i32, i32* @twice$.cb.depth, align 4
  %1 = add i32 %0, 1
  store i32 %1, i32* @twice$.cb.depth, align 4
  %2 = atomicrmw add i32* @twice$.cb.live, i32 1 monotonic
  %3 = call i32 @cb_each(i32 %n, i8* @twice$.cb.entry)
  %4 = load i32, i32* @twice$.cb.depth, align 4
  %5 = add i32 %4, -1
  store i32 %5, i32* @twice$.cb.depth, align 4
  %6 = atomicrmw add i32* @twice$.cb.live, i32 -1 monotonic
  ret i32 %3
}

define internal noundef i32 @eachTwice$fn.5.twice(i32 noundef %n) #0 {
entry:
  %0 = call i32 @each$fn.5.twice(i32 %n)
  %1 = load i32, i32* @twice$.cb.depth, align 4
  %2 = add i32 %1, 1
  store i32 %2, i32* @twice$.cb.depth, align 4
  %3 = atomicrmw add i32* @twice$.cb.live, i32 1 monotonic
  %4 = call i32 @cb_each(i32 %n, i8* @twice$.cb.entry)
  %5 = load i32, i32* @twice$.cb.depth, align 4
  %6 = add i32 %5, -1
  store i32 %6, i32* @twice$.cb.depth, align 4
  %7 = atomicrmw add i32* @twice$.cb.live, i32 -1 monotonic
  %8 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %0, i32 %4)
  %9 = extractvalue { i32, i1 } %8, 0
  %10 = extractvalue { i32, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %9

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @eachAndOne$fn.5.twice(i32 noundef %n) #0 {
entry:
  %0 = call i32 @each$fn.5.twice(i32 %n)
  %1 = call i32 @twice$(i32 100)
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %0, i32 %1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %3

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @eachOf$str$fn.6.square(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %items) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = load i32, i32* @square$.cb.depth, align 4
  %4 = add i32 %3, 1
  store i32 %4, i32* @square$.cb.depth, align 4
  %5 = atomicrmw add i32* @square$.cb.live, i32 1 monotonic
  %6 = call i32 @cb_each(i32 %2, i8* @square$.cb.entry)
  %7 = load i32, i32* @square$.cb.depth, align 4
  %8 = add i32 %7, -1
  store i32 %8, i32* @square$.cb.depth, align 4
  %9 = atomicrmw add i32* @square$.cb.live, i32 -1 monotonic
  ret i32 %6
}

define internal noundef i32 @eachOf$bool$fn.5.twice(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %items) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = load i32, i32* @twice$.cb.depth, align 4
  %4 = add i32 %3, 1
  store i32 %4, i32* @twice$.cb.depth, align 4
  %5 = atomicrmw add i32* @twice$.cb.live, i32 1 monotonic
  %6 = call i32 @cb_each(i32 %2, i8* @twice$.cb.entry)
  %7 = load i32, i32* @twice$.cb.depth, align 4
  %8 = add i32 %7, -1
  store i32 %8, i32* @twice$.cb.depth, align 4
  %9 = atomicrmw add i32* @twice$.cb.live, i32 -1 monotonic
  ret i32 %6
}

define internal noundef i32 @withBox$fn.7.readBox() #0 {
entry:
  %0 = load i32, i32* @readBox$.cb.depth, align 4
  %1 = add i32 %0, 1
  store i32 %1, i32* @readBox$.cb.depth, align 4
  %2 = atomicrmw add i32* @readBox$.cb.live, i32 1 monotonic
  %3 = call i32 @cb_with_box(i8* @readBox$.cb.entry)
  %4 = load i32, i32* @readBox$.cb.depth, align 4
  %5 = add i32 %4, -1
  store i32 %5, i32* @readBox$.cb.depth, align 4
  %6 = atomicrmw add i32* @readBox$.cb.live, i32 -1 monotonic
  ret i32 %3
}

define internal noundef i32 @each$fn.6.nested(i32 noundef %n) #0 {
entry:
  %0 = load i32, i32* @nested$.cb.depth, align 4
  %1 = add i32 %0, 1
  store i32 %1, i32* @nested$.cb.depth, align 4
  %2 = atomicrmw add i32* @nested$.cb.live, i32 1 monotonic
  %3 = call i32 @cb_each(i32 %n, i8* @nested$.cb.entry)
  %4 = load i32, i32* @nested$.cb.depth, align 4
  %5 = add i32 %4, -1
  store i32 %5, i32* @nested$.cb.depth, align 4
  %6 = atomicrmw add i32* @nested$.cb.live, i32 -1 monotonic
  ret i32 %3
}

define internal noundef i32 @eachNamed$fn.6.square(i32 noundef %n) #0 {
entry:
  %0 = load i32, i32* @square$.cb.depth, align 4
  %1 = add i32 %0, 1
  store i32 %1, i32* @square$.cb.depth, align 4
  %2 = atomicrmw add i32* @square$.cb.live, i32 1 monotonic
  %3 = call i32 @cb_each(i32 %n, i8* @square$.cb.entry)
  %4 = load i32, i32* @square$.cb.depth, align 4
  %5 = add i32 %4, -1
  store i32 %5, i32* @square$.cb.depth, align 4
  %6 = atomicrmw add i32* @square$.cb.live, i32 -1 monotonic
  ret i32 %3
}

define internal noundef i32 @same$i32(i32 noundef %x) #1 {
entry:
  ret i32 %x
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!17, !18, !19, !20, !21}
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
!15 = !{!"element i1", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
