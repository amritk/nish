%struct.File = type { i8*, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }

@.str.0 = private unnamed_addr constant { i64, [97 x i8] } { i64 96, [97 x i8] c"`counted_fopen`: argument 1 (path) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"r\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"data\00" }, align 8

declare i8* @counted_fopen(i8*, i8*)
declare i32 @counted_fclose(i8*)
declare i32 @fgetc(i8*)
declare i8* @strchr(i8*, i32)
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #3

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

define internal void @File.constructor(%struct.File* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i8* noundef nonnull noalias readonly align 8 %path) #0 {
entry:
  %0 = getelementptr inbounds %struct.File, %struct.File* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !5
  %1 = getelementptr inbounds i8, i8* %path, i64 8
  %2 = bitcast i8* %path to i64*
  %3 = load i64, i64* %2, align 8
  %4 = call i1 @nish.ffi.nul(i8* %1, i64 %3)
  br i1 %4, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [97 x i8] }* @.str.0 to i8*))
  unreachable

ffi.ok:
  %5 = getelementptr inbounds i8, i8* %path, i64 8
  %6 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  %7 = call i8* @counted_fopen(i8* %5, i8* %6)
  %8 = getelementptr inbounds %struct.File, %struct.File* %this, i32 0, i32 0
  store i8* %7, i8** %8, align 8, !tbaa !6
  ret void
}

define internal noundef i32 @File.read(%struct.File* noundef nonnull readonly align 8 dereferenceable(16) nocapture %this) #0 {
entry:
  %p.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.File, %struct.File* %this, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !6
  store i8* %1, i8** %p.addr, align 8
  %2 = load i8*, i8** %p.addr, align 8
  %3 = icmp eq i8* %2, null
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %4 = load i8*, i8** %p.addr, align 8
  %5 = call i32 @fgetc(i8* %4)
  ret i32 %5
}

define internal noundef i32 @twice(i32 noundef %n) #0 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %n, i32 2)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal { i1, i8*, i64 } @pathFor(i32 noundef %fail) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %0 = icmp eq i32 %fail, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 true, i1* %1, align 1
  %2 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8** %2, align 8
  br label %cond.end

cond.false:
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 false, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 %fail, i32* %4, align 4
  br label %cond.end

cond.end:
  %5 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj, %cond.true ], [ %nish_result.str.i32.obj.1, %cond.false ]
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = insertvalue { i1, i8*, i64 } undef, i1 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 2
  %10 = load i32, i32* %9, align 4
  %11 = zext i32 %10 to i64
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 1
  %13 = load i8*, i8** %12, align 8
  %14 = insertvalue { i1, i8*, i64 } %8, i8* %13, 1
  %15 = insertvalue { i1, i8*, i64 } %14, i64 %11, 2
  ret { i1, i8*, i64 } %15
}

define noundef i32 @fallThrough() #0 {
entry:
  %c.addr = alloca i32, align 4
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  store i32 0, i32* %c.addr, align 4
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %0 = load %struct.File*, %struct.File** %f.addr, align 8
  %1 = load %struct.File*, %struct.File** %f.addr, align 8
  %2 = call i32 @File.read(%struct.File* %1)
  store i32 %2, i32* %c.addr, align 4
  %3 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %4 = load i8*, i8** %3, align 8, !tbaa !6
  %5 = icmp eq i8* %4, null
  br i1 %5, label %handle.closed, label %handle.close

handle.close:
  %6 = call i32 @counted_fclose(i8* %4)
  br label %handle.closed

handle.closed:
  %7 = load i32, i32* %c.addr, align 4
  ret i32 %7
}

define noundef i32 @early(i32 noundef %k) #0 {
entry:
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %0 = load %struct.File*, %struct.File** %f.addr, align 8
  %1 = icmp sgt i32 %k, 0
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !6
  %4 = icmp eq i8* %3, null
  br i1 %4, label %handle.closed, label %handle.close

handle.close:
  %5 = call i32 @counted_fclose(i8* %3)
  br label %handle.closed

handle.closed:
  ret i32 %k

if.end:
  %6 = load %struct.File*, %struct.File** %f.addr, align 8
  %7 = call i32 @File.read(%struct.File* %6)
  %8 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %9 = load i8*, i8** %8, align 8, !tbaa !6
  %10 = icmp eq i8* %9, null
  br i1 %10, label %handle.closed.1, label %handle.close.1

handle.close.1:
  %11 = call i32 @counted_fclose(i8* %9)
  br label %handle.closed.1

handle.closed.1:
  ret i32 %7
}

define noundef i32 @loop(i32 noundef %n) #0 {
entry:
  %total.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %2 = load %struct.File*, %struct.File** %f.addr, align 8
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp eq i32 %3, 1
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = getelementptr inbounds %struct.File, %struct.File* %2, i32 0, i32 0
  %6 = load i8*, i8** %5, align 8, !tbaa !6
  %7 = icmp eq i8* %6, null
  br i1 %7, label %handle.closed, label %handle.close

handle.close:
  %8 = call i32 @counted_fclose(i8* %6)
  br label %handle.closed

handle.closed:
  br label %for.inc

if.end:
  %9 = load i32, i32* %i.addr, align 4
  %10 = icmp eq i32 %9, 3
  br i1 %10, label %if.then.1, label %if.end.1

if.then.1:
  %11 = getelementptr inbounds %struct.File, %struct.File* %2, i32 0, i32 0
  %12 = load i8*, i8** %11, align 8, !tbaa !6
  %13 = icmp eq i8* %12, null
  br i1 %13, label %handle.closed.1, label %handle.close.1

handle.close.1:
  %14 = call i32 @counted_fclose(i8* %12)
  br label %handle.closed.1

handle.closed.1:
  br label %for.end

if.end.1:
  %15 = load i32, i32* %total.addr, align 4
  %16 = load %struct.File*, %struct.File** %f.addr, align 8
  %17 = call i32 @File.read(%struct.File* %16)
  %18 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %15, i32 %17)
  %19 = extractvalue { i32, i1 } %18, 0
  %20 = extractvalue { i32, i1 } %18, 1
  br i1 %20, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %19, i32* %total.addr, align 4
  %21 = getelementptr inbounds %struct.File, %struct.File* %2, i32 0, i32 0
  %22 = load i8*, i8** %21, align 8, !tbaa !6
  %23 = icmp eq i8* %22, null
  br i1 %23, label %handle.closed.2, label %handle.close.2

handle.close.2:
  %24 = call i32 @counted_fclose(i8* %22)
  br label %handle.closed.2

handle.closed.2:
  br label %for.inc

for.inc:
  %25 = load i32, i32* %i.addr, align 4
  %26 = add nsw i32 %25, 1
  store i32 %26, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %27 = load i32, i32* %total.addr, align 4
  ret i32 %27

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal { i1, i32, i32 } @pair(i32 noundef %fail) #0 {
entry:
  %a.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  %b.addr = alloca %struct.File*, align 8
  %File.obj.1 = alloca %struct.File, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %a.addr, align 8
  %0 = load %struct.File*, %struct.File** %a.addr, align 8
  %1 = call { i1, i8*, i64 } @pathFor(i32 %fail)
  %2 = extractvalue { i1, i8*, i64 } %1, 0
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = extractvalue { i1, i8*, i64 } %1, 1
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %4, i8** %5, align 8
  %6 = extractvalue { i1, i8*, i64 } %1, 2
  %7 = trunc i64 %6 to i32
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  br i1 %10, label %res.ok, label %res.propagate

res.propagate:
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %12, 2
  %14 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %15 = load i8*, i8** %14, align 8, !tbaa !6
  %16 = icmp eq i8* %15, null
  br i1 %16, label %handle.closed, label %handle.close

handle.close:
  %17 = call i32 @counted_fclose(i8* %15)
  br label %handle.closed

handle.closed:
  ret { i1, i32, i32 } %13

res.ok:
  %18 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %19 = load i8*, i8** %18, align 8
  call void @File.constructor(%struct.File* %File.obj.1, i8* %19)
  store %struct.File* %File.obj.1, %struct.File** %b.addr, align 8
  %20 = load %struct.File*, %struct.File** %b.addr, align 8
  %21 = load %struct.File*, %struct.File** %a.addr, align 8
  %22 = call i32 @File.read(%struct.File* %21)
  %23 = load %struct.File*, %struct.File** %b.addr, align 8
  %24 = call i32 @File.read(%struct.File* %23)
  %25 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %22, i32 %24)
  %26 = extractvalue { i32, i1 } %25, 0
  %27 = extractvalue { i32, i1 } %25, 1
  br i1 %27, label %ovf.fail, label %ovf.ok

ovf.ok:
  %28 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %26, 1
  %29 = getelementptr inbounds %struct.File, %struct.File* %20, i32 0, i32 0
  %30 = load i8*, i8** %29, align 8, !tbaa !6
  %31 = icmp eq i8* %30, null
  br i1 %31, label %handle.closed.1, label %handle.close.1

handle.close.1:
  %32 = call i32 @counted_fclose(i8* %30)
  br label %handle.closed.1

handle.closed.1:
  %33 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %34 = load i8*, i8** %33, align 8, !tbaa !6
  %35 = icmp eq i8* %34, null
  br i1 %35, label %handle.closed.2, label %handle.close.2

handle.close.2:
  %36 = call i32 @counted_fclose(i8* %34)
  br label %handle.closed.2

handle.closed.2:
  ret { i1, i32, i32 } %28

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @pairOf(i32 noundef %fail) #0 {
entry:
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %0 = call { i1, i32, i32 } @pair(i32 %fail)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i32, i32 } %0, 1
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i32, i32 } %0, 2
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %res.ok, label %res.alt

res.ok:
  %9 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  %10 = load i32, i32* %9, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %11 = phi i32 [ %10, %res.ok ], [ -1, %res.alt ]
  ret i32 %11
}

define noundef i32 @doubled(i32 noundef %n) #0 {
entry:
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %0 = load %struct.File*, %struct.File** %f.addr, align 8
  %1 = call i32 @twice(i32 %n)
  %2 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !6
  %4 = icmp eq i8* %3, null
  br i1 %4, label %handle.closed, label %handle.close

handle.close:
  %5 = call i32 @counted_fclose(i8* %3)
  br label %handle.closed

handle.closed:
  ret i32 %1
}

define noundef i32 @doubledBare(i32 noundef %n) #0 {
entry:
  %0 = tail call i32 @twice(i32 %n)
  ret i32 %0
}

define internal noundef i32 @first(%struct.File* noundef nonnull readonly align 8 dereferenceable(16) nocapture %f) #0 {
entry:
  %0 = call i32 @File.read(%struct.File* %f)
  ret i32 %0
}

define internal noundef i32 @relay(%struct.File* noundef nonnull readonly align 8 dereferenceable(16) nocapture %f) #0 {
entry:
  %0 = call i32 @first(%struct.File* %f)
  %1 = call i32 @first(%struct.File* %f)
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

define noundef i32 @lent() #0 {
entry:
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %0 = load %struct.File*, %struct.File** %f.addr, align 8
  %1 = load %struct.File*, %struct.File** %f.addr, align 8
  %2 = call i32 @relay(%struct.File* %1)
  %3 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %4 = load i8*, i8** %3, align 8, !tbaa !6
  %5 = icmp eq i8* %4, null
  br i1 %5, label %handle.closed, label %handle.close

handle.close:
  %6 = call i32 @counted_fclose(i8* %4)
  br label %handle.closed

handle.closed:
  ret i32 %2
}

define noundef i32 @counted() #0 {
entry:
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %0 = load %struct.File*, %struct.File** %f.addr, align 8
  %1 = load %struct.File*, %struct.File** %f.addr, align 8
  %2 = load %struct.File*, %struct.File** %f.addr, align 8
  %3 = getelementptr inbounds %struct.File, %struct.File* %2, i32 0, i32 1
  %4 = load i32, i32* %3, align 4, !tbaa !5
  %5 = load %struct.File*, %struct.File** %f.addr, align 8
  %6 = call i32 @File.read(%struct.File* %5)
  %7 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %4, i32 %6)
  %8 = extractvalue { i32, i1 } %7, 0
  %9 = extractvalue { i32, i1 } %7, 1
  br i1 %9, label %ovf.fail, label %ovf.ok

ovf.ok:
  %10 = getelementptr inbounds %struct.File, %struct.File* %1, i32 0, i32 1
  store i32 %8, i32* %10, align 4, !tbaa !5
  %11 = load %struct.File*, %struct.File** %f.addr, align 8
  %12 = load %struct.File*, %struct.File** %f.addr, align 8
  %13 = getelementptr inbounds %struct.File, %struct.File* %12, i32 0, i32 1
  %14 = load i32, i32* %13, align 4, !tbaa !5
  %15 = load %struct.File*, %struct.File** %f.addr, align 8
  %16 = call i32 @File.read(%struct.File* %15)
  %17 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %14, i32 %16)
  %18 = extractvalue { i32, i1 } %17, 0
  %19 = extractvalue { i32, i1 } %17, 1
  br i1 %19, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %20 = getelementptr inbounds %struct.File, %struct.File* %11, i32 0, i32 1
  store i32 %18, i32* %20, align 4, !tbaa !5
  %21 = load %struct.File*, %struct.File** %f.addr, align 8
  %22 = getelementptr inbounds %struct.File, %struct.File* %21, i32 0, i32 1
  %23 = load i32, i32* %22, align 4, !tbaa !5
  %24 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %25 = load i8*, i8** %24, align 8, !tbaa !6
  %26 = icmp eq i8* %25, null
  br i1 %26, label %handle.closed, label %handle.close

handle.close:
  %27 = call i32 @counted_fclose(i8* %25)
  br label %handle.closed

handle.closed:
  ret i32 %23

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!7, !8, !9, !10, !11}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"File", !2, i64 0, !3, i64 8}
!5 = !{!4, !3, i64 8}
!6 = !{!4, !2, i64 0}
!7 = !{i32 8, !"cf-protection-branch", i32 1}
!8 = !{i32 8, !"cf-protection-return", i32 1}
!9 = !{i32 8, !"branch-target-enforcement", i32 1}
!10 = !{i32 8, !"sign-return-address", i32 1}
!11 = !{i32 4, !"probe-stack", !"inline-asm"}
