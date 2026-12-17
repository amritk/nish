%struct.File = type { i8* }
%struct.Probe = type { i32 }

@.str.0 = private unnamed_addr constant { i64, [97 x i8] } { i64 96, [97 x i8] c"`counted_fopen`: argument 1 (path) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"r\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"data\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8

declare i8* @counted_fopen(i8*, i8*)
declare i32 @counted_fclose(i8*)
declare i32 @fgetc(i8*)
declare i8* @strchr(i8*, i32)
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #1
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #2
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #2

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

define internal void @File.constructor(%struct.File* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %path) #0 {
entry:
  %0 = getelementptr inbounds i8, i8* %path, i64 8
  %1 = bitcast i8* %path to i64*
  %2 = load i64, i64* %1, align 8
  %3 = call i1 @nish.ffi.nul(i8* %0, i64 %2)
  br i1 %3, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [97 x i8] }* @.str.0 to i8*))
  unreachable

ffi.ok:
  %4 = getelementptr inbounds i8, i8* %path, i64 8
  %5 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  %6 = call i8* @counted_fopen(i8* %4, i8* %5)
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
  ret i32 -1

if.end:
  %4 = load i8*, i8** %p.addr, align 8
  %5 = call i32 @fgetc(i8* %4)
  ret i32 %5
}

define noundef i32 @nested(i32 noundef %k) #0 {
entry:
  %outer.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  %c.addr = alloca i32, align 4
  %inner.addr = alloca %struct.File*, align 8
  %File.obj.1 = alloca %struct.File, align 8
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %outer.addr, align 8
  %0 = load %struct.File*, %struct.File** %outer.addr, align 8
  %1 = load %struct.File*, %struct.File** %outer.addr, align 8
  %2 = call i32 @File.read(%struct.File* %1)
  store i32 %2, i32* %c.addr, align 4
  call void @File.constructor(%struct.File* %File.obj.1, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj.1, %struct.File** %inner.addr, align 8
  %3 = load %struct.File*, %struct.File** %inner.addr, align 8
  %4 = icmp eq i32 %k, 1
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = getelementptr inbounds %struct.File, %struct.File* %3, i32 0, i32 0
  %6 = load i8*, i8** %5, align 8, !tbaa !4
  %7 = icmp eq i8* %6, null
  br i1 %7, label %handle.closed, label %handle.close

handle.close:
  %8 = call i32 @counted_fclose(i8* %6)
  br label %handle.closed

handle.closed:
  %9 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %10 = load i8*, i8** %9, align 8, !tbaa !4
  %11 = icmp eq i8* %10, null
  br i1 %11, label %handle.closed.1, label %handle.close.1

handle.close.1:
  %12 = call i32 @counted_fclose(i8* %10)
  br label %handle.closed.1

handle.closed.1:
  ret i32 1

if.end:
  %13 = load i32, i32* %c.addr, align 4
  %14 = load %struct.File*, %struct.File** %inner.addr, align 8
  %15 = call i32 @File.read(%struct.File* %14)
  %16 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %13, i32 %15)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %17, i32* %c.addr, align 4
  %19 = getelementptr inbounds %struct.File, %struct.File* %3, i32 0, i32 0
  %20 = load i8*, i8** %19, align 8, !tbaa !4
  %21 = icmp eq i8* %20, null
  br i1 %21, label %handle.closed.2, label %handle.close.2

handle.close.2:
  %22 = call i32 @counted_fclose(i8* %20)
  br label %handle.closed.2

handle.closed.2:
  %23 = icmp eq i32 %k, 2
  br i1 %23, label %if.then.1, label %if.end.1

if.then.1:
  %24 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %25 = load i8*, i8** %24, align 8, !tbaa !4
  %26 = icmp eq i8* %25, null
  br i1 %26, label %handle.closed.3, label %handle.close.3

handle.close.3:
  %27 = call i32 @counted_fclose(i8* %25)
  br label %handle.closed.3

handle.closed.3:
  ret i32 2

if.end.1:
  %28 = load i32, i32* %c.addr, align 4
  %29 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %30 = load i8*, i8** %29, align 8, !tbaa !4
  %31 = icmp eq i8* %30, null
  br i1 %31, label %handle.closed.4, label %handle.close.4

handle.close.4:
  %32 = call i32 @counted_fclose(i8* %30)
  br label %handle.closed.4

handle.closed.4:
  ret i32 %28

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @whileBody(i32 noundef %n) #0 {
entry:
  %i.addr = alloca i32, align 4
  %total.addr = alloca i32, align 4
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  store i32 0, i32* %i.addr, align 4
  store i32 0, i32* %total.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %while.body, label %while.end

while.body:
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %2 = load %struct.File*, %struct.File** %f.addr, align 8
  %3 = load i32, i32* %total.addr, align 4
  %4 = load %struct.File*, %struct.File** %f.addr, align 8
  %5 = call i32 @File.read(%struct.File* %4)
  %6 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %3, i32 %5)
  %7 = extractvalue { i32, i1 } %6, 0
  %8 = extractvalue { i32, i1 } %6, 1
  br i1 %8, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %7, i32* %total.addr, align 4
  %9 = load i32, i32* %i.addr, align 4
  %10 = add nsw i32 %9, 1
  store i32 %10, i32* %i.addr, align 4
  %11 = getelementptr inbounds %struct.File, %struct.File* %2, i32 0, i32 0
  %12 = load i8*, i8** %11, align 8, !tbaa !4
  %13 = icmp eq i8* %12, null
  br i1 %13, label %handle.closed, label %handle.close

handle.close:
  %14 = call i32 @counted_fclose(i8* %12)
  br label %handle.closed

handle.closed:
  br label %while.cond

while.end:
  %15 = load i32, i32* %total.addr, align 4
  ret i32 %15

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @Probe.constructor(%struct.Probe* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this) #0 {
entry:
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %0 = load %struct.File*, %struct.File** %f.addr, align 8
  %1 = load %struct.File*, %struct.File** %f.addr, align 8
  %2 = call i32 @File.read(%struct.File* %1)
  %3 = getelementptr inbounds %struct.Probe, %struct.Probe* %this, i32 0, i32 0
  store i32 %2, i32* %3, align 4, !tbaa !7
  %4 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !4
  %6 = icmp eq i8* %5, null
  br i1 %6, label %handle.closed, label %handle.close

handle.close:
  %7 = call i32 @counted_fclose(i8* %5)
  br label %handle.closed

handle.closed:
  ret void
}

define noundef i32 @built() #0 {
entry:
  %p.addr = alloca %struct.Probe*, align 8
  %Probe.obj = alloca %struct.Probe, align 8
  call void @Probe.constructor(%struct.Probe* %Probe.obj)
  store %struct.Probe* %Probe.obj, %struct.Probe** %p.addr, align 8
  %0 = load %struct.Probe*, %struct.Probe** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Probe, %struct.Probe* %0, i32 0, i32 0
  %2 = load i32, i32* %1, align 4, !tbaa !7
  ret i32 %2
}

define noundef i32 @specialised() #0 {
entry:
  %s.addr = alloca i8*, align 8
  %0 = call i8* @readWith$str(i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*))
  store i8* %0, i8** %s.addr, align 8
  %1 = load i8*, i8** %s.addr, align 8
  %2 = bitcast i8* %1 to i64*
  %3 = load i64, i64* %2, align 8
  %4 = trunc i64 %3 to i32
  %5 = tail call i32 @readWith$i32(i32 %4)
  ret i32 %5
}

define noundef i32 @passed(i32 noundef %n) #0 {
entry:
  %0 = call i32 @around$fn.13.passed$arrow0(i32 %n)
  ret i32 %0
}

define internal noundef i32 @passed$arrow0(i32 noundef %m) #0 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %m, i32 2)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef nonnull align 8 i8* @readWith$str(i8* noundef nonnull noalias readonly align 8 %x) #0 {
entry:
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %0 = load %struct.File*, %struct.File** %f.addr, align 8
  %1 = load %struct.File*, %struct.File** %f.addr, align 8
  %2 = call i32 @File.read(%struct.File* %1)
  %3 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %4 = load i8*, i8** %3, align 8, !tbaa !4
  %5 = icmp eq i8* %4, null
  br i1 %5, label %handle.closed, label %handle.close

handle.close:
  %6 = call i32 @counted_fclose(i8* %4)
  br label %handle.closed

handle.closed:
  ret i8* %x
}

define internal noundef i32 @readWith$i32(i32 noundef %x) #0 {
entry:
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %0 = load %struct.File*, %struct.File** %f.addr, align 8
  %1 = load %struct.File*, %struct.File** %f.addr, align 8
  %2 = call i32 @File.read(%struct.File* %1)
  %3 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %4 = load i8*, i8** %3, align 8, !tbaa !4
  %5 = icmp eq i8* %4, null
  br i1 %5, label %handle.closed, label %handle.close

handle.close:
  %6 = call i32 @counted_fclose(i8* %4)
  br label %handle.closed

handle.closed:
  ret i32 %x
}

define internal noundef i32 @around$fn.13.passed$arrow0(i32 noundef %n) #0 {
entry:
  %f.addr = alloca %struct.File*, align 8
  %File.obj = alloca %struct.File, align 8
  call void @File.constructor(%struct.File* %File.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  store %struct.File* %File.obj, %struct.File** %f.addr, align 8
  %0 = load %struct.File*, %struct.File** %f.addr, align 8
  %1 = call i32 @passed$arrow0(i32 %n)
  %2 = load %struct.File*, %struct.File** %f.addr, align 8
  %3 = call i32 @File.read(%struct.File* %2)
  %4 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 %3)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  %7 = getelementptr inbounds %struct.File, %struct.File* %0, i32 0, i32 0
  %8 = load i8*, i8** %7, align 8, !tbaa !4
  %9 = icmp eq i8* %8, null
  br i1 %9, label %handle.closed, label %handle.close

handle.close:
  %10 = call i32 @counted_fclose(i8* %8)
  br label %handle.closed

handle.closed:
  ret i32 %5

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!8, !9, !10, !11, !12}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"File", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"i32", !1, i64 0}
!6 = !{!"Probe", !5, i64 0}
!7 = !{!6, !5, i64 0}
!8 = !{i32 8, !"cf-protection-branch", i32 1}
!9 = !{i32 8, !"cf-protection-return", i32 1}
!10 = !{i32 8, !"branch-target-enforcement", i32 1}
!11 = !{i32 8, !"sign-return-address", i32 1}
!12 = !{i32 4, !"probe-stack", !"inline-asm"}
