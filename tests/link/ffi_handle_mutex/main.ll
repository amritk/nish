%struct.File = type { i8* }
%struct.Tally = type { i32 }
%struct.Mutex$$Tally = type { %struct.MutexGuard$$Tally* }
%struct.MutexGuard$$Tally = type { %struct.Tally*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [89 x i8] } { i64 88, [89 x i8] c"`fopen`: argument 1 (path) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"r\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"/dev/null\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external thread_local(initialexec) global %struct.nish_arena, align 8

declare i8* @fopen(i8*, i8*)
declare i32 @fclose(i8*)
declare i32 @fgetc(i8*)
declare i8* @strchr(i8*, i32)
declare void @nish.Mutex$$Tally.constructor(%struct.Mutex$$Tally* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(4)) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.MutexGuard$$Tally* @nish.Mutex$$Tally.lock(%struct.Mutex$$Tally* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.MutexGuard$$Tally.constructor(%struct.MutexGuard$$Tally* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(4)) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #4

define private i1 @nish.ffi.nul(i8* %p, i64 %n) {
entry:
  %short = icmp ult i64 %n, 32
  br i1 %short, label %small, label %libc

libc:
  %nul = call i8* @strchr(i8* %p, i32 0)
  %end = getelementptr inbounds i8, i8* %p, i64 %n
  %early = icmp ne i8* %nul, %end
  ret i1 %early

small:
  %tiny = icmp ult i64 %n, 8
  br i1 %tiny, label %byte, label %two

two:
  %last = sub i64 %n, 8
  %ap = getelementptr inbounds i8, i8* %p, i64 0
  %aq = bitcast i8* %ap to i64*
  %a = load i64, i64* %aq, align 1
  %aless = sub i64 %a, 72340172838076673
  %aflip = xor i64 %a, -1
  %aboth = and i64 %aless, %aflip
  %am = and i64 %aboth, -9187201950435737472
  %zp = getelementptr inbounds i8, i8* %p, i64 %last
  %zq = bitcast i8* %zp to i64*
  %z = load i64, i64* %zq, align 1
  %zless = sub i64 %z, 72340172838076673
  %zflip = xor i64 %z, -1
  %zboth = and i64 %zless, %zflip
  %zm = and i64 %zboth, -9187201950435737472
  %az = or i64 %am, %zm
  %wide = icmp ugt i64 %n, 16
  br i1 %wide, label %four, label %two.done

two.done:
  %twohit = icmp ne i64 %az, 0
  ret i1 %twohit

four:
  %mid = sub i64 %n, 16
  %w8p = getelementptr inbounds i8, i8* %p, i64 8
  %bq = bitcast i8* %w8p to i64*
  %b = load i64, i64* %bq, align 1
  %bless = sub i64 %b, 72340172838076673
  %bflip = xor i64 %b, -1
  %bboth = and i64 %bless, %bflip
  %bm = and i64 %bboth, -9187201950435737472
  %yp = getelementptr inbounds i8, i8* %p, i64 %mid
  %yq = bitcast i8* %yp to i64*
  %y = load i64, i64* %yq, align 1
  %yless = sub i64 %y, 72340172838076673
  %yflip = xor i64 %y, -1
  %yboth = and i64 %yless, %yflip
  %ym = and i64 %yboth, -9187201950435737472
  %by = or i64 %bm, %ym
  %all = or i64 %az, %by
  %fourhit = icmp ne i64 %all, 0
  ret i1 %fourhit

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

define internal void @File.constructor(%struct.File* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %path) #0 {
entry:
  %0 = getelementptr inbounds i8, i8* %path, i64 8
  %1 = bitcast i8* %path to i64*
  %2 = load i64, i64* %1, align 8
  %3 = call i1 @nish.ffi.nul(i8* %0, i64 %2)
  br i1 %3, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [89 x i8] }* @.str.0 to i8*))
  unreachable

ffi.ok:
  %4 = getelementptr inbounds i8, i8* %path, i64 8
  %5 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  %6 = call i8* @fopen(i8* %4, i8* %5)
  %7 = getelementptr inbounds %struct.File, %struct.File* %this, i32 0, i32 0
  store i8* %6, i8** %7, align 8, !tbaa !4
  ret void
}

define internal noundef i32 @File.read(%struct.File* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %p.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.File, %struct.File* %this, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !4
  store i8* %1, i8** %p.addr, align 8
  %2 = load i8*, i8** %p.addr, align 8
  %3 = icmp eq i8* %2, null
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 -2

if.end:
  %4 = load i8*, i8** %p.addr, align 8
  %5 = call i32 @fgetc(i8* %4)
  ret i32 %5
}

define internal noundef i32 @lockThenFile(%struct.Mutex$$Tally* noundef nonnull readonly align 8 dereferenceable(8) nocapture %m, i32 noundef %k) #0 {
entry:
  %g.addr = alloca %struct.MutexGuard$$Tally*, align 8
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  %g.addr.1 = alloca %struct.MutexGuard$$Tally*, align 8
  %0 = call %struct.MutexGuard$$Tally* @nish.Mutex$$Tally.lock(%struct.Mutex$$Tally* %m)
  store %struct.MutexGuard$$Tally* %0, %struct.MutexGuard$$Tally** %g.addr, align 8
  %1 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr, align 8
  %2 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %1, i32 0, i32 1
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %3 = load %struct.File*, %struct.File** %f.addr, align 8
  %4 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr, align 8
  %5 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %4, i32 0, i32 0
  %6 = load %struct.Tally*, %struct.Tally** %5, align 8, !tbaa !7
  %7 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr, align 8
  %8 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %7, i32 0, i32 0
  %9 = load %struct.Tally*, %struct.Tally** %8, align 8, !tbaa !7
  %10 = getelementptr inbounds %struct.Tally, %struct.Tally* %9, i32 0, i32 0
  %11 = load i32, i32* %10, align 4, !tbaa !9
  %12 = load %struct.File*, %struct.File** %f.addr, align 8
  %13 = call i32 @File.read(%struct.File* %12)
  %14 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %11, i32 %13)
  %15 = extractvalue { i32, i1 } %14, 0
  %16 = extractvalue { i32, i1 } %14, 1
  br i1 %16, label %ovf.fail, label %ovf.ok

ovf.ok:
  %17 = getelementptr inbounds %struct.Tally, %struct.Tally* %6, i32 0, i32 0
  store i32 %15, i32* %17, align 4, !tbaa !9
  %18 = icmp sgt i32 %k, 0
  br i1 %18, label %if.then, label %if.end

if.then:
  %19 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr, align 8
  %20 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %19, i32 0, i32 0
  %21 = load %struct.Tally*, %struct.Tally** %20, align 8, !tbaa !7
  %22 = getelementptr inbounds %struct.Tally, %struct.Tally* %21, i32 0, i32 0
  %23 = load i32, i32* %22, align 4, !tbaa !9
  %24 = getelementptr inbounds %struct.File, %struct.File* %3, i32 0, i32 0
  %25 = load i8*, i8** %24, align 8, !tbaa !4
  %26 = icmp eq i8* %25, null
  br i1 %26, label %handle.closed, label %handle.close

handle.close:
  %27 = call i32 @fclose(i8* %25)
  br label %handle.closed

handle.closed:
  store atomic i32 0, i32* %2 release, align 4
  ret i32 %23

if.end:
  %28 = getelementptr inbounds %struct.File, %struct.File* %3, i32 0, i32 0
  %29 = load i8*, i8** %28, align 8, !tbaa !4
  %30 = icmp eq i8* %29, null
  br i1 %30, label %handle.closed.1, label %handle.close.1

handle.close.1:
  %31 = call i32 @fclose(i8* %29)
  br label %handle.closed.1

handle.closed.1:
  store atomic i32 0, i32* %2 release, align 4
  %32 = call %struct.MutexGuard$$Tally* @nish.Mutex$$Tally.lock(%struct.Mutex$$Tally* %m)
  store %struct.MutexGuard$$Tally* %32, %struct.MutexGuard$$Tally** %g.addr.1, align 8
  %33 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr.1, align 8
  %34 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %33, i32 0, i32 1
  %35 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr.1, align 8
  %36 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %35, i32 0, i32 0
  %37 = load %struct.Tally*, %struct.Tally** %36, align 8, !tbaa !7
  %38 = getelementptr inbounds %struct.Tally, %struct.Tally* %37, i32 0, i32 0
  %39 = load i32, i32* %38, align 4, !tbaa !9
  %40 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %39, i32 10)
  %41 = extractvalue { i32, i1 } %40, 0
  %42 = extractvalue { i32, i1 } %40, 1
  br i1 %42, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store atomic i32 0, i32* %34 release, align 4
  ret i32 %41

ovf.fail:
  %ovf.op = phi i32 [ 1, %entry ], [ 2, %handle.closed.1 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef i32 @fileThenLock(%struct.Mutex$$Tally* noundef nonnull readonly align 8 dereferenceable(8) nocapture %m, i32 noundef %k) #0 {
entry:
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  %g.addr = alloca %struct.MutexGuard$$Tally*, align 8
  %g.addr.1 = alloca %struct.MutexGuard$$Tally*, align 8
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %0 = load %struct.File*, %struct.File** %f.addr, align 8
  %1 = call %struct.MutexGuard$$Tally* @nish.Mutex$$Tally.lock(%struct.Mutex$$Tally* %m)
  store %struct.MutexGuard$$Tally* %1, %struct.MutexGuard$$Tally** %g.addr, align 8
  %2 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr, align 8
  %3 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %2, i32 0, i32 1
  %4 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr, align 8
  %5 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %4, i32 0, i32 0
  %6 = load %struct.Tally*, %struct.Tally** %5, align 8, !tbaa !7
  %7 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr, align 8
  %8 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %7, i32 0, i32 0
  %9 = load %struct.Tally*, %struct.Tally** %8, align 8, !tbaa !7
  %10 = getelementptr inbounds %struct.Tally, %struct.Tally* %9, i32 0, i32 0
  %11 = load i32, i32* %10, align 4, !tbaa !9
  %12 = load %struct.File*, %struct.File** %f.addr, align 8
  %13 = call i32 @File.read(%struct.File* %12)
  %14 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %11, i32 %13)
  %15 = extractvalue { i32, i1 } %14, 0
  %16 = extractvalue { i32, i1 } %14, 1
  br i1 %16, label %ovf.fail, label %ovf.ok

ovf.ok:
  %17 = getelementptr inbounds %struct.Tally, %struct.Tally* %6, i32 0, i32 0
  store i32 %15, i32* %17, align 4, !tbaa !9
  %18 = icmp sgt i32 %k, 0
  br i1 %18, label %if.then, label %if.end

if.then:
  %19 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr, align 8
  %20 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %19, i32 0, i32 0
  %21 = load %struct.Tally*, %struct.Tally** %20, align 8, !tbaa !7
  %22 = getelementptr inbounds %struct.Tally, %struct.Tally* %21, i32 0, i32 0
  %23 = load i32, i32* %22, align 4, !tbaa !9
  store atomic i32 0, i32* %3 release, align 4
  %24 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %25 = load i8*, i8** %24, align 8, !tbaa !4
  %26 = icmp eq i8* %25, null
  br i1 %26, label %handle.closed, label %handle.close

handle.close:
  %27 = call i32 @fclose(i8* %25)
  br label %handle.closed

handle.closed:
  ret i32 %23

if.end:
  store atomic i32 0, i32* %3 release, align 4
  %28 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %29 = load i8*, i8** %28, align 8, !tbaa !4
  %30 = icmp eq i8* %29, null
  br i1 %30, label %handle.closed.1, label %handle.close.1

handle.close.1:
  %31 = call i32 @fclose(i8* %29)
  br label %handle.closed.1

handle.closed.1:
  %32 = call %struct.MutexGuard$$Tally* @nish.Mutex$$Tally.lock(%struct.Mutex$$Tally* %m)
  store %struct.MutexGuard$$Tally* %32, %struct.MutexGuard$$Tally** %g.addr.1, align 8
  %33 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr.1, align 8
  %34 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %33, i32 0, i32 1
  %35 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr.1, align 8
  %36 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %35, i32 0, i32 0
  %37 = load %struct.Tally*, %struct.Tally** %36, align 8, !tbaa !7
  %38 = getelementptr inbounds %struct.Tally, %struct.Tally* %37, i32 0, i32 0
  %39 = load i32, i32* %38, align 4, !tbaa !9
  %40 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %39, i32 10)
  %41 = extractvalue { i32, i1 } %40, 0
  %42 = extractvalue { i32, i1 } %40, 1
  br i1 %42, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store atomic i32 0, i32* %34 release, align 4
  ret i32 %41

ovf.fail:
  %ovf.op = phi i32 [ 1, %entry ], [ 2, %handle.closed.1 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %m.addr = alloca %struct.Mutex$$Tally*, align 8
  %Mutex$$Tally.obj = alloca %struct.Mutex$$Tally, align 8
  %a.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %c.addr = alloca i32, align 4
  %d.addr = alloca i32, align 4
  %g.addr = alloca %struct.MutexGuard$$Tally*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.Tally*
  %2 = getelementptr inbounds %struct.Tally, %struct.Tally* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !9
  call void @nish.Mutex$$Tally.constructor(%struct.Mutex$$Tally* %Mutex$$Tally.obj, %struct.Tally* %1)
  store %struct.Mutex$$Tally* %Mutex$$Tally.obj, %struct.Mutex$$Tally** %m.addr, align 8
  %3 = load %struct.Mutex$$Tally*, %struct.Mutex$$Tally** %m.addr, align 8
  %4 = call i32 @lockThenFile(%struct.Mutex$$Tally* %3, i32 1)
  store i32 %4, i32* %a.addr, align 4
  %5 = load %struct.Mutex$$Tally*, %struct.Mutex$$Tally** %m.addr, align 8
  %6 = call i32 @lockThenFile(%struct.Mutex$$Tally* %5, i32 0)
  store i32 %6, i32* %b.addr, align 4
  %7 = load %struct.Mutex$$Tally*, %struct.Mutex$$Tally** %m.addr, align 8
  %8 = call i32 @fileThenLock(%struct.Mutex$$Tally* %7, i32 1)
  store i32 %8, i32* %c.addr, align 4
  %9 = load %struct.Mutex$$Tally*, %struct.Mutex$$Tally** %m.addr, align 8
  %10 = call i32 @fileThenLock(%struct.Mutex$$Tally* %9, i32 0)
  store i32 %10, i32* %d.addr, align 4
  %11 = load %struct.Mutex$$Tally*, %struct.Mutex$$Tally** %m.addr, align 8
  %12 = call %struct.MutexGuard$$Tally* @nish.Mutex$$Tally.lock(%struct.Mutex$$Tally* %11)
  store %struct.MutexGuard$$Tally* %12, %struct.MutexGuard$$Tally** %g.addr, align 8
  %13 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr, align 8
  %14 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %13, i32 0, i32 1
  %15 = load i32, i32* %a.addr, align 4
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %18 = load i32, i32* %b.addr, align 4
  %19 = call i8* @nish_str_from_i32(i32 %18)
  %20 = call i8* @nish_str_concat(i8* %17, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %22 = load i32, i32* %c.addr, align 4
  %23 = call i8* @nish_str_from_i32(i32 %22)
  %24 = call i8* @nish_str_concat(i8* %21, i8* %23)
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %26 = load i32, i32* %d.addr, align 4
  %27 = call i8* @nish_str_from_i32(i32 %26)
  %28 = call i8* @nish_str_concat(i8* %25, i8* %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %30 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %g.addr, align 8
  %31 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %30, i32 0, i32 0
  %32 = load %struct.Tally*, %struct.Tally** %31, align 8, !tbaa !7
  %33 = getelementptr inbounds %struct.Tally, %struct.Tally* %32, i32 0, i32 0
  %34 = load i32, i32* %33, align 4, !tbaa !9
  %35 = call i8* @nish_str_from_i32(i32 %34)
  %36 = call i8* @nish_str_concat(i8* %29, i8* %35)
  call void @nish_print(i8* %36)
  store atomic i32 0, i32* %14 release, align 4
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
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!10, !11, !12, !13, !14}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"File", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"i32", !1, i64 0}
!6 = !{!"MutexGuard$$Tally", !2, i64 0, !5, i64 8}
!7 = !{!6, !2, i64 0}
!8 = !{!"Tally", !5, i64 0}
!9 = !{!8, !5, i64 0}
!10 = !{i32 8, !"cf-protection-branch", i32 1}
!11 = !{i32 8, !"cf-protection-return", i32 1}
!12 = !{i32 8, !"branch-target-enforcement", i32 1}
!13 = !{i32 8, !"sign-return-address", i32 1}
!14 = !{i32 4, !"probe-stack", !"inline-asm"}
