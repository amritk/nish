@.str.0 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"h\C3\A9llo\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"o\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"l\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"abcdef\00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #1
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare i64 @llvm.smin.i64(i64, i64) #4
declare i64 @llvm.smax.i64(i64, i64) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

define noundef i32 @nish_main() #0 {
entry:
  %word.addr = alloca i8*, align 8
  %steps.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %d.addr = alloca i32, align 4
  %sum.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %ahead.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %pairs.addr = alloca i32, align 4
  %j.addr.1 = alloca i32, align 4
  %rest.addr = alloca i8*, align 8
  %at.addr = alloca i32, align 4
  %rounds.addr = alloca i32, align 4
  %m.addr = alloca i32, align 4
  %other.addr = alloca i8*, align 8
  %codes.addr = alloca i32, align 4
  %i.addr.2 = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [7 x i8] }* @.str.0 to i8*), i8** %word.addr, align 8
  store i32 0, i32* %steps.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = load i8*, i8** %word.addr, align 8
  %2 = bitcast i8* %1 to i64*
  %3 = load i64, i64* %2, align 8
  %4 = trunc i64 %3 to i32
  %5 = icmp slt i32 %0, %4
  br i1 %5, label %for.body, label %for.end

for.body:
  %6 = load i32, i32* %steps.addr, align 4
  %7 = add nsw i32 %6, 1
  store i32 %7, i32* %steps.addr, align 4
  br label %for.inc

for.inc:
  %8 = load i32, i32* %i.addr, align 4
  %9 = add nsw i32 %8, 1
  store i32 %9, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %k.addr, align 4
  br label %while.cond

while.cond:
  %10 = load i32, i32* %k.addr, align 4
  %11 = load i8*, i8** %word.addr, align 8
  %12 = call i64 @nish_str_index_of(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %13 = trunc i64 %12 to i32
  %14 = icmp slt i32 %10, %13
  br i1 %14, label %while.body, label %while.end

while.body:
  %15 = load i32, i32* %k.addr, align 4
  %16 = add nsw i32 %15, 1
  store i32 %16, i32* %k.addr, align 4
  br label %while.cond

while.end:
  store i32 0, i32* %d.addr, align 4
  br label %do.body

do.body:
  %17 = load i32, i32* %d.addr, align 4
  %18 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %17, i32 1)
  %19 = extractvalue { i32, i1 } %18, 0
  %20 = extractvalue { i32, i1 } %18, 1
  br i1 %20, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %19, i32* %d.addr, align 4
  br label %do.cond

do.cond:
  %21 = load i32, i32* %d.addr, align 4
  %22 = load i8*, i8** %word.addr, align 8
  %23 = bitcast i8* %22 to i64*
  %24 = load i64, i64* %23, align 8
  %25 = trunc i64 %24 to i32
  %26 = icmp sge i32 %21, %25
  %27 = xor i1 %26, true
  br i1 %27, label %do.body, label %do.end

do.end:
  store i32 0, i32* %sum.addr, align 4
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %28 = load i32, i32* %i.addr.1, align 4
  %29 = load i8*, i8** %word.addr, align 8
  %30 = bitcast i8* %29 to i64*
  %31 = load i64, i64* %30, align 8
  %32 = trunc i64 %31 to i32
  %33 = icmp slt i32 %28, %32
  br i1 %33, label %for.body.1, label %for.end.1

for.body.1:
  %34 = load i8*, i8** %word.addr, align 8
  %35 = load i32, i32* %i.addr.1, align 4
  %36 = sext i32 %35 to i64
  %37 = getelementptr inbounds i8, i8* %34, i64 8
  %38 = getelementptr inbounds i8, i8* %37, i64 %36
  %39 = load i8, i8* %38, align 1
  %40 = zext i8 %39 to i32
  %41 = icmp eq i32 %40, 108
  br i1 %41, label %if.then, label %if.end

if.then:
  %42 = load i32, i32* %sum.addr, align 4
  %43 = add nsw i32 %42, 1
  store i32 %43, i32* %sum.addr, align 4
  br label %if.end

if.end:
  br label %for.inc.1

for.inc.1:
  %44 = load i32, i32* %i.addr.1, align 4
  %45 = add nsw i32 %44, 1
  store i32 %45, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  store i32 0, i32* %ahead.addr, align 4
  br label %while.cond.1

while.cond.1:
  %46 = load i32, i32* %ahead.addr, align 4
  %47 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %46, i32 1)
  %48 = extractvalue { i32, i1 } %47, 0
  %49 = extractvalue { i32, i1 } %47, 1
  br i1 %49, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %50 = load i8*, i8** %word.addr, align 8
  %51 = bitcast i8* %50 to i64*
  %52 = load i64, i64* %51, align 8
  %53 = trunc i64 %52 to i32
  %54 = icmp slt i32 %48, %53
  br i1 %54, label %while.body.1, label %while.end.1

while.body.1:
  %55 = load i8*, i8** %word.addr, align 8
  %56 = load i32, i32* %ahead.addr, align 4
  %57 = add nsw i32 %56, 1
  %58 = sext i32 %57 to i64
  %59 = getelementptr inbounds i8, i8* %55, i64 8
  %60 = getelementptr inbounds i8, i8* %59, i64 %58
  %61 = load i8, i8* %60, align 1
  %62 = zext i8 %61 to i32
  %63 = icmp eq i32 %62, 108
  br i1 %63, label %if.then.1, label %if.end.1

if.then.1:
  %64 = load i32, i32* %sum.addr, align 4
  %65 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %64, i32 1)
  %66 = extractvalue { i32, i1 } %65, 0
  %67 = extractvalue { i32, i1 } %65, 1
  br i1 %67, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %66, i32* %sum.addr, align 4
  br label %if.end.1

if.end.1:
  %68 = load i32, i32* %ahead.addr, align 4
  %69 = add nsw i32 %68, 1
  store i32 %69, i32* %ahead.addr, align 4
  br label %while.cond.1

while.end.1:
  store i32 0, i32* %j.addr, align 4
  br label %for.cond.2

for.cond.2:
  %70 = load i32, i32* %j.addr, align 4
  %71 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %70, i32 2)
  %72 = extractvalue { i32, i1 } %71, 0
  %73 = extractvalue { i32, i1 } %71, 1
  br i1 %73, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %74 = load i8*, i8** %word.addr, align 8
  %75 = bitcast i8* %74 to i64*
  %76 = load i64, i64* %75, align 8
  %77 = trunc i64 %76 to i32
  %78 = icmp sle i32 %72, %77
  br i1 %78, label %for.body.2, label %for.end.2

for.body.2:
  %79 = load i8*, i8** %word.addr, align 8
  %80 = load i32, i32* %j.addr, align 4
  %81 = sext i32 %80 to i64
  %82 = getelementptr inbounds i8, i8* %79, i64 8
  %83 = getelementptr inbounds i8, i8* %82, i64 %81
  %84 = load i8, i8* %83, align 1
  %85 = zext i8 %84 to i32
  %86 = icmp eq i32 %85, 104
  br i1 %86, label %if.then.2, label %if.end.2

if.then.2:
  %87 = load i32, i32* %sum.addr, align 4
  %88 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %87, i32 1)
  %89 = extractvalue { i32, i1 } %88, 0
  %90 = extractvalue { i32, i1 } %88, 1
  br i1 %90, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %89, i32* %sum.addr, align 4
  br label %if.end.2

if.end.2:
  br label %for.inc.2

for.inc.2:
  %91 = load i32, i32* %j.addr, align 4
  %92 = add nsw i32 %91, 1
  store i32 %92, i32* %j.addr, align 4
  br label %for.cond.2

for.end.2:
  store i32 0, i32* %pairs.addr, align 4
  store i32 0, i32* %j.addr.1, align 4
  br label %for.cond.3

for.cond.3:
  %93 = load i32, i32* %j.addr.1, align 4
  %94 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %93, i32 1)
  %95 = extractvalue { i32, i1 } %94, 0
  %96 = extractvalue { i32, i1 } %94, 1
  br i1 %96, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  %97 = load i8*, i8** %word.addr, align 8
  %98 = bitcast i8* %97 to i64*
  %99 = load i64, i64* %98, align 8
  %100 = trunc i64 %99 to i32
  %101 = icmp slt i32 %95, %100
  br i1 %101, label %for.body.3, label %for.end.3

for.body.3:
  %102 = load i32, i32* %pairs.addr, align 4
  %103 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %102, i32 1)
  %104 = extractvalue { i32, i1 } %103, 0
  %105 = extractvalue { i32, i1 } %103, 1
  br i1 %105, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  store i32 %104, i32* %pairs.addr, align 4
  br label %for.inc.3

for.inc.3:
  %106 = load i32, i32* %j.addr.1, align 4
  %107 = add nsw i32 %106, 1
  store i32 %107, i32* %j.addr.1, align 4
  br label %for.cond.3

for.end.3:
  %108 = load i8*, i8** %word.addr, align 8
  store i8* %108, i8** %rest.addr, align 8
  br label %while.cond.2

while.cond.2:
  %109 = load i8*, i8** %rest.addr, align 8
  %110 = call i64 @nish_str_index_of(i8* %109, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %111 = trunc i64 %110 to i32
  %112 = load i8*, i8** %rest.addr, align 8
  %113 = bitcast i8* %112 to i64*
  %114 = load i64, i64* %113, align 8
  %115 = trunc i64 %114 to i32
  %116 = icmp slt i32 %111, %115
  br i1 %116, label %land.rhs, label %land.end

land.rhs:
  %117 = load i8*, i8** %rest.addr, align 8
  %118 = call i64 @nish_str_index_of(i8* %117, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %119 = trunc i64 %118 to i32
  %120 = icmp sge i32 %119, 0
  br label %land.end

land.end:
  %121 = phi i1 [ false, %while.cond.2 ], [ %120, %land.rhs ]
  br i1 %121, label %while.body.2, label %while.end.2

while.body.2:
  %122 = load i8*, i8** %rest.addr, align 8
  %123 = bitcast i8* %122 to i64*
  %124 = load i64, i64* %123, align 8
  %125 = load i8*, i8** %rest.addr, align 8
  %126 = call i64 @nish_str_index_of(i8* %125, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %127 = trunc i64 %126 to i32
  %128 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %127, i32 1)
  %129 = extractvalue { i32, i1 } %128, 0
  %130 = extractvalue { i32, i1 } %128, 1
  br i1 %130, label %ovf.fail, label %ovf.ok.7

ovf.ok.7:
  %131 = sext i32 %129 to i64
  %132 = call i64 @llvm.smin.i64(i64 %131, i64 %124)
  %133 = call i64 @llvm.smax.i64(i64 %132, i64 0)
  %134 = load i8*, i8** %rest.addr, align 8
  %135 = bitcast i8* %134 to i64*
  %136 = load i64, i64* %135, align 8
  %137 = trunc i64 %136 to i32
  %138 = sext i32 %137 to i64
  %139 = call i64 @llvm.smin.i64(i64 %138, i64 %124)
  %140 = call i64 @llvm.smax.i64(i64 %139, i64 0)
  %141 = call i64 @llvm.smin.i64(i64 %133, i64 %140)
  %142 = call i64 @llvm.smax.i64(i64 %133, i64 %140)
  %143 = sub i64 %142, %141
  %144 = getelementptr inbounds i8, i8* %122, i64 8
  %145 = getelementptr inbounds i8, i8* %144, i64 %141
  %146 = call i8* @nish_str_new(i8* %145, i64 %143)
  store i8* %146, i8** %rest.addr, align 8
  br label %while.cond.2

while.end.2:
  %147 = load i8*, i8** %word.addr, align 8
  %148 = call i64 @nish_str_index_of(i8* %147, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %149 = trunc i64 %148 to i32
  store i32 %149, i32* %at.addr, align 4
  store i32 0, i32* %rounds.addr, align 4
  br label %while.cond.3

while.cond.3:
  %150 = load i32, i32* %at.addr, align 4
  %151 = load i8*, i8** %word.addr, align 8
  %152 = bitcast i8* %151 to i64*
  %153 = load i64, i64* %152, align 8
  %154 = trunc i64 %153 to i32
  %155 = icmp slt i32 %150, %154
  br i1 %155, label %while.body.3, label %while.end.3

while.body.3:
  %156 = load i32, i32* %rounds.addr, align 4
  %157 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %156, i32 1)
  %158 = extractvalue { i32, i1 } %157, 0
  %159 = extractvalue { i32, i1 } %157, 1
  br i1 %159, label %ovf.fail, label %ovf.ok.8

ovf.ok.8:
  store i32 %158, i32* %rounds.addr, align 4
  %160 = load i32, i32* %at.addr, align 4
  %161 = load i32, i32* %rounds.addr, align 4
  %162 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %160, i32 %161)
  %163 = extractvalue { i32, i1 } %162, 0
  %164 = extractvalue { i32, i1 } %162, 1
  br i1 %164, label %ovf.fail, label %ovf.ok.9

ovf.ok.9:
  store i32 %163, i32* %at.addr, align 4
  br label %while.cond.3

while.end.3:
  store i32 0, i32* %m.addr, align 4
  br label %while.cond.4

while.cond.4:
  %165 = load i32, i32* %m.addr, align 4
  %166 = load i8*, i8** %word.addr, align 8
  %167 = bitcast i8* %166 to i64*
  %168 = load i64, i64* %167, align 8
  %169 = trunc i64 %168 to i32
  %170 = icmp slt i32 %165, %169
  br i1 %170, label %while.body.4, label %while.end.4

while.body.4:
  %171 = load i32, i32* %m.addr, align 4
  %172 = load i32, i32* %rounds.addr, align 4
  %173 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %171, i32 %172)
  %174 = extractvalue { i32, i1 } %173, 0
  %175 = extractvalue { i32, i1 } %173, 1
  br i1 %175, label %ovf.fail, label %ovf.ok.10

ovf.ok.10:
  store i32 %174, i32* %m.addr, align 4
  br label %while.cond.4

while.end.4:
  store i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*), i8** %other.addr, align 8
  store i32 0, i32* %codes.addr, align 4
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.4

for.cond.4:
  %176 = load i32, i32* %i.addr.2, align 4
  %177 = load i8*, i8** %word.addr, align 8
  %178 = bitcast i8* %177 to i64*
  %179 = load i64, i64* %178, align 8
  %180 = trunc i64 %179 to i32
  %181 = icmp slt i32 %176, %180
  br i1 %181, label %for.body.4, label %for.end.4

for.body.4:
  %182 = load i32, i32* %codes.addr, align 4
  %183 = load i8*, i8** %other.addr, align 8
  %184 = load i32, i32* %i.addr.2, align 4
  %185 = sext i32 %184 to i64
  %186 = bitcast i8* %183 to i64*
  %187 = load i64, i64* %186, align 8
  %188 = icmp ult i64 %185, %187
  br i1 %188, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %185, i64 %187)
  unreachable

bounds.ok:
  %189 = getelementptr inbounds i8, i8* %183, i64 8
  %190 = getelementptr inbounds i8, i8* %189, i64 %185
  %191 = load i8, i8* %190, align 1
  %192 = zext i8 %191 to i32
  %193 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %182, i32 %192)
  %194 = extractvalue { i32, i1 } %193, 0
  %195 = extractvalue { i32, i1 } %193, 1
  br i1 %195, label %ovf.fail, label %ovf.ok.11

ovf.ok.11:
  store i32 %194, i32* %codes.addr, align 4
  br label %for.inc.4

for.inc.4:
  %196 = load i32, i32* %i.addr.2, align 4
  %197 = add nsw i32 %196, 1
  store i32 %197, i32* %i.addr.2, align 4
  br label %for.cond.4

for.end.4:
  %198 = load i32, i32* %steps.addr, align 4
  %199 = load i32, i32* %k.addr, align 4
  %200 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %198, i32 %199)
  %201 = extractvalue { i32, i1 } %200, 0
  %202 = extractvalue { i32, i1 } %200, 1
  br i1 %202, label %ovf.fail, label %ovf.ok.12

ovf.ok.12:
  %203 = load i32, i32* %d.addr, align 4
  %204 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %201, i32 %203)
  %205 = extractvalue { i32, i1 } %204, 0
  %206 = extractvalue { i32, i1 } %204, 1
  br i1 %206, label %ovf.fail, label %ovf.ok.13

ovf.ok.13:
  %207 = call i8* @nish_str_from_i32(i32 %205)
  call void @nish_print(i8* %207)
  %208 = load i32, i32* %sum.addr, align 4
  %209 = call i8* @nish_str_from_i32(i32 %208)
  call void @nish_print(i8* %209)
  %210 = load i32, i32* %pairs.addr, align 4
  %211 = load i32, i32* %rounds.addr, align 4
  %212 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %210, i32 %211)
  %213 = extractvalue { i32, i1 } %212, 0
  %214 = extractvalue { i32, i1 } %212, 1
  br i1 %214, label %ovf.fail, label %ovf.ok.14

ovf.ok.14:
  %215 = call i8* @nish_str_from_i32(i32 %213)
  call void @nish_print(i8* %215)
  %216 = load i8*, i8** %rest.addr, align 8
  call void @nish_print(i8* %216)
  %217 = load i32, i32* %codes.addr, align 4
  %218 = call i8* @nish_str_from_i32(i32 %217)
  call void @nish_print(i8* %218)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
