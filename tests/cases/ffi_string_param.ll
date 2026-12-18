@.str.0 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"hello, world\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [87 x i8] } { i64 86, [87 x i8] c"`strlen`: argument 1 (s) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [85 x i8] } { i64 84, [85 x i8] c"`atoi`: argument 1 (s) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"  -12x\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"NISH_FFI_STRING_PARAM\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"v=\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [91 x i8] } { i64 90, [91 x i8] c"`setenv`: argument 2 (value) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"unset\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"still set\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ab42\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [87 x i8] } { i64 86, [87 x i8] c"`strcmp`: argument 2 (b) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"hello from puts\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [85 x i8] } { i64 84, [85 x i8] c"`puts`: argument 1 (s) holds a NUL byte, which C would read as the end of the string\00" }, align 8

declare i64 @strlen(i8*)
declare i32 @atoi(i8*)
declare i32 @setenv(i8*, i8*, i32)
declare i32 @unsetenv(i8*)
declare i32 @puts(i8*)
declare i32 @strcmp(i8*, i8*)
declare i8* @strchr(i8*, i32)
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #0
declare noalias noundef align 8 i8* @nish_getenv(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #2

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
  %0 = mul nsw i32 %n, 7
  %1 = call i8* @nish_str_from_i32(i32 %0)
  ret i8* %1
}

define noundef i32 @nish_main() #1 {
entry:
  %built.addr = alloca i8*, align 8
  %name.addr = alloca i8*, align 8
  %back.addr = alloca i8*, align 8
  %other.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds i8, i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i64 8
  %1 = call i64 @strlen(i8* %0)
  %2 = call i8* @nish_str_from_u64(i64 %1)
  call void @nish_print(i8* %2)
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @digits(i32 6)
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  %6 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), i8* %5)
  store i8* %6, i8** %built.addr, align 8
  %7 = load i8*, i8** %built.addr, align 8
  %8 = getelementptr inbounds i8, i8* %7, i64 8
  %9 = bitcast i8* %7 to i64*
  %10 = load i64, i64* %9, align 8
  %11 = call i1 @nish.ffi.nul(i8* %8, i64 %10)
  br i1 %11, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.2 to i8*))
  unreachable

ffi.ok:
  %12 = getelementptr inbounds i8, i8* %7, i64 8
  %13 = call i64 @strlen(i8* %12)
  %14 = call i8* @nish_str_from_u64(i64 %13)
  call void @nish_print(i8* %14)
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @digits(i32 11)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = getelementptr inbounds i8, i8* %17, i64 8
  %19 = bitcast i8* %17 to i64*
  %20 = load i64, i64* %19, align 8
  %21 = call i1 @nish.ffi.nul(i8* %18, i64 %20)
  br i1 %21, label %ffi.nul.1, label %ffi.ok.1

ffi.nul.1:
  call void @nish_panic(i8* bitcast ({ i64, [85 x i8] }* @.str.3 to i8*))
  unreachable

ffi.ok.1:
  %22 = getelementptr inbounds i8, i8* %17, i64 8
  %23 = call i32 @atoi(i8* %22)
  %24 = call i8* @nish_str_from_i32(i32 %23)
  call void @nish_print(i8* %24)
  %25 = getelementptr inbounds i8, i8* bitcast ({ i64, [7 x i8] }* @.str.4 to i8*), i64 8
  %26 = call i32 @atoi(i8* %25)
  %27 = call i8* @nish_str_from_i32(i32 %26)
  call void @nish_print(i8* %27)
  store i8* bitcast ({ i64, [22 x i8] }* @.str.5 to i8*), i8** %name.addr, align 8
  %28 = load i8*, i8** %name.addr, align 8
  %29 = getelementptr inbounds i8, i8* %28, i64 8
  %30 = call i64 @nish_arena_mark()
  %31 = call i8* @digits(i32 3)
  %32 = call i8* @nish_arena_keep(i64 %30, i8* %31)
  %33 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*), i8* %32)
  %34 = getelementptr inbounds i8, i8* %33, i64 8
  %35 = bitcast i8* %33 to i64*
  %36 = load i64, i64* %35, align 8
  %37 = call i1 @nish.ffi.nul(i8* %34, i64 %36)
  br i1 %37, label %ffi.nul.2, label %ffi.ok.2

ffi.nul.2:
  call void @nish_panic(i8* bitcast ({ i64, [91 x i8] }* @.str.7 to i8*))
  unreachable

ffi.ok.2:
  %38 = getelementptr inbounds i8, i8* %33, i64 8
  %39 = call i32 @setenv(i8* %29, i8* %38, i32 1)
  %40 = icmp ne i32 %39, 0
  br i1 %40, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %41 = load i8*, i8** %name.addr, align 8
  %42 = call i8* @nish_getenv(i8* %41)
  store i8* %42, i8** %back.addr, align 8
  %43 = load i8*, i8** %back.addr, align 8
  %44 = icmp eq i8* %43, null
  br i1 %44, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %45 = load i8*, i8** %back.addr, align 8
  br label %cond.end

cond.end:
  %46 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.8 to i8*), %cond.true ], [ %45, %cond.false ]
  call void @nish_print(i8* %46)
  %47 = load i8*, i8** %name.addr, align 8
  %48 = getelementptr inbounds i8, i8* %47, i64 8
  %49 = call i32 @unsetenv(i8* %48)
  %50 = call i8* @nish_str_from_i32(i32 %49)
  call void @nish_print(i8* %50)
  %51 = load i8*, i8** %name.addr, align 8
  %52 = call i8* @nish_getenv(i8* %51)
  %53 = icmp eq i8* %52, null
  br i1 %53, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %54 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.8 to i8*), %cond.true.1 ], [ bitcast ({ i64, [10 x i8] }* @.str.9 to i8*), %cond.false.1 ]
  call void @nish_print(i8* %54)
  %55 = load i8*, i8** %built.addr, align 8
  %56 = bitcast i8* %55 to i64*
  %57 = load i64, i64* %56, align 8
  %58 = trunc i64 %57 to i32
  %59 = icmp sgt i32 %58, 0
  br i1 %59, label %cond.true.2, label %cond.false.2

cond.true.2:
  %60 = load i8*, i8** %built.addr, align 8
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %61 = phi i8* [ %60, %cond.true.2 ], [ null, %cond.false.2 ]
  store i8* %61, i8** %other.addr, align 8
  %62 = getelementptr inbounds i8, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i64 8
  %63 = load i8*, i8** %other.addr, align 8
  %64 = icmp eq i8* %63, null
  br i1 %64, label %ffi.join, label %ffi.some

ffi.some:
  %65 = getelementptr inbounds i8, i8* %63, i64 8
  %66 = bitcast i8* %63 to i64*
  %67 = load i64, i64* %66, align 8
  %68 = call i1 @nish.ffi.nul(i8* %65, i64 %67)
  br i1 %68, label %ffi.nul.3, label %ffi.ok.3

ffi.nul.3:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.11 to i8*))
  unreachable

ffi.ok.3:
  %69 = getelementptr inbounds i8, i8* %63, i64 8
  br label %ffi.join

ffi.join:
  %70 = phi i8* [ null, %cond.end.2 ], [ %69, %ffi.ok.3 ]
  %71 = call i32 @strcmp(i8* %62, i8* %70)
  %72 = call i8* @nish_str_from_i32(i32 %71)
  call void @nish_print(i8* %72)
  %73 = getelementptr inbounds i8, i8* bitcast ({ i64, [16 x i8] }* @.str.12 to i8*), i64 8
  %74 = call i32 @puts(i8* %73)
  %75 = load i8*, i8** %built.addr, align 8
  %76 = getelementptr inbounds i8, i8* %75, i64 8
  %77 = bitcast i8* %75 to i64*
  %78 = load i64, i64* %77, align 8
  %79 = call i1 @nish.ffi.nul(i8* %76, i64 %78)
  br i1 %79, label %ffi.nul.4, label %ffi.ok.4

ffi.nul.4:
  call void @nish_panic(i8* bitcast ({ i64, [85 x i8] }* @.str.13 to i8*))
  unreachable

ffi.ok.4:
  %80 = getelementptr inbounds i8, i8* %75, i64 8
  %81 = call i32 @puts(i8* %80)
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
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
