%struct.nish_array = type { i64, i64, i8* }

define noundef i32 @innerEnd(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %inner, i32 noundef %length) #0 {
entry:
  %kept.addr = alloca i64, align 8
  %start.addr = alloca i64, align 8
  %k.addr = alloca i32, align 4
  %low.addr = alloca i32, align 4
  %high.addr = alloca i32, align 4
  %word.addr = alloca i64, align 8
  %zero.addr = alloca i64, align 8
  %word.addr.1 = alloca i64, align 8
  %zero.addr.1 = alloca i64, align 8
  %base.addr = alloca i32, align 4
  %end.addr = alloca i64, align 8
  %j.addr = alloca i32, align 4
  %b.addr = alloca i64, align 8
  %0 = icmp slt i32 %length, 0
  br i1 %0, label %lor.end, label %lor.rhs

lor.rhs:
  %1 = icmp sgt i32 %length, 16385
  br label %lor.end

lor.end:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs ]
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  store i64 0, i64* %kept.addr, align 8
  store i64 0, i64* %start.addr, align 8
  store i32 0, i32* %k.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %inner, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %inner, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %7 = load i32, i32* %k.addr, align 4
  %8 = sub nsw i32 %length, 7
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %k.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = sub nsw i32 %11, 7
  %13 = icmp slt i32 %10, %12
  br label %land.end

land.end:
  %14 = phi i1 [ false, %while.cond ], [ %13, %land.rhs ]
  br i1 %14, label %while.body, label %while.end

while.body:
  %15 = load i32, i32* %k.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %6 to i8*
  %18 = getelementptr inbounds i8, i8* %17, i64 %16
  %19 = load i8, i8* %18, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %20 = zext i8 %19 to i32
  %21 = load i32, i32* %k.addr, align 4
  %22 = add nsw i32 %21, 1
  %23 = sext i32 %22 to i64
  %24 = bitcast i8* %6 to i8*
  %25 = getelementptr inbounds i8, i8* %24, i64 %23
  %26 = load i8, i8* %25, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %27 = zext i8 %26 to i32
  %28 = shl i32 %27, 8
  %29 = or i32 %20, %28
  %30 = load i32, i32* %k.addr, align 4
  %31 = add nsw i32 %30, 2
  %32 = sext i32 %31 to i64
  %33 = bitcast i8* %6 to i8*
  %34 = getelementptr inbounds i8, i8* %33, i64 %32
  %35 = load i8, i8* %34, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %36 = zext i8 %35 to i32
  %37 = shl i32 %36, 16
  %38 = or i32 %29, %37
  %39 = load i32, i32* %k.addr, align 4
  %40 = add nsw i32 %39, 3
  %41 = sext i32 %40 to i64
  %42 = bitcast i8* %6 to i8*
  %43 = getelementptr inbounds i8, i8* %42, i64 %41
  %44 = load i8, i8* %43, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %45 = zext i8 %44 to i32
  %46 = shl i32 %45, 24
  %47 = or i32 %38, %46
  store i32 %47, i32* %low.addr, align 4
  %48 = load i32, i32* %k.addr, align 4
  %49 = add nsw i32 %48, 4
  %50 = sext i32 %49 to i64
  %51 = bitcast i8* %6 to i8*
  %52 = getelementptr inbounds i8, i8* %51, i64 %50
  %53 = load i8, i8* %52, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %54 = zext i8 %53 to i32
  %55 = load i32, i32* %k.addr, align 4
  %56 = add nsw i32 %55, 5
  %57 = sext i32 %56 to i64
  %58 = bitcast i8* %6 to i8*
  %59 = getelementptr inbounds i8, i8* %58, i64 %57
  %60 = load i8, i8* %59, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %61 = zext i8 %60 to i32
  %62 = shl i32 %61, 8
  %63 = or i32 %54, %62
  %64 = load i32, i32* %k.addr, align 4
  %65 = add nsw i32 %64, 6
  %66 = sext i32 %65 to i64
  %67 = bitcast i8* %6 to i8*
  %68 = getelementptr inbounds i8, i8* %67, i64 %66
  %69 = load i8, i8* %68, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %70 = zext i8 %69 to i32
  %71 = shl i32 %70, 16
  %72 = or i32 %63, %71
  %73 = load i32, i32* %k.addr, align 4
  %74 = add nsw i32 %73, 7
  %75 = sext i32 %74 to i64
  %76 = bitcast i8* %6 to i8*
  %77 = getelementptr inbounds i8, i8* %76, i64 %75
  %78 = load i8, i8* %77, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %79 = zext i8 %78 to i32
  %80 = shl i32 %79, 24
  %81 = or i32 %72, %80
  store i32 %81, i32* %high.addr, align 4
  %82 = load i32, i32* %low.addr, align 4
  %83 = zext i32 %82 to i64
  %84 = load i32, i32* %high.addr, align 4
  %85 = zext i32 %84 to i64
  %86 = shl i64 %85, 32
  %87 = or i64 %83, %86
  store i64 %87, i64* %word.addr, align 8
  %88 = load i64, i64* %word.addr, align 8
  %89 = xor i64 %88, 0
  %90 = sub i64 0, %89
  %91 = or i64 %89, %90
  %92 = lshr i64 %91, 63
  %93 = sub i64 %92, 1
  %94 = call i64 asm "", "=r,0"(i64 %93) readnone nounwind
  store i64 %94, i64* %zero.addr, align 8
  %95 = load i64, i64* %zero.addr, align 8
  %96 = load i64, i64* %kept.addr, align 8
  %97 = load i64, i64* %word.addr, align 8
  %98 = call i64 asm "", "=r,0"(i64 %95) readnone nounwind
  %99 = and i64 %96, %98
  %100 = xor i64 %98, -1
  %101 = and i64 %97, %100
  %102 = or i64 %99, %101
  store i64 %102, i64* %kept.addr, align 8
  %103 = load i64, i64* %zero.addr, align 8
  %104 = load i64, i64* %start.addr, align 8
  %105 = load i32, i32* %k.addr, align 4
  %106 = sext i32 %105 to i64
  %107 = call i64 asm "", "=r,0"(i64 %103) readnone nounwind
  %108 = and i64 %104, %107
  %109 = xor i64 %107, -1
  %110 = and i64 %106, %109
  %111 = or i64 %108, %110
  store i64 %111, i64* %start.addr, align 8
  %112 = load i32, i32* %k.addr, align 4
  %113 = add nsw i32 %112, 8
  store i32 %113, i32* %k.addr, align 4
  br label %while.cond

while.end:
  %114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %inner, i64 0, i32 0
  %115 = load i64, i64* %114, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %inner, i64 0, i32 2
  %117 = load i8*, i8** %116, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond.1

while.cond.1:
  %118 = load i32, i32* %k.addr, align 4
  %119 = icmp slt i32 %118, %length
  br i1 %119, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %120 = load i32, i32* %k.addr, align 4
  %121 = trunc i64 %115 to i32
  %122 = icmp slt i32 %120, %121
  br label %land.end.1

land.end.1:
  %123 = phi i1 [ false, %while.cond.1 ], [ %122, %land.rhs.1 ]
  br i1 %123, label %while.body.1, label %while.end.1

while.body.1:
  %124 = load i32, i32* %k.addr, align 4
  %125 = sext i32 %124 to i64
  %126 = bitcast i8* %117 to i8*
  %127 = getelementptr inbounds i8, i8* %126, i64 %125
  %128 = load i8, i8* %127, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %129 = zext i8 %128 to i64
  store i64 %129, i64* %word.addr.1, align 8
  %130 = load i64, i64* %word.addr.1, align 8
  %131 = xor i64 %130, 0
  %132 = sub i64 0, %131
  %133 = or i64 %131, %132
  %134 = lshr i64 %133, 63
  %135 = sub i64 %134, 1
  %136 = call i64 asm "", "=r,0"(i64 %135) readnone nounwind
  store i64 %136, i64* %zero.addr.1, align 8
  %137 = load i64, i64* %zero.addr.1, align 8
  %138 = load i64, i64* %kept.addr, align 8
  %139 = load i64, i64* %word.addr.1, align 8
  %140 = call i64 asm "", "=r,0"(i64 %137) readnone nounwind
  %141 = and i64 %138, %140
  %142 = xor i64 %140, -1
  %143 = and i64 %139, %142
  %144 = or i64 %141, %143
  store i64 %144, i64* %kept.addr, align 8
  %145 = load i64, i64* %zero.addr.1, align 8
  %146 = load i64, i64* %start.addr, align 8
  %147 = load i32, i32* %k.addr, align 4
  %148 = sext i32 %147 to i64
  %149 = call i64 asm "", "=r,0"(i64 %145) readnone nounwind
  %150 = and i64 %146, %149
  %151 = xor i64 %149, -1
  %152 = and i64 %148, %151
  %153 = or i64 %150, %152
  store i64 %153, i64* %start.addr, align 8
  %154 = load i32, i32* %k.addr, align 4
  %155 = add nsw i32 %154, 1
  store i32 %155, i32* %k.addr, align 4
  br label %while.cond.1

while.end.1:
  %156 = load i64, i64* %start.addr, align 8
  %157 = and i64 %156, 32767
  %158 = trunc i64 %157 to i32
  store i32 %158, i32* %base.addr, align 4
  store i64 -1, i64* %end.addr, align 8
  store i32 0, i32* %j.addr, align 4
  br label %for.cond

for.cond:
  %159 = load i32, i32* %j.addr, align 4
  %160 = icmp slt i32 %159, 8
  br i1 %160, label %for.body, label %for.end

for.body:
  %161 = load i64, i64* %kept.addr, align 8
  %162 = load i32, i32* %j.addr, align 4
  %163 = mul nsw i32 %162, 8
  %164 = sext i32 %163 to i64
  %165 = and i64 %164, 63
  %166 = lshr i64 %161, %165
  %167 = and i64 %166, 255
  store i64 %167, i64* %b.addr, align 8
  %168 = load i64, i64* %b.addr, align 8
  %169 = xor i64 %168, 0
  %170 = sub i64 0, %169
  %171 = or i64 %169, %170
  %172 = lshr i64 %171, 63
  %173 = sub i64 %172, 1
  %174 = call i64 asm "", "=r,0"(i64 %173) readnone nounwind
  %175 = load i64, i64* %end.addr, align 8
  %176 = load i32, i32* %base.addr, align 4
  %177 = load i32, i32* %j.addr, align 4
  %178 = add nsw i32 %176, %177
  %179 = sext i32 %178 to i64
  %180 = shl i64 %179, 8
  %181 = load i64, i64* %b.addr, align 8
  %182 = or i64 %180, %181
  %183 = call i64 asm "", "=r,0"(i64 %174) readnone nounwind
  %184 = and i64 %175, %183
  %185 = xor i64 %183, -1
  %186 = and i64 %182, %185
  %187 = or i64 %184, %186
  store i64 %187, i64* %end.addr, align 8
  br label %for.inc

for.inc:
  %188 = load i32, i32* %j.addr, align 4
  %189 = add nsw i32 %188, 1
  store i32 %189, i32* %j.addr, align 4
  br label %for.cond

for.end:
  %190 = load i64, i64* %end.addr, align 8
  %191 = trunc i64 %190 to i32
  ret i32 %191
}

define noundef i32 @innerEndBranching(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %inner) #0 {
entry:
  %k.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %inner, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = sub nsw i32 %2, 1
  store i32 %3, i32* %k.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %inner, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %inner, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %8 = load i32, i32* %k.addr, align 4
  %9 = icmp sge i32 %8, 0
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %k.addr, align 4
  %11 = trunc i64 %5 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %k.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %7 to i8*
  %17 = getelementptr inbounds i8, i8* %16, i64 %15
  %18 = load i8, i8* %17, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %19 = icmp ne i8 %18, 0
  br i1 %19, label %if.then, label %if.end

if.then:
  %20 = load i32, i32* %k.addr, align 4
  ret i32 %20

if.end:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %k.addr, align 4
  %22 = sub nsw i32 %21, 1
  store i32 %22, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret i32 -1
}

attributes #0 = { nounwind readonly "probe-stack"="inline-asm" }

!llvm.module.flags = !{!14, !15, !16, !17, !18}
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
!12 = !{!"element i8", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{i32 8, !"cf-protection-branch", i32 1}
!15 = !{i32 8, !"cf-protection-return", i32 1}
!16 = !{i32 8, !"branch-target-enforcement", i32 1}
!17 = !{i32 8, !"sign-return-address", i32 1}
!18 = !{i32 4, !"probe-stack", !"inline-asm"}
