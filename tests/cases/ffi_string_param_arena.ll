%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"id-\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"-end\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [89 x i8] } { i64 88, [89 x i8] c"`remember`: argument 1 (s) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"xxxxxxxxxxxxxxxx\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [87 x i8] } { i64 86, [87 x i8] c"`isNull`: argument 1 (s) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i32 @remember(i8*)
declare i32 @isNull(i8*)
declare i8* @strchr(i8*, i32)
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #3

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

define internal noundef nonnull align 8 i8* @digits(i32 noundef %n) #0 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %n, i32 1000)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  %3 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 7)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %6 = call i8* @nish_str_from_i32(i32 %4)
  ret i8* %6

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef i32 @handOver(i32 noundef %n) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @digits(i32 %n)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*))
  store i8* %4, i8** %label.addr, align 8
  %5 = load i8*, i8** %label.addr, align 8
  %6 = getelementptr inbounds i8, i8* %5, i64 8
  %7 = bitcast i8* %5 to i64*
  %8 = load i64, i64* %7, align 8
  %9 = call i1 @nish.ffi.nul(i8* %6, i64 %8)
  br i1 %9, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [89 x i8] }* @.str.2 to i8*))
  unreachable

ffi.ok:
  %10 = getelementptr inbounds i8, i8* %5, i64 8
  %11 = call i32 @remember(i8* %10)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %11
}

define internal noundef i32 @churn(i32 noundef %n) #0 {
entry:
  %total.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %noise.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @digits(i32 %6)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.3 to i8*), i8* %9)
  store i8* %10, i8** %noise.addr, align 8
  %11 = load i32, i32* %total.addr, align 4
  %12 = load i8*, i8** %noise.addr, align 8
  %13 = bitcast i8* %12 to i64*
  %14 = load i64, i64* %13, align 8
  %15 = trunc i64 %14 to i32
  %16 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %11, i32 %15)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %17, i32* %total.addr, align 4
  %19 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %20 = load i8*, i8** %19, align 8
  %21 = icmp eq i8* %20, %3
  br i1 %21, label %pass.rewind, label %pass.free

pass.rewind:
  %22 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %22, align 8
  br label %pass.done

pass.free:
  %23 = ptrtoint i8* %3 to i64
  %24 = add i64 %23, %5
  call void @nish_arena_release(i64 %24)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %25 = load i32, i32* %i.addr, align 4
  %26 = add nsw i32 %25, 1
  store i32 %26, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %27 = load i32, i32* %total.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %27

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef align 8 i8* @maybe(i32 noundef %n) #0 {
entry:
  %0 = icmp sgt i32 %n, 100
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @digits(i32 %n)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %4 = phi i8* [ %3, %cond.true ], [ null, %cond.false ]
  ret i8* %4
}

define noundef i32 @run(i32 noundef %n) #0 {
entry:
  %read.addr = alloca i32, align 4
  %absent.addr = alloca i32, align 4
  %present.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @handOver(i32 %n)
  store i32 %0, i32* %read.addr, align 4
  %1 = call i8* @maybe(i32 %n)
  %2 = icmp eq i8* %1, null
  br i1 %2, label %ffi.join, label %ffi.some

ffi.some:
  %3 = getelementptr inbounds i8, i8* %1, i64 8
  %4 = bitcast i8* %1 to i64*
  %5 = load i64, i64* %4, align 8
  %6 = call i1 @nish.ffi.nul(i8* %3, i64 %5)
  br i1 %6, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.4 to i8*))
  unreachable

ffi.ok:
  %7 = getelementptr inbounds i8, i8* %1, i64 8
  br label %ffi.join

ffi.join:
  %8 = phi i8* [ null, %entry ], [ %7, %ffi.ok ]
  %9 = call i32 @isNull(i8* %8)
  store i32 %9, i32* %absent.addr, align 4
  %10 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %n, i32 10)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  %13 = call i8* @maybe(i32 %11)
  %14 = icmp eq i8* %13, null
  br i1 %14, label %ffi.join.1, label %ffi.some.1

ffi.some.1:
  %15 = getelementptr inbounds i8, i8* %13, i64 8
  %16 = bitcast i8* %13 to i64*
  %17 = load i64, i64* %16, align 8
  %18 = call i1 @nish.ffi.nul(i8* %15, i64 %17)
  br i1 %18, label %ffi.nul.1, label %ffi.ok.1

ffi.nul.1:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.4 to i8*))
  unreachable

ffi.ok.1:
  %19 = getelementptr inbounds i8, i8* %13, i64 8
  br label %ffi.join.1

ffi.join.1:
  %20 = phi i8* [ null, %ovf.ok ], [ %19, %ffi.ok.1 ]
  %21 = call i32 @isNull(i8* %20)
  store i32 %21, i32* %present.addr, align 4
  %22 = load i32, i32* %read.addr, align 4
  %23 = call i32 @churn(i32 64)
  %24 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %22, i32 %23)
  %25 = extractvalue { i32, i1 } %24, 0
  %26 = extractvalue { i32, i1 } %24, 1
  br i1 %26, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %27 = load i32, i32* %absent.addr, align 4
  %28 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %27, i32 1000)
  %29 = extractvalue { i32, i1 } %28, 0
  %30 = extractvalue { i32, i1 } %28, 1
  br i1 %30, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %31 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %25, i32 %29)
  %32 = extractvalue { i32, i1 } %31, 0
  %33 = extractvalue { i32, i1 } %31, 1
  br i1 %33, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %34 = load i32, i32* %present.addr, align 4
  %35 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %34, i32 100)
  %36 = extractvalue { i32, i1 } %35, 0
  %37 = extractvalue { i32, i1 } %35, 1
  br i1 %37, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %38 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %32, i32 %36)
  %39 = extractvalue { i32, i1 } %38, 0
  %40 = extractvalue { i32, i1 } %38, 1
  br i1 %40, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %39

ovf.fail:
  %ovf.op = phi i32 [ 2, %ffi.join ], [ 0, %ffi.join.1 ], [ 2, %ovf.ok.1 ], [ 0, %ovf.ok.2 ], [ 2, %ovf.ok.3 ], [ 0, %ovf.ok.4 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
