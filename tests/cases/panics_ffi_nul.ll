@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c".txt\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"hello\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"secret\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [87 x i8] } { i64 86, [87 x i8] c"`strlen`: argument 1 (s) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [87 x i8] } { i64 86, [87 x i8] c"`strcmp`: argument 2 (b) holds a NUL byte, which C would read as the end of the string\00" }, align 8

declare i64 @strlen(i8*)
declare i32 @strcmp(i8*, i8*)
declare i8* @strchr(i8*, i32)
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #2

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

define internal noundef nonnull align 8 i8* @withNul(i8* noundef nonnull noalias readonly align 8 nocapture %head) #0 {
entry:
  %chr = alloca i8, align 1
  %0 = trunc i64 0 to i8
  store i8 %0, i8* %chr, align 1
  %1 = call i8* @nish_str_new(i8* %chr, i64 1)
  %2 = call i8* @nish_str_concat(i8* %head, i8* %1)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  ret i8* %3
}

define noundef i32 @literal() #0 {
entry:
  %0 = getelementptr inbounds i8, i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*), i64 8
  %1 = call i64 @strlen(i8* %0)
  %2 = trunc i64 %1 to i32
  ret i32 %2
}

define noundef i32 @clean() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @withNul(i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*))
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = bitcast i8* %2 to i64*
  %4 = load i64, i64* %3, align 8
  %5 = icmp ule i64 0, 6
  %6 = icmp ule i64 6, %4
  %7 = and i1 %5, %6
  br i1 %7, label %slice.ok, label %slice.fail

slice.fail:
  call void @nish_panic_slice(i64 0, i64 6, i64 %4)
  unreachable

slice.ok:
  %8 = sub i64 6, 0
  %9 = getelementptr inbounds i8, i8* %2, i64 8
  %10 = getelementptr inbounds i8, i8* %9, i64 0
  %11 = call i8* @nish_str_new(i8* %10, i64 %8)
  %12 = getelementptr inbounds i8, i8* %11, i64 8
  %13 = bitcast i8* %11 to i64*
  %14 = load i64, i64* %13, align 8
  %15 = call i1 @nish.ffi.nul(i8* %12, i64 %14)
  br i1 %15, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.3 to i8*))
  unreachable

ffi.ok:
  %16 = getelementptr inbounds i8, i8* %11, i64 8
  %17 = call i64 @strlen(i8* %16)
  %18 = trunc i64 %17 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %18
}

define noundef i32 @holdsNul() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @withNul(i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*))
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = getelementptr inbounds i8, i8* %2, i64 8
  %4 = bitcast i8* %2 to i64*
  %5 = load i64, i64* %4, align 8
  %6 = call i1 @nish.ffi.nul(i8* %3, i64 %5)
  br i1 %6, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.3 to i8*))
  unreachable

ffi.ok:
  %7 = getelementptr inbounds i8, i8* %2, i64 8
  %8 = call i64 @strlen(i8* %7)
  %9 = trunc i64 %8 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %9
}

define noundef i32 @nullableNul() #0 {
entry:
  %b.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @withNul(i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  store i8* %2, i8** %b.addr, align 8
  %3 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i64 8
  %4 = load i8*, i8** %b.addr, align 8
  %5 = icmp eq i8* %4, null
  br i1 %5, label %ffi.join, label %ffi.some

ffi.some:
  %6 = getelementptr inbounds i8, i8* %4, i64 8
  %7 = bitcast i8* %4 to i64*
  %8 = load i64, i64* %7, align 8
  %9 = call i1 @nish.ffi.nul(i8* %6, i64 %8)
  br i1 %9, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.5 to i8*))
  unreachable

ffi.ok:
  %10 = getelementptr inbounds i8, i8* %4, i64 8
  br label %ffi.join

ffi.join:
  %11 = phi i8* [ null, %entry ], [ %10, %ffi.ok ]
  %12 = call i32 @strcmp(i8* %3, i8* %11)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %12
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
