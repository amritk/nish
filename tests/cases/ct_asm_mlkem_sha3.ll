%struct.nish_array = type { i64, i64, i8* }

define noundef i64 @sha3RoundConstant(i32 noundef %round) #0 {
entry:
  switch i32 %round, label %sw.default [
    i32 0, label %sw.case
    i32 1, label %sw.case.1
    i32 2, label %sw.case.2
    i32 3, label %sw.case.3
    i32 4, label %sw.case.4
    i32 5, label %sw.case.5
    i32 6, label %sw.case.6
    i32 7, label %sw.case.7
    i32 8, label %sw.case.8
    i32 9, label %sw.case.9
    i32 10, label %sw.case.10
    i32 11, label %sw.case.11
    i32 12, label %sw.case.12
    i32 13, label %sw.case.13
    i32 14, label %sw.case.14
    i32 15, label %sw.case.15
    i32 16, label %sw.case.16
    i32 17, label %sw.case.17
    i32 18, label %sw.case.18
    i32 19, label %sw.case.19
    i32 20, label %sw.case.20
    i32 21, label %sw.case.21
    i32 22, label %sw.case.22
    i32 23, label %sw.case.23
  ]

sw.case:
  ret i64 1

sw.case.1:
  ret i64 32898

sw.case.2:
  %0 = sext i32 1 to i64
  %1 = shl i64 %0, 63
  %2 = or i64 %1, 32906
  ret i64 %2

sw.case.3:
  %3 = sext i32 1 to i64
  %4 = shl i64 %3, 63
  %5 = or i64 %4, 2147516416
  ret i64 %5

sw.case.4:
  ret i64 32907

sw.case.5:
  ret i64 2147483649

sw.case.6:
  %6 = sext i32 1 to i64
  %7 = shl i64 %6, 63
  %8 = or i64 %7, 2147516545
  ret i64 %8

sw.case.7:
  %9 = sext i32 1 to i64
  %10 = shl i64 %9, 63
  %11 = or i64 %10, 32777
  ret i64 %11

sw.case.8:
  ret i64 138

sw.case.9:
  ret i64 136

sw.case.10:
  ret i64 2147516425

sw.case.11:
  ret i64 2147483658

sw.case.12:
  ret i64 2147516555

sw.case.13:
  %12 = sext i32 1 to i64
  %13 = shl i64 %12, 63
  %14 = or i64 %13, 139
  ret i64 %14

sw.case.14:
  %15 = sext i32 1 to i64
  %16 = shl i64 %15, 63
  %17 = or i64 %16, 32905
  ret i64 %17

sw.case.15:
  %18 = sext i32 1 to i64
  %19 = shl i64 %18, 63
  %20 = or i64 %19, 32771
  ret i64 %20

sw.case.16:
  %21 = sext i32 1 to i64
  %22 = shl i64 %21, 63
  %23 = or i64 %22, 32770
  ret i64 %23

sw.case.17:
  %24 = sext i32 1 to i64
  %25 = shl i64 %24, 63
  %26 = or i64 %25, 128
  ret i64 %26

sw.case.18:
  ret i64 32778

sw.case.19:
  %27 = sext i32 1 to i64
  %28 = shl i64 %27, 63
  %29 = or i64 %28, 2147483658
  ret i64 %29

sw.case.20:
  %30 = sext i32 1 to i64
  %31 = shl i64 %30, 63
  %32 = or i64 %31, 2147516545
  ret i64 %32

sw.case.21:
  %33 = sext i32 1 to i64
  %34 = shl i64 %33, 63
  %35 = or i64 %34, 32896
  ret i64 %35

sw.case.22:
  ret i64 2147483649

sw.case.23:
  %36 = sext i32 1 to i64
  %37 = shl i64 %36, 63
  %38 = or i64 %37, 2147516424
  ret i64 %38

sw.default:
  ret i64 0
}

define void @sha3Permute(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %lanes) #1 {
entry:
  %a0.addr = alloca i64, align 8
  %a1.addr = alloca i64, align 8
  %a2.addr = alloca i64, align 8
  %a3.addr = alloca i64, align 8
  %a4.addr = alloca i64, align 8
  %a5.addr = alloca i64, align 8
  %a6.addr = alloca i64, align 8
  %a7.addr = alloca i64, align 8
  %a8.addr = alloca i64, align 8
  %a9.addr = alloca i64, align 8
  %a10.addr = alloca i64, align 8
  %a11.addr = alloca i64, align 8
  %a12.addr = alloca i64, align 8
  %a13.addr = alloca i64, align 8
  %a14.addr = alloca i64, align 8
  %a15.addr = alloca i64, align 8
  %a16.addr = alloca i64, align 8
  %a17.addr = alloca i64, align 8
  %a18.addr = alloca i64, align 8
  %a19.addr = alloca i64, align 8
  %a20.addr = alloca i64, align 8
  %a21.addr = alloca i64, align 8
  %a22.addr = alloca i64, align 8
  %a23.addr = alloca i64, align 8
  %a24.addr = alloca i64, align 8
  %round.addr = alloca i32, align 4
  %c0.addr = alloca i64, align 8
  %c1.addr = alloca i64, align 8
  %c2.addr = alloca i64, align 8
  %c3.addr = alloca i64, align 8
  %c4.addr = alloca i64, align 8
  %d0.addr = alloca i64, align 8
  %d1.addr = alloca i64, align 8
  %d2.addr = alloca i64, align 8
  %d3.addr = alloca i64, align 8
  %d4.addr = alloca i64, align 8
  %b0.addr = alloca i64, align 8
  %t5.addr = alloca i64, align 8
  %b16.addr = alloca i64, align 8
  %t10.addr = alloca i64, align 8
  %b7.addr = alloca i64, align 8
  %t15.addr = alloca i64, align 8
  %b23.addr = alloca i64, align 8
  %t20.addr = alloca i64, align 8
  %b14.addr = alloca i64, align 8
  %t1.addr = alloca i64, align 8
  %b10.addr = alloca i64, align 8
  %t6.addr = alloca i64, align 8
  %b1.addr = alloca i64, align 8
  %t11.addr = alloca i64, align 8
  %b17.addr = alloca i64, align 8
  %t16.addr = alloca i64, align 8
  %b8.addr = alloca i64, align 8
  %t21.addr = alloca i64, align 8
  %b24.addr = alloca i64, align 8
  %t2.addr = alloca i64, align 8
  %b20.addr = alloca i64, align 8
  %t7.addr = alloca i64, align 8
  %b11.addr = alloca i64, align 8
  %t12.addr = alloca i64, align 8
  %b2.addr = alloca i64, align 8
  %t17.addr = alloca i64, align 8
  %b18.addr = alloca i64, align 8
  %t22.addr = alloca i64, align 8
  %b9.addr = alloca i64, align 8
  %t3.addr = alloca i64, align 8
  %b5.addr = alloca i64, align 8
  %t8.addr = alloca i64, align 8
  %b21.addr = alloca i64, align 8
  %t13.addr = alloca i64, align 8
  %b12.addr = alloca i64, align 8
  %t18.addr = alloca i64, align 8
  %b3.addr = alloca i64, align 8
  %t23.addr = alloca i64, align 8
  %b19.addr = alloca i64, align 8
  %t4.addr = alloca i64, align 8
  %b15.addr = alloca i64, align 8
  %t9.addr = alloca i64, align 8
  %b6.addr = alloca i64, align 8
  %t14.addr = alloca i64, align 8
  %b22.addr = alloca i64, align 8
  %t19.addr = alloca i64, align 8
  %b13.addr = alloca i64, align 8
  %t24.addr = alloca i64, align 8
  %b4.addr = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = icmp sge i32 %2, 25
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i64*
  %7 = getelementptr inbounds i64, i64* %6, i64 0
  %8 = load i64, i64* %7, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %8, i64* %a0.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast i8* %10 to i64*
  %12 = getelementptr inbounds i64, i64* %11, i64 1
  %13 = load i64, i64* %12, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %13, i64* %a1.addr, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast i8* %15 to i64*
  %17 = getelementptr inbounds i64, i64* %16, i64 2
  %18 = load i64, i64* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %18, i64* %a2.addr, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = bitcast i8* %20 to i64*
  %22 = getelementptr inbounds i64, i64* %21, i64 3
  %23 = load i64, i64* %22, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %23, i64* %a3.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = bitcast i8* %25 to i64*
  %27 = getelementptr inbounds i64, i64* %26, i64 4
  %28 = load i64, i64* %27, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %28, i64* %a4.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = bitcast i8* %30 to i64*
  %32 = getelementptr inbounds i64, i64* %31, i64 5
  %33 = load i64, i64* %32, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %33, i64* %a5.addr, align 8
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to i64*
  %37 = getelementptr inbounds i64, i64* %36, i64 6
  %38 = load i64, i64* %37, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %38, i64* %a6.addr, align 8
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %41 = bitcast i8* %40 to i64*
  %42 = getelementptr inbounds i64, i64* %41, i64 7
  %43 = load i64, i64* %42, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %43, i64* %a7.addr, align 8
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %46 = bitcast i8* %45 to i64*
  %47 = getelementptr inbounds i64, i64* %46, i64 8
  %48 = load i64, i64* %47, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %48, i64* %a8.addr, align 8
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %50 = load i8*, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %51 = bitcast i8* %50 to i64*
  %52 = getelementptr inbounds i64, i64* %51, i64 9
  %53 = load i64, i64* %52, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %53, i64* %a9.addr, align 8
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %56 = bitcast i8* %55 to i64*
  %57 = getelementptr inbounds i64, i64* %56, i64 10
  %58 = load i64, i64* %57, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %58, i64* %a10.addr, align 8
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %61 = bitcast i8* %60 to i64*
  %62 = getelementptr inbounds i64, i64* %61, i64 11
  %63 = load i64, i64* %62, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %63, i64* %a11.addr, align 8
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %65 = load i8*, i8** %64, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %66 = bitcast i8* %65 to i64*
  %67 = getelementptr inbounds i64, i64* %66, i64 12
  %68 = load i64, i64* %67, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %68, i64* %a12.addr, align 8
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %71 = bitcast i8* %70 to i64*
  %72 = getelementptr inbounds i64, i64* %71, i64 13
  %73 = load i64, i64* %72, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %73, i64* %a13.addr, align 8
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %75 = load i8*, i8** %74, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %76 = bitcast i8* %75 to i64*
  %77 = getelementptr inbounds i64, i64* %76, i64 14
  %78 = load i64, i64* %77, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %78, i64* %a14.addr, align 8
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %80 = load i8*, i8** %79, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %81 = bitcast i8* %80 to i64*
  %82 = getelementptr inbounds i64, i64* %81, i64 15
  %83 = load i64, i64* %82, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %83, i64* %a15.addr, align 8
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %85 = load i8*, i8** %84, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %86 = bitcast i8* %85 to i64*
  %87 = getelementptr inbounds i64, i64* %86, i64 16
  %88 = load i64, i64* %87, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %88, i64* %a16.addr, align 8
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %90 = load i8*, i8** %89, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %91 = bitcast i8* %90 to i64*
  %92 = getelementptr inbounds i64, i64* %91, i64 17
  %93 = load i64, i64* %92, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %93, i64* %a17.addr, align 8
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %95 = load i8*, i8** %94, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %96 = bitcast i8* %95 to i64*
  %97 = getelementptr inbounds i64, i64* %96, i64 18
  %98 = load i64, i64* %97, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %98, i64* %a18.addr, align 8
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %100 = load i8*, i8** %99, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %101 = bitcast i8* %100 to i64*
  %102 = getelementptr inbounds i64, i64* %101, i64 19
  %103 = load i64, i64* %102, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %103, i64* %a19.addr, align 8
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %105 = load i8*, i8** %104, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %106 = bitcast i8* %105 to i64*
  %107 = getelementptr inbounds i64, i64* %106, i64 20
  %108 = load i64, i64* %107, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %108, i64* %a20.addr, align 8
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %110 = load i8*, i8** %109, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %111 = bitcast i8* %110 to i64*
  %112 = getelementptr inbounds i64, i64* %111, i64 21
  %113 = load i64, i64* %112, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %113, i64* %a21.addr, align 8
  %114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %115 = load i8*, i8** %114, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %116 = bitcast i8* %115 to i64*
  %117 = getelementptr inbounds i64, i64* %116, i64 22
  %118 = load i64, i64* %117, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %118, i64* %a22.addr, align 8
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %120 = load i8*, i8** %119, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %121 = bitcast i8* %120 to i64*
  %122 = getelementptr inbounds i64, i64* %121, i64 23
  %123 = load i64, i64* %122, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %123, i64* %a23.addr, align 8
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %125 = load i8*, i8** %124, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %126 = bitcast i8* %125 to i64*
  %127 = getelementptr inbounds i64, i64* %126, i64 24
  %128 = load i64, i64* %127, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i64 %128, i64* %a24.addr, align 8
  store i32 0, i32* %round.addr, align 4
  br label %for.cond

for.cond:
  %129 = load i32, i32* %round.addr, align 4
  %130 = icmp slt i32 %129, 24
  br i1 %130, label %for.body, label %for.end

for.body:
  %131 = load i64, i64* %a0.addr, align 8
  %132 = load i64, i64* %a5.addr, align 8
  %133 = xor i64 %131, %132
  %134 = load i64, i64* %a10.addr, align 8
  %135 = xor i64 %133, %134
  %136 = load i64, i64* %a15.addr, align 8
  %137 = xor i64 %135, %136
  %138 = load i64, i64* %a20.addr, align 8
  %139 = xor i64 %137, %138
  store i64 %139, i64* %c0.addr, align 8
  %140 = load i64, i64* %a1.addr, align 8
  %141 = load i64, i64* %a6.addr, align 8
  %142 = xor i64 %140, %141
  %143 = load i64, i64* %a11.addr, align 8
  %144 = xor i64 %142, %143
  %145 = load i64, i64* %a16.addr, align 8
  %146 = xor i64 %144, %145
  %147 = load i64, i64* %a21.addr, align 8
  %148 = xor i64 %146, %147
  store i64 %148, i64* %c1.addr, align 8
  %149 = load i64, i64* %a2.addr, align 8
  %150 = load i64, i64* %a7.addr, align 8
  %151 = xor i64 %149, %150
  %152 = load i64, i64* %a12.addr, align 8
  %153 = xor i64 %151, %152
  %154 = load i64, i64* %a17.addr, align 8
  %155 = xor i64 %153, %154
  %156 = load i64, i64* %a22.addr, align 8
  %157 = xor i64 %155, %156
  store i64 %157, i64* %c2.addr, align 8
  %158 = load i64, i64* %a3.addr, align 8
  %159 = load i64, i64* %a8.addr, align 8
  %160 = xor i64 %158, %159
  %161 = load i64, i64* %a13.addr, align 8
  %162 = xor i64 %160, %161
  %163 = load i64, i64* %a18.addr, align 8
  %164 = xor i64 %162, %163
  %165 = load i64, i64* %a23.addr, align 8
  %166 = xor i64 %164, %165
  store i64 %166, i64* %c3.addr, align 8
  %167 = load i64, i64* %a4.addr, align 8
  %168 = load i64, i64* %a9.addr, align 8
  %169 = xor i64 %167, %168
  %170 = load i64, i64* %a14.addr, align 8
  %171 = xor i64 %169, %170
  %172 = load i64, i64* %a19.addr, align 8
  %173 = xor i64 %171, %172
  %174 = load i64, i64* %a24.addr, align 8
  %175 = xor i64 %173, %174
  store i64 %175, i64* %c4.addr, align 8
  %176 = load i64, i64* %c4.addr, align 8
  %177 = load i64, i64* %c1.addr, align 8
  %178 = shl i64 %177, 1
  %179 = load i64, i64* %c1.addr, align 8
  %180 = lshr i64 %179, 63
  %181 = or i64 %178, %180
  %182 = xor i64 %176, %181
  store i64 %182, i64* %d0.addr, align 8
  %183 = load i64, i64* %c0.addr, align 8
  %184 = load i64, i64* %c2.addr, align 8
  %185 = shl i64 %184, 1
  %186 = load i64, i64* %c2.addr, align 8
  %187 = lshr i64 %186, 63
  %188 = or i64 %185, %187
  %189 = xor i64 %183, %188
  store i64 %189, i64* %d1.addr, align 8
  %190 = load i64, i64* %c1.addr, align 8
  %191 = load i64, i64* %c3.addr, align 8
  %192 = shl i64 %191, 1
  %193 = load i64, i64* %c3.addr, align 8
  %194 = lshr i64 %193, 63
  %195 = or i64 %192, %194
  %196 = xor i64 %190, %195
  store i64 %196, i64* %d2.addr, align 8
  %197 = load i64, i64* %c2.addr, align 8
  %198 = load i64, i64* %c4.addr, align 8
  %199 = shl i64 %198, 1
  %200 = load i64, i64* %c4.addr, align 8
  %201 = lshr i64 %200, 63
  %202 = or i64 %199, %201
  %203 = xor i64 %197, %202
  store i64 %203, i64* %d3.addr, align 8
  %204 = load i64, i64* %c3.addr, align 8
  %205 = load i64, i64* %c0.addr, align 8
  %206 = shl i64 %205, 1
  %207 = load i64, i64* %c0.addr, align 8
  %208 = lshr i64 %207, 63
  %209 = or i64 %206, %208
  %210 = xor i64 %204, %209
  store i64 %210, i64* %d4.addr, align 8
  %211 = load i64, i64* %a0.addr, align 8
  %212 = load i64, i64* %d0.addr, align 8
  %213 = xor i64 %211, %212
  store i64 %213, i64* %b0.addr, align 8
  %214 = load i64, i64* %a5.addr, align 8
  %215 = load i64, i64* %d0.addr, align 8
  %216 = xor i64 %214, %215
  store i64 %216, i64* %t5.addr, align 8
  %217 = load i64, i64* %t5.addr, align 8
  %218 = shl i64 %217, 36
  %219 = load i64, i64* %t5.addr, align 8
  %220 = lshr i64 %219, 28
  %221 = or i64 %218, %220
  store i64 %221, i64* %b16.addr, align 8
  %222 = load i64, i64* %a10.addr, align 8
  %223 = load i64, i64* %d0.addr, align 8
  %224 = xor i64 %222, %223
  store i64 %224, i64* %t10.addr, align 8
  %225 = load i64, i64* %t10.addr, align 8
  %226 = shl i64 %225, 3
  %227 = load i64, i64* %t10.addr, align 8
  %228 = lshr i64 %227, 61
  %229 = or i64 %226, %228
  store i64 %229, i64* %b7.addr, align 8
  %230 = load i64, i64* %a15.addr, align 8
  %231 = load i64, i64* %d0.addr, align 8
  %232 = xor i64 %230, %231
  store i64 %232, i64* %t15.addr, align 8
  %233 = load i64, i64* %t15.addr, align 8
  %234 = shl i64 %233, 41
  %235 = load i64, i64* %t15.addr, align 8
  %236 = lshr i64 %235, 23
  %237 = or i64 %234, %236
  store i64 %237, i64* %b23.addr, align 8
  %238 = load i64, i64* %a20.addr, align 8
  %239 = load i64, i64* %d0.addr, align 8
  %240 = xor i64 %238, %239
  store i64 %240, i64* %t20.addr, align 8
  %241 = load i64, i64* %t20.addr, align 8
  %242 = shl i64 %241, 18
  %243 = load i64, i64* %t20.addr, align 8
  %244 = lshr i64 %243, 46
  %245 = or i64 %242, %244
  store i64 %245, i64* %b14.addr, align 8
  %246 = load i64, i64* %a1.addr, align 8
  %247 = load i64, i64* %d1.addr, align 8
  %248 = xor i64 %246, %247
  store i64 %248, i64* %t1.addr, align 8
  %249 = load i64, i64* %t1.addr, align 8
  %250 = shl i64 %249, 1
  %251 = load i64, i64* %t1.addr, align 8
  %252 = lshr i64 %251, 63
  %253 = or i64 %250, %252
  store i64 %253, i64* %b10.addr, align 8
  %254 = load i64, i64* %a6.addr, align 8
  %255 = load i64, i64* %d1.addr, align 8
  %256 = xor i64 %254, %255
  store i64 %256, i64* %t6.addr, align 8
  %257 = load i64, i64* %t6.addr, align 8
  %258 = shl i64 %257, 44
  %259 = load i64, i64* %t6.addr, align 8
  %260 = lshr i64 %259, 20
  %261 = or i64 %258, %260
  store i64 %261, i64* %b1.addr, align 8
  %262 = load i64, i64* %a11.addr, align 8
  %263 = load i64, i64* %d1.addr, align 8
  %264 = xor i64 %262, %263
  store i64 %264, i64* %t11.addr, align 8
  %265 = load i64, i64* %t11.addr, align 8
  %266 = shl i64 %265, 10
  %267 = load i64, i64* %t11.addr, align 8
  %268 = lshr i64 %267, 54
  %269 = or i64 %266, %268
  store i64 %269, i64* %b17.addr, align 8
  %270 = load i64, i64* %a16.addr, align 8
  %271 = load i64, i64* %d1.addr, align 8
  %272 = xor i64 %270, %271
  store i64 %272, i64* %t16.addr, align 8
  %273 = load i64, i64* %t16.addr, align 8
  %274 = shl i64 %273, 45
  %275 = load i64, i64* %t16.addr, align 8
  %276 = lshr i64 %275, 19
  %277 = or i64 %274, %276
  store i64 %277, i64* %b8.addr, align 8
  %278 = load i64, i64* %a21.addr, align 8
  %279 = load i64, i64* %d1.addr, align 8
  %280 = xor i64 %278, %279
  store i64 %280, i64* %t21.addr, align 8
  %281 = load i64, i64* %t21.addr, align 8
  %282 = shl i64 %281, 2
  %283 = load i64, i64* %t21.addr, align 8
  %284 = lshr i64 %283, 62
  %285 = or i64 %282, %284
  store i64 %285, i64* %b24.addr, align 8
  %286 = load i64, i64* %a2.addr, align 8
  %287 = load i64, i64* %d2.addr, align 8
  %288 = xor i64 %286, %287
  store i64 %288, i64* %t2.addr, align 8
  %289 = load i64, i64* %t2.addr, align 8
  %290 = shl i64 %289, 62
  %291 = load i64, i64* %t2.addr, align 8
  %292 = lshr i64 %291, 2
  %293 = or i64 %290, %292
  store i64 %293, i64* %b20.addr, align 8
  %294 = load i64, i64* %a7.addr, align 8
  %295 = load i64, i64* %d2.addr, align 8
  %296 = xor i64 %294, %295
  store i64 %296, i64* %t7.addr, align 8
  %297 = load i64, i64* %t7.addr, align 8
  %298 = shl i64 %297, 6
  %299 = load i64, i64* %t7.addr, align 8
  %300 = lshr i64 %299, 58
  %301 = or i64 %298, %300
  store i64 %301, i64* %b11.addr, align 8
  %302 = load i64, i64* %a12.addr, align 8
  %303 = load i64, i64* %d2.addr, align 8
  %304 = xor i64 %302, %303
  store i64 %304, i64* %t12.addr, align 8
  %305 = load i64, i64* %t12.addr, align 8
  %306 = shl i64 %305, 43
  %307 = load i64, i64* %t12.addr, align 8
  %308 = lshr i64 %307, 21
  %309 = or i64 %306, %308
  store i64 %309, i64* %b2.addr, align 8
  %310 = load i64, i64* %a17.addr, align 8
  %311 = load i64, i64* %d2.addr, align 8
  %312 = xor i64 %310, %311
  store i64 %312, i64* %t17.addr, align 8
  %313 = load i64, i64* %t17.addr, align 8
  %314 = shl i64 %313, 15
  %315 = load i64, i64* %t17.addr, align 8
  %316 = lshr i64 %315, 49
  %317 = or i64 %314, %316
  store i64 %317, i64* %b18.addr, align 8
  %318 = load i64, i64* %a22.addr, align 8
  %319 = load i64, i64* %d2.addr, align 8
  %320 = xor i64 %318, %319
  store i64 %320, i64* %t22.addr, align 8
  %321 = load i64, i64* %t22.addr, align 8
  %322 = shl i64 %321, 61
  %323 = load i64, i64* %t22.addr, align 8
  %324 = lshr i64 %323, 3
  %325 = or i64 %322, %324
  store i64 %325, i64* %b9.addr, align 8
  %326 = load i64, i64* %a3.addr, align 8
  %327 = load i64, i64* %d3.addr, align 8
  %328 = xor i64 %326, %327
  store i64 %328, i64* %t3.addr, align 8
  %329 = load i64, i64* %t3.addr, align 8
  %330 = shl i64 %329, 28
  %331 = load i64, i64* %t3.addr, align 8
  %332 = lshr i64 %331, 36
  %333 = or i64 %330, %332
  store i64 %333, i64* %b5.addr, align 8
  %334 = load i64, i64* %a8.addr, align 8
  %335 = load i64, i64* %d3.addr, align 8
  %336 = xor i64 %334, %335
  store i64 %336, i64* %t8.addr, align 8
  %337 = load i64, i64* %t8.addr, align 8
  %338 = shl i64 %337, 55
  %339 = load i64, i64* %t8.addr, align 8
  %340 = lshr i64 %339, 9
  %341 = or i64 %338, %340
  store i64 %341, i64* %b21.addr, align 8
  %342 = load i64, i64* %a13.addr, align 8
  %343 = load i64, i64* %d3.addr, align 8
  %344 = xor i64 %342, %343
  store i64 %344, i64* %t13.addr, align 8
  %345 = load i64, i64* %t13.addr, align 8
  %346 = shl i64 %345, 25
  %347 = load i64, i64* %t13.addr, align 8
  %348 = lshr i64 %347, 39
  %349 = or i64 %346, %348
  store i64 %349, i64* %b12.addr, align 8
  %350 = load i64, i64* %a18.addr, align 8
  %351 = load i64, i64* %d3.addr, align 8
  %352 = xor i64 %350, %351
  store i64 %352, i64* %t18.addr, align 8
  %353 = load i64, i64* %t18.addr, align 8
  %354 = shl i64 %353, 21
  %355 = load i64, i64* %t18.addr, align 8
  %356 = lshr i64 %355, 43
  %357 = or i64 %354, %356
  store i64 %357, i64* %b3.addr, align 8
  %358 = load i64, i64* %a23.addr, align 8
  %359 = load i64, i64* %d3.addr, align 8
  %360 = xor i64 %358, %359
  store i64 %360, i64* %t23.addr, align 8
  %361 = load i64, i64* %t23.addr, align 8
  %362 = shl i64 %361, 56
  %363 = load i64, i64* %t23.addr, align 8
  %364 = lshr i64 %363, 8
  %365 = or i64 %362, %364
  store i64 %365, i64* %b19.addr, align 8
  %366 = load i64, i64* %a4.addr, align 8
  %367 = load i64, i64* %d4.addr, align 8
  %368 = xor i64 %366, %367
  store i64 %368, i64* %t4.addr, align 8
  %369 = load i64, i64* %t4.addr, align 8
  %370 = shl i64 %369, 27
  %371 = load i64, i64* %t4.addr, align 8
  %372 = lshr i64 %371, 37
  %373 = or i64 %370, %372
  store i64 %373, i64* %b15.addr, align 8
  %374 = load i64, i64* %a9.addr, align 8
  %375 = load i64, i64* %d4.addr, align 8
  %376 = xor i64 %374, %375
  store i64 %376, i64* %t9.addr, align 8
  %377 = load i64, i64* %t9.addr, align 8
  %378 = shl i64 %377, 20
  %379 = load i64, i64* %t9.addr, align 8
  %380 = lshr i64 %379, 44
  %381 = or i64 %378, %380
  store i64 %381, i64* %b6.addr, align 8
  %382 = load i64, i64* %a14.addr, align 8
  %383 = load i64, i64* %d4.addr, align 8
  %384 = xor i64 %382, %383
  store i64 %384, i64* %t14.addr, align 8
  %385 = load i64, i64* %t14.addr, align 8
  %386 = shl i64 %385, 39
  %387 = load i64, i64* %t14.addr, align 8
  %388 = lshr i64 %387, 25
  %389 = or i64 %386, %388
  store i64 %389, i64* %b22.addr, align 8
  %390 = load i64, i64* %a19.addr, align 8
  %391 = load i64, i64* %d4.addr, align 8
  %392 = xor i64 %390, %391
  store i64 %392, i64* %t19.addr, align 8
  %393 = load i64, i64* %t19.addr, align 8
  %394 = shl i64 %393, 8
  %395 = load i64, i64* %t19.addr, align 8
  %396 = lshr i64 %395, 56
  %397 = or i64 %394, %396
  store i64 %397, i64* %b13.addr, align 8
  %398 = load i64, i64* %a24.addr, align 8
  %399 = load i64, i64* %d4.addr, align 8
  %400 = xor i64 %398, %399
  store i64 %400, i64* %t24.addr, align 8
  %401 = load i64, i64* %t24.addr, align 8
  %402 = shl i64 %401, 14
  %403 = load i64, i64* %t24.addr, align 8
  %404 = lshr i64 %403, 50
  %405 = or i64 %402, %404
  store i64 %405, i64* %b4.addr, align 8
  %406 = load i64, i64* %b0.addr, align 8
  %407 = load i64, i64* %b1.addr, align 8
  %408 = xor i64 %407, -1
  %409 = load i64, i64* %b2.addr, align 8
  %410 = and i64 %408, %409
  %411 = xor i64 %406, %410
  %412 = load i32, i32* %round.addr, align 4
  %413 = call i64 @sha3RoundConstant(i32 %412)
  %414 = xor i64 %411, %413
  store i64 %414, i64* %a0.addr, align 8
  %415 = load i64, i64* %b1.addr, align 8
  %416 = load i64, i64* %b2.addr, align 8
  %417 = xor i64 %416, -1
  %418 = load i64, i64* %b3.addr, align 8
  %419 = and i64 %417, %418
  %420 = xor i64 %415, %419
  store i64 %420, i64* %a1.addr, align 8
  %421 = load i64, i64* %b2.addr, align 8
  %422 = load i64, i64* %b3.addr, align 8
  %423 = xor i64 %422, -1
  %424 = load i64, i64* %b4.addr, align 8
  %425 = and i64 %423, %424
  %426 = xor i64 %421, %425
  store i64 %426, i64* %a2.addr, align 8
  %427 = load i64, i64* %b3.addr, align 8
  %428 = load i64, i64* %b4.addr, align 8
  %429 = xor i64 %428, -1
  %430 = load i64, i64* %b0.addr, align 8
  %431 = and i64 %429, %430
  %432 = xor i64 %427, %431
  store i64 %432, i64* %a3.addr, align 8
  %433 = load i64, i64* %b4.addr, align 8
  %434 = load i64, i64* %b0.addr, align 8
  %435 = xor i64 %434, -1
  %436 = load i64, i64* %b1.addr, align 8
  %437 = and i64 %435, %436
  %438 = xor i64 %433, %437
  store i64 %438, i64* %a4.addr, align 8
  %439 = load i64, i64* %b5.addr, align 8
  %440 = load i64, i64* %b6.addr, align 8
  %441 = xor i64 %440, -1
  %442 = load i64, i64* %b7.addr, align 8
  %443 = and i64 %441, %442
  %444 = xor i64 %439, %443
  store i64 %444, i64* %a5.addr, align 8
  %445 = load i64, i64* %b6.addr, align 8
  %446 = load i64, i64* %b7.addr, align 8
  %447 = xor i64 %446, -1
  %448 = load i64, i64* %b8.addr, align 8
  %449 = and i64 %447, %448
  %450 = xor i64 %445, %449
  store i64 %450, i64* %a6.addr, align 8
  %451 = load i64, i64* %b7.addr, align 8
  %452 = load i64, i64* %b8.addr, align 8
  %453 = xor i64 %452, -1
  %454 = load i64, i64* %b9.addr, align 8
  %455 = and i64 %453, %454
  %456 = xor i64 %451, %455
  store i64 %456, i64* %a7.addr, align 8
  %457 = load i64, i64* %b8.addr, align 8
  %458 = load i64, i64* %b9.addr, align 8
  %459 = xor i64 %458, -1
  %460 = load i64, i64* %b5.addr, align 8
  %461 = and i64 %459, %460
  %462 = xor i64 %457, %461
  store i64 %462, i64* %a8.addr, align 8
  %463 = load i64, i64* %b9.addr, align 8
  %464 = load i64, i64* %b5.addr, align 8
  %465 = xor i64 %464, -1
  %466 = load i64, i64* %b6.addr, align 8
  %467 = and i64 %465, %466
  %468 = xor i64 %463, %467
  store i64 %468, i64* %a9.addr, align 8
  %469 = load i64, i64* %b10.addr, align 8
  %470 = load i64, i64* %b11.addr, align 8
  %471 = xor i64 %470, -1
  %472 = load i64, i64* %b12.addr, align 8
  %473 = and i64 %471, %472
  %474 = xor i64 %469, %473
  store i64 %474, i64* %a10.addr, align 8
  %475 = load i64, i64* %b11.addr, align 8
  %476 = load i64, i64* %b12.addr, align 8
  %477 = xor i64 %476, -1
  %478 = load i64, i64* %b13.addr, align 8
  %479 = and i64 %477, %478
  %480 = xor i64 %475, %479
  store i64 %480, i64* %a11.addr, align 8
  %481 = load i64, i64* %b12.addr, align 8
  %482 = load i64, i64* %b13.addr, align 8
  %483 = xor i64 %482, -1
  %484 = load i64, i64* %b14.addr, align 8
  %485 = and i64 %483, %484
  %486 = xor i64 %481, %485
  store i64 %486, i64* %a12.addr, align 8
  %487 = load i64, i64* %b13.addr, align 8
  %488 = load i64, i64* %b14.addr, align 8
  %489 = xor i64 %488, -1
  %490 = load i64, i64* %b10.addr, align 8
  %491 = and i64 %489, %490
  %492 = xor i64 %487, %491
  store i64 %492, i64* %a13.addr, align 8
  %493 = load i64, i64* %b14.addr, align 8
  %494 = load i64, i64* %b10.addr, align 8
  %495 = xor i64 %494, -1
  %496 = load i64, i64* %b11.addr, align 8
  %497 = and i64 %495, %496
  %498 = xor i64 %493, %497
  store i64 %498, i64* %a14.addr, align 8
  %499 = load i64, i64* %b15.addr, align 8
  %500 = load i64, i64* %b16.addr, align 8
  %501 = xor i64 %500, -1
  %502 = load i64, i64* %b17.addr, align 8
  %503 = and i64 %501, %502
  %504 = xor i64 %499, %503
  store i64 %504, i64* %a15.addr, align 8
  %505 = load i64, i64* %b16.addr, align 8
  %506 = load i64, i64* %b17.addr, align 8
  %507 = xor i64 %506, -1
  %508 = load i64, i64* %b18.addr, align 8
  %509 = and i64 %507, %508
  %510 = xor i64 %505, %509
  store i64 %510, i64* %a16.addr, align 8
  %511 = load i64, i64* %b17.addr, align 8
  %512 = load i64, i64* %b18.addr, align 8
  %513 = xor i64 %512, -1
  %514 = load i64, i64* %b19.addr, align 8
  %515 = and i64 %513, %514
  %516 = xor i64 %511, %515
  store i64 %516, i64* %a17.addr, align 8
  %517 = load i64, i64* %b18.addr, align 8
  %518 = load i64, i64* %b19.addr, align 8
  %519 = xor i64 %518, -1
  %520 = load i64, i64* %b15.addr, align 8
  %521 = and i64 %519, %520
  %522 = xor i64 %517, %521
  store i64 %522, i64* %a18.addr, align 8
  %523 = load i64, i64* %b19.addr, align 8
  %524 = load i64, i64* %b15.addr, align 8
  %525 = xor i64 %524, -1
  %526 = load i64, i64* %b16.addr, align 8
  %527 = and i64 %525, %526
  %528 = xor i64 %523, %527
  store i64 %528, i64* %a19.addr, align 8
  %529 = load i64, i64* %b20.addr, align 8
  %530 = load i64, i64* %b21.addr, align 8
  %531 = xor i64 %530, -1
  %532 = load i64, i64* %b22.addr, align 8
  %533 = and i64 %531, %532
  %534 = xor i64 %529, %533
  store i64 %534, i64* %a20.addr, align 8
  %535 = load i64, i64* %b21.addr, align 8
  %536 = load i64, i64* %b22.addr, align 8
  %537 = xor i64 %536, -1
  %538 = load i64, i64* %b23.addr, align 8
  %539 = and i64 %537, %538
  %540 = xor i64 %535, %539
  store i64 %540, i64* %a21.addr, align 8
  %541 = load i64, i64* %b22.addr, align 8
  %542 = load i64, i64* %b23.addr, align 8
  %543 = xor i64 %542, -1
  %544 = load i64, i64* %b24.addr, align 8
  %545 = and i64 %543, %544
  %546 = xor i64 %541, %545
  store i64 %546, i64* %a22.addr, align 8
  %547 = load i64, i64* %b23.addr, align 8
  %548 = load i64, i64* %b24.addr, align 8
  %549 = xor i64 %548, -1
  %550 = load i64, i64* %b20.addr, align 8
  %551 = and i64 %549, %550
  %552 = xor i64 %547, %551
  store i64 %552, i64* %a23.addr, align 8
  %553 = load i64, i64* %b24.addr, align 8
  %554 = load i64, i64* %b20.addr, align 8
  %555 = xor i64 %554, -1
  %556 = load i64, i64* %b21.addr, align 8
  %557 = and i64 %555, %556
  %558 = xor i64 %553, %557
  store i64 %558, i64* %a24.addr, align 8
  br label %for.inc

for.inc:
  %559 = load i32, i32* %round.addr, align 4
  %560 = add nsw i32 %559, 1
  store i32 %560, i32* %round.addr, align 4
  br label %for.cond

for.end:
  %561 = load i64, i64* %a0.addr, align 8
  %562 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %563 = load i8*, i8** %562, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %564 = bitcast i8* %563 to i64*
  %565 = getelementptr inbounds i64, i64* %564, i64 0
  store i64 %561, i64* %565, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %566 = load i64, i64* %a1.addr, align 8
  %567 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %568 = load i8*, i8** %567, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %569 = bitcast i8* %568 to i64*
  %570 = getelementptr inbounds i64, i64* %569, i64 1
  store i64 %566, i64* %570, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %571 = load i64, i64* %a2.addr, align 8
  %572 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %573 = load i8*, i8** %572, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %574 = bitcast i8* %573 to i64*
  %575 = getelementptr inbounds i64, i64* %574, i64 2
  store i64 %571, i64* %575, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %576 = load i64, i64* %a3.addr, align 8
  %577 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %578 = load i8*, i8** %577, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %579 = bitcast i8* %578 to i64*
  %580 = getelementptr inbounds i64, i64* %579, i64 3
  store i64 %576, i64* %580, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %581 = load i64, i64* %a4.addr, align 8
  %582 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %583 = load i8*, i8** %582, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %584 = bitcast i8* %583 to i64*
  %585 = getelementptr inbounds i64, i64* %584, i64 4
  store i64 %581, i64* %585, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %586 = load i64, i64* %a5.addr, align 8
  %587 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %588 = load i8*, i8** %587, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %589 = bitcast i8* %588 to i64*
  %590 = getelementptr inbounds i64, i64* %589, i64 5
  store i64 %586, i64* %590, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %591 = load i64, i64* %a6.addr, align 8
  %592 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %593 = load i8*, i8** %592, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %594 = bitcast i8* %593 to i64*
  %595 = getelementptr inbounds i64, i64* %594, i64 6
  store i64 %591, i64* %595, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %596 = load i64, i64* %a7.addr, align 8
  %597 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %598 = load i8*, i8** %597, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %599 = bitcast i8* %598 to i64*
  %600 = getelementptr inbounds i64, i64* %599, i64 7
  store i64 %596, i64* %600, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %601 = load i64, i64* %a8.addr, align 8
  %602 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %603 = load i8*, i8** %602, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %604 = bitcast i8* %603 to i64*
  %605 = getelementptr inbounds i64, i64* %604, i64 8
  store i64 %601, i64* %605, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %606 = load i64, i64* %a9.addr, align 8
  %607 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %608 = load i8*, i8** %607, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %609 = bitcast i8* %608 to i64*
  %610 = getelementptr inbounds i64, i64* %609, i64 9
  store i64 %606, i64* %610, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %611 = load i64, i64* %a10.addr, align 8
  %612 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %613 = load i8*, i8** %612, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %614 = bitcast i8* %613 to i64*
  %615 = getelementptr inbounds i64, i64* %614, i64 10
  store i64 %611, i64* %615, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %616 = load i64, i64* %a11.addr, align 8
  %617 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %618 = load i8*, i8** %617, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %619 = bitcast i8* %618 to i64*
  %620 = getelementptr inbounds i64, i64* %619, i64 11
  store i64 %616, i64* %620, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %621 = load i64, i64* %a12.addr, align 8
  %622 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %623 = load i8*, i8** %622, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %624 = bitcast i8* %623 to i64*
  %625 = getelementptr inbounds i64, i64* %624, i64 12
  store i64 %621, i64* %625, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %626 = load i64, i64* %a13.addr, align 8
  %627 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %628 = load i8*, i8** %627, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %629 = bitcast i8* %628 to i64*
  %630 = getelementptr inbounds i64, i64* %629, i64 13
  store i64 %626, i64* %630, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %631 = load i64, i64* %a14.addr, align 8
  %632 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %633 = load i8*, i8** %632, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %634 = bitcast i8* %633 to i64*
  %635 = getelementptr inbounds i64, i64* %634, i64 14
  store i64 %631, i64* %635, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %636 = load i64, i64* %a15.addr, align 8
  %637 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %638 = load i8*, i8** %637, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %639 = bitcast i8* %638 to i64*
  %640 = getelementptr inbounds i64, i64* %639, i64 15
  store i64 %636, i64* %640, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %641 = load i64, i64* %a16.addr, align 8
  %642 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %643 = load i8*, i8** %642, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %644 = bitcast i8* %643 to i64*
  %645 = getelementptr inbounds i64, i64* %644, i64 16
  store i64 %641, i64* %645, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %646 = load i64, i64* %a17.addr, align 8
  %647 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %648 = load i8*, i8** %647, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %649 = bitcast i8* %648 to i64*
  %650 = getelementptr inbounds i64, i64* %649, i64 17
  store i64 %646, i64* %650, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %651 = load i64, i64* %a18.addr, align 8
  %652 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %653 = load i8*, i8** %652, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %654 = bitcast i8* %653 to i64*
  %655 = getelementptr inbounds i64, i64* %654, i64 18
  store i64 %651, i64* %655, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %656 = load i64, i64* %a19.addr, align 8
  %657 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %658 = load i8*, i8** %657, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %659 = bitcast i8* %658 to i64*
  %660 = getelementptr inbounds i64, i64* %659, i64 19
  store i64 %656, i64* %660, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %661 = load i64, i64* %a20.addr, align 8
  %662 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %663 = load i8*, i8** %662, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %664 = bitcast i8* %663 to i64*
  %665 = getelementptr inbounds i64, i64* %664, i64 20
  store i64 %661, i64* %665, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %666 = load i64, i64* %a21.addr, align 8
  %667 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %668 = load i8*, i8** %667, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %669 = bitcast i8* %668 to i64*
  %670 = getelementptr inbounds i64, i64* %669, i64 21
  store i64 %666, i64* %670, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %671 = load i64, i64* %a22.addr, align 8
  %672 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %673 = load i8*, i8** %672, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %674 = bitcast i8* %673 to i64*
  %675 = getelementptr inbounds i64, i64* %674, i64 22
  store i64 %671, i64* %675, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %676 = load i64, i64* %a23.addr, align 8
  %677 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %678 = load i8*, i8** %677, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %679 = bitcast i8* %678 to i64*
  %680 = getelementptr inbounds i64, i64* %679, i64 23
  store i64 %676, i64* %680, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %681 = load i64, i64* %a24.addr, align 8
  %682 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %683 = load i8*, i8** %682, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %684 = bitcast i8* %683 to i64*
  %685 = getelementptr inbounds i64, i64* %684, i64 24
  store i64 %681, i64* %685, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  br label %if.end

if.end:
  ret void
}

define void @sha3XorBlock(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %lanes, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, i32 noundef %at, i32 noundef %rate) #2 {
entry:
  %n.addr = alloca i32, align 4
  %count.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  %3 = ashr i32 %rate, 3
  store i32 %3, i32* %count.addr, align 4
  store i32 %at, i32* %p.addr, align 4
  store i32 0, i32* %j.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %10 = load i32, i32* %j.addr, align 4
  %11 = load i32, i32* %count.addr, align 4
  %12 = icmp slt i32 %10, %11
  br i1 %12, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %13 = load i32, i32* %j.addr, align 4
  %14 = trunc i64 %5 to i32
  %15 = icmp slt i32 %13, %14
  br label %land.end.2

land.end.2:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs.2 ]
  br i1 %16, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %17 = load i32, i32* %p.addr, align 4
  %18 = icmp sge i32 %17, 0
  br label %land.end.1

land.end.1:
  %19 = phi i1 [ false, %land.end.2 ], [ %18, %land.rhs.1 ]
  br i1 %19, label %land.rhs, label %land.end

land.rhs:
  %20 = load i32, i32* %p.addr, align 4
  %21 = load i32, i32* %n.addr, align 4
  %22 = sub nsw i32 %21, 7
  %23 = icmp slt i32 %20, %22
  br label %land.end

land.end:
  %24 = phi i1 [ false, %land.end.1 ], [ %23, %land.rhs ]
  br i1 %24, label %for.body, label %for.end

for.body:
  %25 = load i32, i32* %j.addr, align 4
  %26 = sext i32 %25 to i64
  %27 = load i32, i32* %j.addr, align 4
  %28 = sext i32 %27 to i64
  %29 = bitcast i8* %7 to i64*
  %30 = getelementptr inbounds i64, i64* %29, i64 %28
  %31 = load i64, i64* %30, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %32 = load i32, i32* %p.addr, align 4
  %33 = sext i32 %32 to i64
  %34 = bitcast i8* %9 to i8*
  %35 = getelementptr inbounds i8, i8* %34, i64 %33
  %36 = load i8, i8* %35, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %37 = zext i8 %36 to i64
  %38 = load i32, i32* %p.addr, align 4
  %39 = add nsw i32 %38, 1
  %40 = sext i32 %39 to i64
  %41 = bitcast i8* %9 to i8*
  %42 = getelementptr inbounds i8, i8* %41, i64 %40
  %43 = load i8, i8* %42, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %44 = zext i8 %43 to i64
  %45 = shl i64 %44, 8
  %46 = or i64 %37, %45
  %47 = load i32, i32* %p.addr, align 4
  %48 = add nsw i32 %47, 2
  %49 = sext i32 %48 to i64
  %50 = bitcast i8* %9 to i8*
  %51 = getelementptr inbounds i8, i8* %50, i64 %49
  %52 = load i8, i8* %51, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %53 = zext i8 %52 to i64
  %54 = shl i64 %53, 16
  %55 = or i64 %46, %54
  %56 = load i32, i32* %p.addr, align 4
  %57 = add nsw i32 %56, 3
  %58 = sext i32 %57 to i64
  %59 = bitcast i8* %9 to i8*
  %60 = getelementptr inbounds i8, i8* %59, i64 %58
  %61 = load i8, i8* %60, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %62 = zext i8 %61 to i64
  %63 = shl i64 %62, 24
  %64 = or i64 %55, %63
  %65 = load i32, i32* %p.addr, align 4
  %66 = add nsw i32 %65, 4
  %67 = sext i32 %66 to i64
  %68 = bitcast i8* %9 to i8*
  %69 = getelementptr inbounds i8, i8* %68, i64 %67
  %70 = load i8, i8* %69, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %71 = zext i8 %70 to i64
  %72 = shl i64 %71, 32
  %73 = or i64 %64, %72
  %74 = load i32, i32* %p.addr, align 4
  %75 = add nsw i32 %74, 5
  %76 = sext i32 %75 to i64
  %77 = bitcast i8* %9 to i8*
  %78 = getelementptr inbounds i8, i8* %77, i64 %76
  %79 = load i8, i8* %78, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %80 = zext i8 %79 to i64
  %81 = shl i64 %80, 40
  %82 = or i64 %73, %81
  %83 = load i32, i32* %p.addr, align 4
  %84 = add nsw i32 %83, 6
  %85 = sext i32 %84 to i64
  %86 = bitcast i8* %9 to i8*
  %87 = getelementptr inbounds i8, i8* %86, i64 %85
  %88 = load i8, i8* %87, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %89 = zext i8 %88 to i64
  %90 = shl i64 %89, 48
  %91 = or i64 %82, %90
  %92 = load i32, i32* %p.addr, align 4
  %93 = add nsw i32 %92, 7
  %94 = sext i32 %93 to i64
  %95 = bitcast i8* %9 to i8*
  %96 = getelementptr inbounds i8, i8* %95, i64 %94
  %97 = load i8, i8* %96, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %98 = zext i8 %97 to i64
  %99 = shl i64 %98, 56
  %100 = or i64 %91, %99
  %101 = xor i64 %31, %100
  %102 = bitcast i8* %7 to i64*
  %103 = getelementptr inbounds i64, i64* %102, i64 %26
  store i64 %101, i64* %103, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %104 = load i32, i32* %p.addr, align 4
  %105 = add nsw i32 %104, 8
  store i32 %105, i32* %p.addr, align 4
  br label %for.inc

for.inc:
  %106 = load i32, i32* %j.addr, align 4
  %107 = add nsw i32 %106, 1
  store i32 %107, i32* %j.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @sha3XorBlockBranching(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %lanes, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, i32 noundef %at, i32 noundef %rate) #2 {
entry:
  %n.addr = alloca i32, align 4
  %count.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  %3 = ashr i32 %rate, 3
  store i32 %3, i32* %count.addr, align 4
  store i32 %at, i32* %p.addr, align 4
  store i32 0, i32* %j.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lanes, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %10 = load i32, i32* %j.addr, align 4
  %11 = load i32, i32* %count.addr, align 4
  %12 = icmp slt i32 %10, %11
  br i1 %12, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %13 = load i32, i32* %j.addr, align 4
  %14 = trunc i64 %5 to i32
  %15 = icmp slt i32 %13, %14
  br label %land.end.2

land.end.2:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs.2 ]
  br i1 %16, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %17 = load i32, i32* %p.addr, align 4
  %18 = icmp sge i32 %17, 0
  br label %land.end.1

land.end.1:
  %19 = phi i1 [ false, %land.end.2 ], [ %18, %land.rhs.1 ]
  br i1 %19, label %land.rhs, label %land.end

land.rhs:
  %20 = load i32, i32* %p.addr, align 4
  %21 = load i32, i32* %n.addr, align 4
  %22 = sub nsw i32 %21, 7
  %23 = icmp slt i32 %20, %22
  br label %land.end

land.end:
  %24 = phi i1 [ false, %land.end.1 ], [ %23, %land.rhs ]
  br i1 %24, label %for.body, label %for.end

for.body:
  %25 = load i32, i32* %p.addr, align 4
  %26 = sext i32 %25 to i64
  %27 = bitcast i8* %9 to i8*
  %28 = getelementptr inbounds i8, i8* %27, i64 %26
  %29 = load i8, i8* %28, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %30 = icmp ne i8 %29, 0
  br i1 %30, label %if.then, label %if.end

if.then:
  %31 = load i32, i32* %j.addr, align 4
  %32 = sext i32 %31 to i64
  %33 = load i32, i32* %j.addr, align 4
  %34 = sext i32 %33 to i64
  %35 = bitcast i8* %7 to i64*
  %36 = getelementptr inbounds i64, i64* %35, i64 %34
  %37 = load i64, i64* %36, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %38 = load i32, i32* %p.addr, align 4
  %39 = sext i32 %38 to i64
  %40 = bitcast i8* %9 to i8*
  %41 = getelementptr inbounds i8, i8* %40, i64 %39
  %42 = load i8, i8* %41, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %43 = zext i8 %42 to i64
  %44 = xor i64 %37, %43
  %45 = bitcast i8* %7 to i64*
  %46 = getelementptr inbounds i64, i64* %45, i64 %32
  store i64 %44, i64* %46, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  br label %if.end

if.end:
  %47 = load i32, i32* %p.addr, align 4
  %48 = add nsw i32 %47, 8
  store i32 %48, i32* %p.addr, align 4
  br label %for.inc

for.inc:
  %49 = load i32, i32* %j.addr, align 4
  %50 = add nsw i32 %49, 1
  store i32 %50, i32* %j.addr, align 4
  br label %for.cond

for.end:
  ret void
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }

!llvm.module.flags = !{!16, !17, !18, !19, !20}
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
!12 = !{!"element i64", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!"element i8", !6, i64 0}
!15 = !{!14, !14, i64 0}
!16 = !{i32 8, !"cf-protection-branch", i32 1}
!17 = !{i32 8, !"cf-protection-return", i32 1}
!18 = !{i32 8, !"branch-target-enforcement", i32 1}
!19 = !{i32 8, !"sign-return-address", i32 1}
!20 = !{i32 4, !"probe-stack", !"inline-asm"}
