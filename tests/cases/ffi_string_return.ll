%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [75 x i8] } { i64 74, [75 x i8] c"`strerror` returned NULL for a `string` result; declare it `string | null`\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"never\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"xxab\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [87 x i8] } { i64 86, [87 x i8] c"`strchr`: argument 1 (s) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"NISH_FFI_STRING_RETURN\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"unset\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"set\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"v=\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [91 x i8] } { i64 90, [91 x i8] c"`setenv`: argument 2 (value) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"|\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"found\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i8* @strerror(i32)
declare i8* @getenv(i8*)
declare i32 @setenv(i8*, i8*, i32)
declare i8* @setlocale(i32, i8*)
declare i8* @strchr(i8*, i32)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

define private i8* @nish.ffi.str(i8* %p) {
entry:
  %nul = call i8* @strchr(i8* %p, i32 0)
  %to = ptrtoint i8* %nul to i64
  %from = ptrtoint i8* %p to i64
  %n = sub i64 %to, %from
  %room = add i64 %n, 9
  %s = call i8* @nish_alloc_struct(i64 %room)
  %len = bitcast i8* %s to i64*
  store i64 %n, i64* %len, align 8
  %d = getelementptr inbounds i8, i8* %s, i64 8
  %all = add i64 %n, 1
  %k = sub i64 %all, 8
  %mid = icmp ult i64 %k, 25
  br i1 %mid, label %inline, label %call

call:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %d, i8* %p, i64 %all, i1 false)
  ret i8* %s

inline:
  %two = icmp ult i64 %all, 17
  br i1 %two, label %words, label %vectors

words:
  %wp = bitcast i8* %p to i64*
  %w = load i64, i64* %wp, align 1
  %xp = getelementptr inbounds i8, i8* %p, i64 %k
  %xq = bitcast i8* %xp to i64*
  %x = load i64, i64* %xq, align 1
  %wd = bitcast i8* %d to i64*
  store i64 %w, i64* %wd, align 1
  %xd = getelementptr inbounds i8, i8* %d, i64 %k
  %xe = bitcast i8* %xd to i64*
  store i64 %x, i64* %xe, align 1
  ret i8* %s

vectors:
  %j = sub i64 %all, 16
  %vp = bitcast i8* %p to <2 x i64>*
  %v = load <2 x i64>, <2 x i64>* %vp, align 1
  %yp = getelementptr inbounds i8, i8* %p, i64 %j
  %yq = bitcast i8* %yp to <2 x i64>*
  %y = load <2 x i64>, <2 x i64>* %yq, align 1
  %vd = bitcast i8* %d to <2 x i64>*
  store <2 x i64> %v, <2 x i64>* %vd, align 1
  %yd = getelementptr inbounds i8, i8* %d, i64 %j
  %ye = bitcast i8* %yd to <2 x i64>*
  store <2 x i64> %y, <2 x i64>* %ye, align 1
  ret i8* %s
}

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

define internal noundef nonnull align 8 i8* @digits(i32 noundef %n) #0 {
entry:
  %0 = mul nsw i32 %n, 7
  %1 = call i8* @nish_str_from_i32(i32 %0)
  ret i8* %1
}

define internal noundef i32 @noise(i32 noundef %n) #1 {
entry:
  %t.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %t.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %while.body, label %while.end

while.body:
  %2 = load i8*, i8** %t.addr, align 8
  %3 = load i32, i32* %i.addr, align 4
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  store i8* %5, i8** %t.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = add nsw i32 %6, 1
  store i32 %7, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %8 = load i8*, i8** %t.addr, align 8
  %9 = bitcast i8* %8 to i64*
  %10 = load i64, i64* %9, align 8
  %11 = trunc i64 %10 to i32
  ret i32 %11
}

define internal noundef i32 @churn() #1 {
entry:
  %t.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %t.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 64
  br i1 %1, label %while.body, label %while.end

while.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = load i32, i32* %t.addr, align 4
  %7 = call i32 @noise(i32 40)
  %8 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %6, i32 %7)
  %9 = extractvalue { i32, i1 } %8, 0
  %10 = extractvalue { i32, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %9, i32* %t.addr, align 4
  %11 = load i32, i32* %i.addr, align 4
  %12 = add nsw i32 %11, 1
  store i32 %12, i32* %i.addr, align 4
  %13 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %14 = load i8*, i8** %13, align 8
  %15 = icmp eq i8* %14, %3
  br i1 %15, label %pass.rewind, label %pass.free

pass.rewind:
  %16 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %16, align 8
  br label %pass.done

pass.free:
  %17 = ptrtoint i8* %3 to i64
  %18 = add i64 %17, %5
  call void @nish_arena_release(i64 %18)
  br label %pass.done

pass.done:
  br label %while.cond

while.end:
  %19 = load i32, i32* %t.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %19

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 i8* @describe(i32 noundef %e) #1 {
entry:
  %k.addr = alloca i32, align 4
  %s.addr = alloca i8*, align 8
  %0 = add nsw i32 %e, 3
  %1 = call i32 @noise(i32 %0)
  store i32 %1, i32* %k.addr, align 4
  %2 = call i8* @strerror(i32 %e)
  %3 = icmp eq i8* %2, null
  br i1 %3, label %ffi.null, label %ffi.copy

ffi.null:
  call void @nish_panic(i8* bitcast ({ i64, [75 x i8] }* @.str.1 to i8*))
  unreachable

ffi.copy:
  %4 = call i8* @nish.ffi.str(i8* %2)
  store i8* %4, i8** %s.addr, align 8
  %5 = load i32, i32* %k.addr, align 4
  %6 = icmp slt i32 %5, 0
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %7 = load i8*, i8** %s.addr, align 8
  br label %cond.end

cond.end:
  %8 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.2 to i8*), %cond.true ], [ %7, %cond.false ]
  ret i8* %8
}

define internal noundef align 8 i8* @after(i32 noundef %n) #1 {
entry:
  %s.addr = alloca i8*, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @digits(i32 %n)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* %2)
  store i8* %3, i8** %s.addr, align 8
  %4 = load i8*, i8** %s.addr, align 8
  %5 = getelementptr inbounds i8, i8* %4, i64 8
  %6 = bitcast i8* %4 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = call i1 @nish.ffi.nul(i8* %5, i64 %7)
  br i1 %8, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.4 to i8*))
  unreachable

ffi.ok:
  %9 = getelementptr inbounds i8, i8* %4, i64 8
  %10 = call i8* @strchr(i8* %9, i32 98)
  %11 = icmp eq i8* %10, null
  br i1 %11, label %ffi.none, label %ffi.copy

ffi.copy:
  %12 = call i8* @nish.ffi.str(i8* %10)
  br label %ffi.join

ffi.none:
  br label %ffi.join

ffi.join:
  %13 = phi i8* [ %12, %ffi.copy ], [ null, %ffi.none ]
  ret i8* %13
}

define noundef i32 @nish_main() #1 {
entry:
  %name.addr = alloca i8*, align 8
  %back.addr = alloca i8*, align 8
  %locale.addr = alloca i8*, align 8
  %kept.addr = alloca i8*, align 8
  %both.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8*], align 8
  %tail.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @strerror(i32 2)
  %1 = icmp eq i8* %0, null
  br i1 %1, label %ffi.null, label %ffi.copy

ffi.null:
  call void @nish_panic(i8* bitcast ({ i64, [75 x i8] }* @.str.1 to i8*))
  unreachable

ffi.copy:
  %2 = call i8* @nish.ffi.str(i8* %0)
  call void @nish_print(i8* %2)
  store i8* bitcast ({ i64, [23 x i8] }* @.str.5 to i8*), i8** %name.addr, align 8
  %3 = load i8*, i8** %name.addr, align 8
  %4 = getelementptr inbounds i8, i8* %3, i64 8
  %5 = call i8* @getenv(i8* %4)
  %6 = icmp eq i8* %5, null
  br i1 %6, label %ffi.none, label %ffi.copy.1

ffi.copy.1:
  %7 = call i8* @nish.ffi.str(i8* %5)
  br label %ffi.join

ffi.none:
  br label %ffi.join

ffi.join:
  %8 = phi i8* [ %7, %ffi.copy.1 ], [ null, %ffi.none ]
  %9 = icmp eq i8* %8, null
  br i1 %9, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %10 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), %cond.true ], [ bitcast ({ i64, [4 x i8] }* @.str.7 to i8*), %cond.false ]
  call void @nish_print(i8* %10)
  %11 = load i8*, i8** %name.addr, align 8
  %12 = getelementptr inbounds i8, i8* %11, i64 8
  %13 = call i64 @nish_arena_mark()
  %14 = call i8* @digits(i32 3)
  %15 = call i8* @nish_arena_keep(i64 %13, i8* %14)
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*), i8* %15)
  %17 = getelementptr inbounds i8, i8* %16, i64 8
  %18 = bitcast i8* %16 to i64*
  %19 = load i64, i64* %18, align 8
  %20 = call i1 @nish.ffi.nul(i8* %17, i64 %19)
  br i1 %20, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [91 x i8] }* @.str.9 to i8*))
  unreachable

ffi.ok:
  %21 = getelementptr inbounds i8, i8* %16, i64 8
  %22 = call i32 @setenv(i8* %12, i8* %21, i32 1)
  %23 = icmp ne i32 %22, 0
  br i1 %23, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %24 = load i8*, i8** %name.addr, align 8
  %25 = getelementptr inbounds i8, i8* %24, i64 8
  %26 = call i8* @getenv(i8* %25)
  %27 = icmp eq i8* %26, null
  br i1 %27, label %ffi.none.1, label %ffi.copy.2

ffi.copy.2:
  %28 = call i8* @nish.ffi.str(i8* %26)
  br label %ffi.join.1

ffi.none.1:
  br label %ffi.join.1

ffi.join.1:
  %29 = phi i8* [ %28, %ffi.copy.2 ], [ null, %ffi.none.1 ]
  store i8* %29, i8** %back.addr, align 8
  %30 = load i8*, i8** %back.addr, align 8
  %31 = icmp eq i8* %30, null
  br i1 %31, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %32 = load i8*, i8** %back.addr, align 8
  br label %cond.end.1

cond.end.1:
  %33 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), %cond.true.1 ], [ %32, %cond.false.1 ]
  call void @nish_print(i8* %33)
  %34 = call i8* @setlocale(i32 0, i8* null)
  %35 = icmp eq i8* %34, null
  br i1 %35, label %ffi.none.2, label %ffi.copy.3

ffi.copy.3:
  %36 = call i8* @nish.ffi.str(i8* %34)
  br label %ffi.join.2

ffi.none.2:
  br label %ffi.join.2

ffi.join.2:
  %37 = phi i8* [ %36, %ffi.copy.3 ], [ null, %ffi.none.2 ]
  store i8* %37, i8** %locale.addr, align 8
  %38 = load i8*, i8** %locale.addr, align 8
  %39 = icmp eq i8* %38, null
  br i1 %39, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  %40 = load i8*, i8** %locale.addr, align 8
  br label %cond.end.2

cond.end.2:
  %41 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), %cond.true.2 ], [ %40, %cond.false.2 ]
  call void @nish_print(i8* %41)
  %42 = call i64 @nish_arena_mark()
  %43 = call i8* @describe(i32 13)
  %44 = call i8* @nish_arena_keep(i64 %42, i8* %43)
  store i8* %44, i8** %kept.addr, align 8
  %45 = call i8* @strerror(i32 1)
  %46 = icmp eq i8* %45, null
  br i1 %46, label %ffi.null.1, label %ffi.copy.4

ffi.null.1:
  call void @nish_panic(i8* bitcast ({ i64, [75 x i8] }* @.str.1 to i8*))
  unreachable

ffi.copy.4:
  %47 = call i8* @nish.ffi.str(i8* %45)
  %48 = call i8* @strerror(i32 2)
  %49 = icmp eq i8* %48, null
  br i1 %49, label %ffi.null.2, label %ffi.copy.5

ffi.null.2:
  call void @nish_panic(i8* bitcast ({ i64, [75 x i8] }* @.str.1 to i8*))
  unreachable

ffi.copy.5:
  %50 = call i8* @nish.ffi.str(i8* %48)
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %53 = bitcast [2 x i8*]* %arr.data to i8*
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %53, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %55 = bitcast i8* %53 to i8**
  %56 = getelementptr inbounds i8*, i8** %55, i64 0
  store i8* %47, i8** %56, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %57 = getelementptr inbounds i8*, i8** %55, i64 1
  store i8* %50, i8** %57, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %both.addr, align 8
  %58 = call i8* @after(i32 12345)
  store i8* %58, i8** %tail.addr, align 8
  %59 = call i32 @churn()
  %60 = icmp sgt i32 %59, 0
  %61 = select i1 %60, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  call void @nish_print(i8* %61)
  %62 = load i8*, i8** %kept.addr, align 8
  call void @nish_print(i8* %62)
  %63 = load %struct.nish_array*, %struct.nish_array** %both.addr, align 8
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 0
  %65 = load i64, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %66 = icmp ult i64 0, %65
  br i1 %66, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %65)
  unreachable

bounds.ok:
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %69 = bitcast i8* %68 to i8**
  %70 = getelementptr inbounds i8*, i8** %69, i64 0
  %71 = load i8*, i8** %70, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %72 = call i8* @nish_str_concat(i8* %71, i8* bitcast ({ i64, [2 x i8] }* @.str.13 to i8*))
  %73 = load %struct.nish_array*, %struct.nish_array** %both.addr, align 8
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 0
  %75 = load i64, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %76 = icmp ult i64 1, %75
  br i1 %76, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 1, i64 %75)
  unreachable

bounds.ok.1:
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 2
  %78 = load i8*, i8** %77, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %79 = bitcast i8* %78 to i8**
  %80 = getelementptr inbounds i8*, i8** %79, i64 1
  %81 = load i8*, i8** %80, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %82 = call i8* @nish_str_concat(i8* %72, i8* %81)
  call void @nish_print(i8* %82)
  %83 = load i8*, i8** %tail.addr, align 8
  %84 = icmp eq i8* %83, null
  br i1 %84, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %85 = load i8*, i8** %tail.addr, align 8
  br label %cond.end.3

cond.end.3:
  %86 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), %cond.true.3 ], [ %85, %cond.false.3 ]
  call void @nish_print(i8* %86)
  %87 = getelementptr inbounds i8, i8* bitcast ({ i64, [4 x i8] }* @.str.14 to i8*), i64 8
  %88 = call i8* @strchr(i8* %87, i32 122)
  %89 = icmp eq i8* %88, null
  br i1 %89, label %ffi.none.3, label %ffi.copy.6

ffi.copy.6:
  %90 = call i8* @nish.ffi.str(i8* %88)
  br label %ffi.join.3

ffi.none.3:
  br label %ffi.join.3

ffi.join.3:
  %91 = phi i8* [ %90, %ffi.copy.6 ], [ null, %ffi.none.3 ]
  %92 = icmp eq i8* %91, null
  br i1 %92, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  br label %cond.end.4

cond.end.4:
  %93 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), %cond.true.4 ], [ bitcast ({ i64, [6 x i8] }* @.str.15 to i8*), %cond.false.4 ]
  call void @nish_print(i8* %93)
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
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
