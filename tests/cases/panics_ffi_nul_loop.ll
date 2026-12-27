%struct.nish_array = type { i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [87 x i8] } { i64 86, [87 x i8] c"`strlen`: argument 1 (s) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"2\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"12345\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"1\00" }, align 8

declare i64 @strlen(i8*)
declare i32 @atoi(i8*)
declare i8* @strchr(i8*, i32)
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3
declare { i64, i1 } @llvm.sadd.with.overflow.i64(i64, i64) #3

define private i1 @nish.ffi.nul(i8* %p, i64 %n) {
entry:
  %k = sub i64 %n, 16
  %mid = icmp ult i64 %k, 17
  br i1 %mid, label %vec, label %rest

vec:
  %ap = bitcast i8* %p to <16 x i8>*
  %a = load <16 x i8>, <16 x i8>* %ap, align 1
  %zp = getelementptr inbounds i8, i8* %p, i64 %k
  %zq = bitcast i8* %zp to <16 x i8>*
  %z = load <16 x i8>, <16 x i8>* %zq, align 1
  %am = icmp eq <16 x i8> %a, zeroinitializer
  %zm = icmp eq <16 x i8> %z, zeroinitializer
  %m = or <16 x i1> %am, %zm
  %x = sext <16 x i1> %m to <16 x i8>
  %q = bitcast <16 x i8> %x to i128
  %hit = icmp ne i128 %q, 0
  ret i1 %hit

rest:
  %tiny = icmp ult i64 %n, 16
  br i1 %tiny, label %small, label %libc

libc:
  %nul = call i8* @strchr(i8* %p, i32 0)
  %end = getelementptr inbounds i8, i8* %p, i64 %n
  %early = icmp ne i8* %nul, %end
  ret i1 %early

small:
  %e = icmp ult i64 %n, 8
  br i1 %e, label %byte, label %two

two:
  %last = sub i64 %n, 8
  %aq = bitcast i8* %p to i64*
  %wa = load i64, i64* %aq, align 1
  %aless = sub i64 %wa, 72340172838076673
  %aflip = xor i64 %wa, -1
  %aboth = and i64 %aless, %aflip
  %wzp = getelementptr inbounds i8, i8* %p, i64 %last
  %wzq = bitcast i8* %wzp to i64*
  %wz = load i64, i64* %wzq, align 1
  %zless = sub i64 %wz, 72340172838076673
  %zflip = xor i64 %wz, -1
  %zboth = and i64 %zless, %zflip
  %o = or i64 %aboth, %zboth
  %az = and i64 %o, -9187201950435737472
  %twohit = icmp ne i64 %az, 0
  ret i1 %twohit

byte:
  %j = phi i64 [ 0, %small ], [ %jnext, %bytenext ]
  %bmore = icmp ult i64 %j, %n
  br i1 %bmore, label %byteload, label %clean

byteload:
  %byp = getelementptr inbounds i8, i8* %p, i64 %j
  %byv = load i8, i8* %byp, align 1
  %jnext = add i64 %j, 1
  %bzero = icmp eq i8 %byv, 0
  br i1 %bzero, label %found, label %bytenext

bytenext:
  br label %byte

found:
  ret i1 true

clean:
  ret i1 false
}

define internal noundef i64 @kept(i8* noundef nonnull noalias readonly align 8 %s, i32 noundef %n) #0 {
entry:
  %sum.addr = alloca i64, align 8
  %ffi.checked = alloca i1, align 1
  %i.addr = alloca i32, align 4
  store i64 0, i64* %sum.addr, align 8
  store i1 false, i1* %ffi.checked, align 1
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i64, i64* %sum.addr, align 8
  %3 = load i1, i1* %ffi.checked, align 1
  br i1 %3, label %ffi.ok, label %ffi.test

ffi.test:
  %4 = getelementptr inbounds i8, i8* %s, i64 8
  %5 = bitcast i8* %s to i64*
  %6 = load i64, i64* %5, align 8
  %7 = call i1 @nish.ffi.nul(i8* %4, i64 %6)
  br i1 %7, label %ffi.nul, label %ffi.passed

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.0 to i8*))
  unreachable

ffi.passed:
  store i1 true, i1* %ffi.checked, align 1
  br label %ffi.ok

ffi.ok:
  %8 = getelementptr inbounds i8, i8* %s, i64 8
  %9 = call i64 @strlen(i8* %8)
  %10 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %2, i64 %9)
  %11 = extractvalue { i64, i1 } %10, 0
  %12 = extractvalue { i64, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i64 %11, i64* %sum.addr, align 8
  br label %for.inc

for.inc:
  %13 = load i32, i32* %i.addr, align 4
  %14 = add nsw i32 %13, 1
  store i32 %14, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %15 = load i64, i64* %sum.addr, align 8
  ret i64 %15

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i64 @moved(i8* noundef nonnull noalias readonly align 8 %a, i8* noundef nonnull noalias readonly align 8 %b) #0 {
entry:
  %t.addr = alloca i8*, align 8
  %sum.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  store i8* %a, i8** %t.addr, align 8
  store i64 0, i64* %sum.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 2
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i64, i64* %sum.addr, align 8
  %3 = load i8*, i8** %t.addr, align 8
  %4 = getelementptr inbounds i8, i8* %3, i64 8
  %5 = bitcast i8* %3 to i64*
  %6 = load i64, i64* %5, align 8
  %7 = call i1 @nish.ffi.nul(i8* %4, i64 %6)
  br i1 %7, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.0 to i8*))
  unreachable

ffi.ok:
  %8 = getelementptr inbounds i8, i8* %3, i64 8
  %9 = call i64 @strlen(i8* %8)
  %10 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %2, i64 %9)
  %11 = extractvalue { i64, i1 } %10, 0
  %12 = extractvalue { i64, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i64 %11, i64* %sum.addr, align 8
  store i8* %b, i8** %t.addr, align 8
  br label %for.inc

for.inc:
  %13 = load i32, i32* %i.addr, align 4
  %14 = add nsw i32 %13, 1
  store i32 %14, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %15 = load i64, i64* %sum.addr, align 8
  ret i64 %15

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i64 @lines(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %all) #0 {
entry:
  %sum.addr = alloca i64, align 8
  %line.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  store i64 0, i64* %sum.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %0 = load i64, i64* %forof.idx, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %all, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %forof.body, label %forof.end

forof.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %all, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 %0
  %8 = load i8*, i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i8* %8, i8** %line.addr, align 8
  %9 = load i64, i64* %sum.addr, align 8
  %10 = load i8*, i8** %line.addr, align 8
  %11 = getelementptr inbounds i8, i8* %10, i64 8
  %12 = bitcast i8* %10 to i64*
  %13 = load i64, i64* %12, align 8
  %14 = call i1 @nish.ffi.nul(i8* %11, i64 %13)
  br i1 %14, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.0 to i8*))
  unreachable

ffi.ok:
  %15 = getelementptr inbounds i8, i8* %10, i64 8
  %16 = call i64 @strlen(i8* %15)
  %17 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %9, i64 %16)
  %18 = extractvalue { i64, i1 } %17, 0
  %19 = extractvalue { i64, i1 } %17, 1
  br i1 %19, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i64 %18, i64* %sum.addr, align 8
  br label %forof.inc

forof.inc:
  %20 = load i64, i64* %forof.idx, align 8
  %21 = add i64 %20, 1
  store i64 %21, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %22 = load i64, i64* %sum.addr, align 8
  ret i64 %22

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i64 @nested(i8* noundef nonnull noalias readonly align 8 %s, i8* noundef nonnull noalias readonly align 8 %b) #0 {
entry:
  %u.addr = alloca i8*, align 8
  %sum.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  %ffi.checked = alloca i1, align 1
  %j.addr = alloca i32, align 4
  %ffi.checked.1 = alloca i1, align 1
  store i8* %s, i8** %u.addr, align 8
  store i64 0, i64* %sum.addr, align 8
  store i32 0, i32* %i.addr, align 4
  store i1 false, i1* %ffi.checked, align 1
  br label %while.cond

while.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 2
  br i1 %1, label %while.body, label %while.end

while.body:
  store i32 0, i32* %j.addr, align 4
  store i1 false, i1* %ffi.checked.1, align 1
  br label %do.body

do.body:
  %2 = load i64, i64* %sum.addr, align 8
  %3 = load i1, i1* %ffi.checked, align 1
  br i1 %3, label %ffi.ok, label %ffi.test

ffi.test:
  %4 = getelementptr inbounds i8, i8* %s, i64 8
  %5 = bitcast i8* %s to i64*
  %6 = load i64, i64* %5, align 8
  %7 = call i1 @nish.ffi.nul(i8* %4, i64 %6)
  br i1 %7, label %ffi.nul, label %ffi.passed

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.0 to i8*))
  unreachable

ffi.passed:
  store i1 true, i1* %ffi.checked, align 1
  br label %ffi.ok

ffi.ok:
  %8 = getelementptr inbounds i8, i8* %s, i64 8
  %9 = call i64 @strlen(i8* %8)
  %10 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %2, i64 %9)
  %11 = extractvalue { i64, i1 } %10, 0
  %12 = extractvalue { i64, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  %13 = load i8*, i8** %u.addr, align 8
  %14 = load i1, i1* %ffi.checked.1, align 1
  br i1 %14, label %ffi.ok.1, label %ffi.test.1

ffi.test.1:
  %15 = getelementptr inbounds i8, i8* %13, i64 8
  %16 = bitcast i8* %13 to i64*
  %17 = load i64, i64* %16, align 8
  %18 = call i1 @nish.ffi.nul(i8* %15, i64 %17)
  br i1 %18, label %ffi.nul.1, label %ffi.passed.1

ffi.nul.1:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.0 to i8*))
  unreachable

ffi.passed.1:
  store i1 true, i1* %ffi.checked.1, align 1
  br label %ffi.ok.1

ffi.ok.1:
  %19 = getelementptr inbounds i8, i8* %13, i64 8
  %20 = call i64 @strlen(i8* %19)
  %21 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %11, i64 %20)
  %22 = extractvalue { i64, i1 } %21, 0
  %23 = extractvalue { i64, i1 } %21, 1
  br i1 %23, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i64 %22, i64* %sum.addr, align 8
  %24 = load i32, i32* %j.addr, align 4
  %25 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %24, i32 1)
  %26 = extractvalue { i32, i1 } %25, 0
  %27 = extractvalue { i32, i1 } %25, 1
  br i1 %27, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %26, i32* %j.addr, align 4
  br label %do.cond

do.cond:
  %28 = load i32, i32* %j.addr, align 4
  %29 = icmp slt i32 %28, 2
  br i1 %29, label %do.body, label %do.end

do.end:
  store i8* %b, i8** %u.addr, align 8
  %30 = load i32, i32* %i.addr, align 4
  %31 = add nsw i32 %30, 1
  store i32 %31, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %32 = load i64, i64* %sum.addr, align 8
  ret i64 %32

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i64 @twice(i8* noundef nonnull noalias readonly align 8 %s) #0 {
entry:
  %0 = getelementptr inbounds i8, i8* %s, i64 8
  %1 = bitcast i8* %s to i64*
  %2 = load i64, i64* %1, align 8
  %3 = call i1 @nish.ffi.nul(i8* %0, i64 %2)
  br i1 %3, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.0 to i8*))
  unreachable

ffi.ok:
  %4 = getelementptr inbounds i8, i8* %s, i64 8
  %5 = call i64 @strlen(i8* %4)
  %6 = getelementptr inbounds i8, i8* %s, i64 8
  %7 = call i32 @atoi(i8* %6)
  %8 = sext i32 %7 to i64
  %9 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %5, i64 %8)
  %10 = extractvalue { i64, i1 } %9, 0
  %11 = extractvalue { i64, i1 } %9, 1
  br i1 %11, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i64 %10

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 i8* @withNul(i8* noundef nonnull noalias readonly align 8 nocapture %head) #0 {
entry:
  %chr = alloca i8, align 1
  %0 = trunc i64 0 to i8
  store i8 %0, i8* %chr, align 1
  %1 = call i8* @nish_str_new(i8* %chr, i64 1)
  %2 = call i8* @nish_str_concat(i8* %head, i8* %1)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  ret i8* %3
}

define internal noundef nonnull align 8 i8* @good() #0 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @withNul(i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*))
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = bitcast i8* %2 to i64*
  %4 = load i64, i64* %3, align 8
  %5 = icmp ule i64 0, 5
  %6 = icmp ule i64 5, %4
  %7 = and i1 %5, %6
  br i1 %7, label %slice.ok, label %slice.fail

slice.fail:
  call void @nish_panic_slice(i64 0, i64 5, i64 %4)
  unreachable

slice.ok:
  %8 = sub i64 5, 0
  %9 = getelementptr inbounds i8, i8* %2, i64 8
  %10 = getelementptr inbounds i8, i8* %9, i64 0
  %11 = call i8* @nish_str_new(i8* %10, i64 %8)
  ret i8* %11
}

define noundef i64 @clean() #0 {
entry:
  %s.addr = alloca i8*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8*], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @good()
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  store i8* %2, i8** %s.addr, align 8
  %3 = load i8*, i8** %s.addr, align 8
  %4 = call i64 @kept(i8* %3, i32 3)
  %5 = load i8*, i8** %s.addr, align 8
  %6 = load i8*, i8** %s.addr, align 8
  %7 = call i64 @moved(i8* %5, i8* %6)
  %8 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %4, i64 %7)
  %9 = extractvalue { i64, i1 } %8, 0
  %10 = extractvalue { i64, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  %11 = load i8*, i8** %s.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %14 = bitcast [2 x i8*]* %arr.data to i8*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %14, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast i8* %14 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 0
  store i8* %11, i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %18 = getelementptr inbounds i8*, i8** %16, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*), i8** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %19 = call i64 @lines(%struct.nish_array* %arr.hdr)
  %20 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %9, i64 %19)
  %21 = extractvalue { i64, i1 } %20, 0
  %22 = extractvalue { i64, i1 } %20, 1
  br i1 %22, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %23 = load i8*, i8** %s.addr, align 8
  %24 = load i8*, i8** %s.addr, align 8
  %25 = call i64 @nested(i8* %23, i8* %24)
  %26 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %21, i64 %25)
  %27 = extractvalue { i64, i1 } %26, 0
  %28 = extractvalue { i64, i1 } %26, 1
  br i1 %28, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %29 = load i8*, i8** %s.addr, align 8
  %30 = call i64 @twice(i8* %29)
  %31 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %27, i64 %30)
  %32 = extractvalue { i64, i1 } %31, 0
  %33 = extractvalue { i64, i1 } %31, 1
  br i1 %33, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  call void @nish_arena_release(i64 %arena.mark)
  ret i64 %32

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i64 @noPass() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @withNul(i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i64 @kept(i8* %2, i32 0)
  call void @nish_arena_release(i64 %arena.mark)
  ret i64 %3
}

define noundef i64 @keptNul() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @withNul(i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i64 @kept(i8* %2, i32 2)
  call void @nish_arena_release(i64 %arena.mark)
  ret i64 %3
}

define noundef i64 @movedNul() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @good()
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @withNul(i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  %6 = call i64 @moved(i8* %2, i8* %5)
  call void @nish_arena_release(i64 %arena.mark)
  ret i64 %6
}

define noundef i64 @linesNul() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8*], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @good()
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @withNul(i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %8 = bitcast [2 x i8*]* %arr.data to i8*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = bitcast i8* %8 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 0
  store i8* %2, i8** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %12 = getelementptr inbounds i8*, i8** %10, i64 1
  store i8* %5, i8** %12, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %13 = call i64 @lines(%struct.nish_array* %arr.hdr)
  call void @nish_arena_release(i64 %arena.mark)
  ret i64 %13
}

define noundef i64 @nestedNul() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @good()
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @withNul(i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  %6 = call i64 @nested(i8* %2, i8* %5)
  call void @nish_arena_release(i64 %arena.mark)
  ret i64 %6
}

define noundef i64 @twiceNul() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @withNul(i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i64 @twice(i8* %2)
  call void @nish_arena_release(i64 %arena.mark)
  ret i64 %3
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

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
!11 = !{!9, !8, i64 16}
!12 = !{!"element ptr", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
