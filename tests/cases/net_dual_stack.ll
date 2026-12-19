%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"other\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c".\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"::1\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"peer \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" port \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"::\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"tcpListen \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"port \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"echoed \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" bytes\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"127.0.0.1\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"udp to \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c", ecn \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c": sent \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c" bytes from \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #1
declare noundef i32 @nish_net_address(%struct.nish_array* noundef nonnull align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #1
declare noundef i32 @nish_net_local_port(i32 noundef) #1
declare noundef i32 @nish_tcp_listen(i8* noundef nonnull readonly align 8 nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish_tcp_accept(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture) #0
declare noundef i32 @nish_net_read(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef) #0
declare noundef i32 @nish_net_write(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture readonly, i64 noundef, i64 noundef) #0
declare noundef i32 @nish_net_close(i32 noundef) #0
declare noundef i32 @nish_udp_bind(i8* noundef nonnull readonly align 8 nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish_udp_send_to(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture readonly, i64 noundef, i64 noundef, %struct.nish_array* noundef nonnull align 8 nocapture readonly, i32 noundef, i32 noundef) #0
declare noundef i32 @nish_udp_recv_from(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #2
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #3

define internal noundef nonnull align 8 i8* @hostOf(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a) #0 {
entry:
  %i.addr = alloca i32, align 4
  %rest.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = load i32, i32* %i.addr, align 4
  %5 = sext i32 %4 to i64
  %6 = icmp slt i64 %5, 0
  %7 = sext i32 10 to i64
  %8 = icmp sgt i64 %7, %1
  %9 = or i1 %6, %8
  br label %for.cond

for.cond:
  %10 = load i32, i32* %i.addr, align 4
  %11 = icmp slt i32 %10, 10
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load i32, i32* %i.addr, align 4
  %13 = sext i32 %12 to i64
  %14 = icmp ult i64 %13, %1
  %15 = xor i1 %9, true
  %16 = or i1 %15, %14
  br i1 %16, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %13, i64 %1)
  unreachable

bounds.ok:
  %17 = bitcast i8* %3 to i8*
  %18 = getelementptr inbounds i8, i8* %17, i64 %13
  %19 = load i8, i8* %18, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %20 = zext i8 %19 to i32
  %21 = icmp ne i32 %20, 0
  br i1 %21, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*)

if.end:
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = icmp ult i64 10, %25
  br i1 %26, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 10, i64 %25)
  unreachable

bounds.ok.1:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = bitcast i8* %28 to i8*
  %30 = getelementptr inbounds i8, i8* %29, i64 10
  %31 = load i8, i8* %30, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %32 = zext i8 %31 to i32
  %33 = icmp eq i32 %32, 255
  br i1 %33, label %land.rhs, label %land.end

land.rhs:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = icmp ult i64 11, %35
  br i1 %36, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 11, i64 %35)
  unreachable

bounds.ok.2:
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %39 = bitcast i8* %38 to i8*
  %40 = getelementptr inbounds i8, i8* %39, i64 11
  %41 = load i8, i8* %40, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %42 = zext i8 %41 to i32
  %43 = icmp eq i32 %42, 255
  br label %land.end

land.end:
  %44 = phi i1 [ false, %bounds.ok.1 ], [ %43, %bounds.ok.2 ]
  br i1 %44, label %if.then.1, label %if.end.1

if.then.1:
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %46 = load i64, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = icmp ult i64 12, %46
  br i1 %47, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 12, i64 %46)
  unreachable

bounds.ok.3:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %50 = bitcast i8* %49 to i8*
  %51 = getelementptr inbounds i8, i8* %50, i64 12
  %52 = load i8, i8* %51, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %53 = zext i8 %52 to i64
  %54 = call i8* @nish_str_from_u64(i64 %53)
  %55 = call i8* @nish_str_concat(i8* %54, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %57 = load i64, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %58 = icmp ult i64 13, %57
  br i1 %58, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 13, i64 %57)
  unreachable

bounds.ok.4:
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %61 = bitcast i8* %60 to i8*
  %62 = getelementptr inbounds i8, i8* %61, i64 13
  %63 = load i8, i8* %62, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %64 = zext i8 %63 to i64
  %65 = call i8* @nish_str_from_u64(i64 %64)
  %66 = call i8* @nish_str_concat(i8* %55, i8* %65)
  %67 = call i8* @nish_str_concat(i8* %66, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %69 = load i64, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %70 = icmp ult i64 14, %69
  br i1 %70, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 14, i64 %69)
  unreachable

bounds.ok.5:
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %73 = bitcast i8* %72 to i8*
  %74 = getelementptr inbounds i8, i8* %73, i64 14
  %75 = load i8, i8* %74, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %76 = zext i8 %75 to i64
  %77 = call i8* @nish_str_from_u64(i64 %76)
  %78 = call i8* @nish_str_concat(i8* %67, i8* %77)
  %79 = call i8* @nish_str_concat(i8* %78, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %81 = load i64, i64* %80, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %82 = icmp ult i64 15, %81
  br i1 %82, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 15, i64 %81)
  unreachable

bounds.ok.6:
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %84 = load i8*, i8** %83, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %85 = bitcast i8* %84 to i8*
  %86 = getelementptr inbounds i8, i8* %85, i64 15
  %87 = load i8, i8* %86, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %88 = zext i8 %87 to i64
  %89 = call i8* @nish_str_from_u64(i64 %88)
  %90 = call i8* @nish_str_concat(i8* %79, i8* %89)
  ret i8* %90

if.end.1:
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %92 = load i8*, i8** %91, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %93 = bitcast i8* %92 to i8*
  %94 = getelementptr inbounds i8, i8* %93, i64 10
  %95 = load i8, i8* %94, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %96 = zext i8 %95 to i32
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %98 = load i64, i64* %97, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %99 = icmp ult i64 11, %98
  br i1 %99, label %bounds.ok.7, label %bounds.fail.7

bounds.fail.7:
  call void @nish_panic_index(i64 11, i64 %98)
  unreachable

bounds.ok.7:
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %101 = load i8*, i8** %100, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %102 = bitcast i8* %101 to i8*
  %103 = getelementptr inbounds i8, i8* %102, i64 11
  %104 = load i8, i8* %103, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %105 = zext i8 %104 to i32
  %106 = add nsw i32 %96, %105
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %108 = load i64, i64* %107, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %109 = icmp ult i64 12, %108
  br i1 %109, label %bounds.ok.8, label %bounds.fail.8

bounds.fail.8:
  call void @nish_panic_index(i64 12, i64 %108)
  unreachable

bounds.ok.8:
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %111 = load i8*, i8** %110, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %112 = bitcast i8* %111 to i8*
  %113 = getelementptr inbounds i8, i8* %112, i64 12
  %114 = load i8, i8* %113, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %115 = zext i8 %114 to i32
  %116 = add nsw i32 %106, %115
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %118 = load i64, i64* %117, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %119 = icmp ult i64 13, %118
  br i1 %119, label %bounds.ok.9, label %bounds.fail.9

bounds.fail.9:
  call void @nish_panic_index(i64 13, i64 %118)
  unreachable

bounds.ok.9:
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %121 = load i8*, i8** %120, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %122 = bitcast i8* %121 to i8*
  %123 = getelementptr inbounds i8, i8* %122, i64 13
  %124 = load i8, i8* %123, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %125 = zext i8 %124 to i32
  %126 = add nsw i32 %116, %125
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %128 = load i64, i64* %127, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %129 = icmp ult i64 14, %128
  br i1 %129, label %bounds.ok.10, label %bounds.fail.10

bounds.fail.10:
  call void @nish_panic_index(i64 14, i64 %128)
  unreachable

bounds.ok.10:
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %131 = load i8*, i8** %130, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %132 = bitcast i8* %131 to i8*
  %133 = getelementptr inbounds i8, i8* %132, i64 14
  %134 = load i8, i8* %133, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %135 = zext i8 %134 to i32
  %136 = add nsw i32 %126, %135
  store i32 %136, i32* %rest.addr, align 4
  %137 = load i32, i32* %rest.addr, align 4
  %138 = icmp eq i32 %137, 0
  br i1 %138, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %139 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %140 = load i64, i64* %139, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %141 = icmp ult i64 15, %140
  br i1 %141, label %bounds.ok.11, label %bounds.fail.11

bounds.fail.11:
  call void @nish_panic_index(i64 15, i64 %140)
  unreachable

bounds.ok.11:
  %142 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %143 = load i8*, i8** %142, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %144 = bitcast i8* %143 to i8*
  %145 = getelementptr inbounds i8, i8* %144, i64 15
  %146 = load i8, i8* %145, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %147 = zext i8 %146 to i32
  %148 = icmp eq i32 %147, 1
  br label %land.end.1

land.end.1:
  %149 = phi i1 [ false, %bounds.ok.10 ], [ %148, %bounds.ok.11 ]
  br i1 %149, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %150 = phi i8* [ bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), %cond.true ], [ bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), %cond.false ]
  ret i8* %150
}

define internal noundef i32 @portOf(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = icmp ult i64 16, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 16, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %5 = bitcast i8* %4 to i8*
  %6 = getelementptr inbounds i8, i8* %5, i64 16
  %7 = load i8, i8* %6, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %8 = zext i8 %7 to i32
  %9 = mul nsw i32 %8, 256
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = icmp ult i64 17, %11
  br i1 %12, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 17, i64 %11)
  unreachable

bounds.ok.1:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = bitcast i8* %14 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 17
  %17 = load i8, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %18 = zext i8 %17 to i32
  %19 = add nsw i32 %9, %18
  ret i32 %19
}

define internal noundef i32 @echoOne(i32 noundef %fd, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %peer, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %buf) #0 {
entry:
  %conn.addr = alloca i32, align 4
  %bytes.addr = alloca i32, align 4
  %n.addr = alloca i32, align 4
  %sent.addr = alloca i32, align 4
  %w.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_tcp_accept(i32 %fd, %struct.nish_array* %peer)
  store i32 %0, i32* %conn.addr, align 4
  br label %while.cond

while.cond:
  %1 = load i32, i32* %conn.addr, align 4
  %2 = icmp eq i32 %1, -11
  br i1 %2, label %while.body, label %while.end

while.body:
  %3 = call i32 @nish_tcp_accept(i32 %fd, %struct.nish_array* %peer)
  store i32 %3, i32* %conn.addr, align 4
  br label %while.cond

while.end:
  %4 = load i32, i32* %conn.addr, align 4
  %5 = icmp slt i32 %4, 0
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load i32, i32* %conn.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %6

if.end:
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @hostOf(%struct.nish_array* %peer)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*), i8* %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [7 x i8] }* @.str.4 to i8*))
  %12 = call i32 @portOf(%struct.nish_array* %peer)
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %11, i8* %13)
  call void @nish_print(i8* %14)
  store i32 0, i32* %bytes.addr, align 4
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %buf, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %while.cond.1

while.cond.1:
  br i1 true, label %while.body.1, label %while.end.1

while.body.1:
  %17 = load i32, i32* %conn.addr, align 4
  %18 = trunc i64 %16 to i32
  %19 = sext i32 %18 to i64
  %20 = call i32 @nish_net_read(i32 %17, %struct.nish_array* %buf, i64 0, i64 %19)
  store i32 %20, i32* %n.addr, align 4
  %21 = load i32, i32* %n.addr, align 4
  %22 = icmp eq i32 %21, 0
  br i1 %22, label %if.then.1, label %if.end.1

if.then.1:
  br label %while.end.1

if.end.1:
  %23 = load i32, i32* %n.addr, align 4
  %24 = icmp eq i32 %23, -11
  br i1 %24, label %if.then.2, label %if.end.2

if.then.2:
  br label %while.cond.1

if.end.2:
  %25 = load i32, i32* %n.addr, align 4
  %26 = icmp slt i32 %25, 0
  br i1 %26, label %if.then.3, label %if.end.3

if.then.3:
  %27 = load i32, i32* %conn.addr, align 4
  %28 = call i32 @nish_net_close(i32 %27)
  %29 = load i32, i32* %n.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %29

if.end.3:
  store i32 0, i32* %sent.addr, align 4
  br label %while.cond.2

while.cond.2:
  %30 = load i32, i32* %sent.addr, align 4
  %31 = load i32, i32* %n.addr, align 4
  %32 = icmp slt i32 %30, %31
  br i1 %32, label %while.body.2, label %while.end.2

while.body.2:
  %33 = load i32, i32* %conn.addr, align 4
  %34 = load i32, i32* %sent.addr, align 4
  %35 = sext i32 %34 to i64
  %36 = load i32, i32* %n.addr, align 4
  %37 = load i32, i32* %sent.addr, align 4
  %38 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %36, i32 %37)
  %39 = extractvalue { i32, i1 } %38, 0
  %40 = extractvalue { i32, i1 } %38, 1
  br i1 %40, label %ovf.fail, label %ovf.ok

ovf.ok:
  %41 = sext i32 %39 to i64
  %42 = add i64 %35, %41
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %buf, i64 0, i32 0
  %44 = load i64, i64* %43, align 8
  %45 = icmp ule i64 %35, %42
  %46 = icmp ule i64 %42, %44
  %47 = and i1 %45, %46
  br i1 %47, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 %35, i64 %42, i64 %44)
  unreachable

net.ok:
  %48 = call i32 @nish_net_write(i32 %33, %struct.nish_array* %buf, i64 %35, i64 %41)
  store i32 %48, i32* %w.addr, align 4
  %49 = load i32, i32* %w.addr, align 4
  %50 = icmp sge i32 %49, 0
  br i1 %50, label %if.then.4, label %if.else

if.then.4:
  %51 = load i32, i32* %sent.addr, align 4
  %52 = load i32, i32* %w.addr, align 4
  %53 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %51, i32 %52)
  %54 = extractvalue { i32, i1 } %53, 0
  %55 = extractvalue { i32, i1 } %53, 1
  br i1 %55, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %54, i32* %sent.addr, align 4
  br label %if.end.4

if.else:
  %56 = load i32, i32* %w.addr, align 4
  %57 = icmp ne i32 %56, -11
  br i1 %57, label %if.then.5, label %if.end.5

if.then.5:
  %58 = load i32, i32* %conn.addr, align 4
  %59 = call i32 @nish_net_close(i32 %58)
  %60 = load i32, i32* %w.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %60

if.end.5:
  br label %if.end.4

if.end.4:
  br label %while.cond.2

while.end.2:
  %61 = load i32, i32* %bytes.addr, align 4
  %62 = load i32, i32* %n.addr, align 4
  %63 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %61, i32 %62)
  %64 = extractvalue { i32, i1 } %63, 0
  %65 = extractvalue { i32, i1 } %63, 1
  br i1 %65, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %64, i32* %bytes.addr, align 4
  br label %while.cond.1

while.end.1:
  %66 = load i32, i32* %conn.addr, align 4
  %67 = call i32 @nish_net_close(i32 %66)
  %68 = load i32, i32* %bytes.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %68

ovf.fail:
  %ovf.op = phi i32 [ 1, %while.body.2 ], [ 0, %if.then.4 ], [ 0, %while.end.2 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %fd.addr = alloca i32, align 4
  %peer.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [18 x i8], align 8
  %buf.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [512 x i8], align 8
  %i.addr = alloca i32, align 4
  %u.addr = alloca i32, align 4
  %to.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [18 x i8], align 8
  %from.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [18 x i8], align 8
  %meta.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [2 x i32], align 8
  %host.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [2 x i8*], align 8
  %ecn.addr = alloca i32, align 4
  %forof.idx.1 = alloca i64, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [4 x i32], align 8
  %sent.addr = alloca i32, align 4
  %n.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_tcp_listen(i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*), i32 0, i32 8)
  store i32 %0, i32* %fd.addr, align 4
  %1 = load i32, i32* %fd.addr, align 4
  %2 = icmp slt i32 %1, 0
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = load i32, i32* %fd.addr, align 4
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.6 to i8*), i8* %4)
  call void @nish_print(i8* %5)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %6 = load i32, i32* %fd.addr, align 4
  %7 = call i32 @nish_net_local_port(i32 %6)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), i8* %8)
  call void @nish_print(i8* %9)
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 18, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 18, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = bitcast [18 x i8]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %12, i8 0, i64 18, i1 false), !alias.scope !4, !noalias !3
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %12, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %peer.addr, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 512, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 512, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %16 = bitcast [512 x i8]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %16, i8 0, i64 512, i1 false), !alias.scope !4, !noalias !3
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %buf.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %18 = load i32, i32* %i.addr, align 4
  %19 = icmp slt i32 %18, 2
  br i1 %19, label %for.body, label %for.end

for.body:
  %20 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %21 = load i8*, i8** %20, align 8
  %22 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %23 = load i64, i64* %22, align 8
  %24 = load i32, i32* %fd.addr, align 4
  %25 = load %struct.nish_array*, %struct.nish_array** %peer.addr, align 8
  %26 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %27 = call i32 @echoOne(i32 %24, %struct.nish_array* %25, %struct.nish_array* %26)
  %28 = call i8* @nish_str_from_i32(i32 %27)
  %29 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*), i8* %28)
  %30 = call i8* @nish_str_concat(i8* %29, i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*))
  call void @nish_print(i8* %30)
  %31 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %32 = load i8*, i8** %31, align 8
  %33 = icmp eq i8* %32, %21
  br i1 %33, label %pass.rewind, label %pass.free

pass.rewind:
  %34 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %23, i64* %34, align 8
  br label %pass.done

pass.free:
  %35 = ptrtoint i8* %21 to i64
  %36 = add i64 %35, %23
  call void @nish_arena_release(i64 %36)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %37 = load i32, i32* %i.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %39 = load i32, i32* %fd.addr, align 4
  %40 = call i32 @nish_net_close(i32 %39)
  %41 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*), i32 0, i32 0)
  store i32 %41, i32* %u.addr, align 4
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 18, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 18, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %44 = bitcast [18 x i8]* %arr.data.2 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %44, i8 0, i64 18, i1 false), !alias.scope !4, !noalias !3
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %44, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %to.addr, align 8
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 18, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 18, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %48 = bitcast [18 x i8]* %arr.data.3 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %48, i8 0, i64 18, i1 false), !alias.scope !4, !noalias !3
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %48, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %from.addr, align 8
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 2, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 2, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %52 = bitcast [2 x i32]* %arr.data.4 to i8*
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %52, i8** %53, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %54 = bitcast i8* %52 to i32*
  %55 = getelementptr inbounds i32, i32* %54, i64 0
  store i32 0, i32* %55, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %56 = getelementptr inbounds i32, i32* %54, i64 1
  store i32 0, i32* %56, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %meta.addr, align 8
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 2, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 2, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %59 = bitcast [2 x i8*]* %arr.data.5 to i8*
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %59, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %61 = bitcast i8* %59 to i8**
  %62 = getelementptr inbounds i8*, i8** %61, i64 0
  store i8* bitcast ({ i64, [10 x i8] }* @.str.10 to i8*), i8** %62, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %63 = getelementptr inbounds i8*, i8** %61, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i8** %63, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %64 = load i64, i64* %forof.idx, align 8
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  %66 = load i64, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %67 = icmp ult i64 %64, %66
  br i1 %67, label %forof.body, label %forof.end

forof.body:
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  %69 = load i8*, i8** %68, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %70 = bitcast i8* %69 to i8**
  %71 = getelementptr inbounds i8*, i8** %70, i64 %64
  %72 = load i8*, i8** %71, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  store i8* %72, i8** %host.addr, align 8
  %73 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %74 = load i8*, i8** %73, align 8
  %75 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %76 = load i64, i64* %75, align 8
  %77 = load %struct.nish_array*, %struct.nish_array** %to.addr, align 8
  %78 = load i8*, i8** %host.addr, align 8
  %79 = load i32, i32* %u.addr, align 4
  %80 = call i32 @nish_net_local_port(i32 %79)
  %81 = call i32 @nish_net_address(%struct.nish_array* %77, i8* %78, i32 %80)
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 4, i64* %82, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 4, i64* %83, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %84 = bitcast [4 x i32]* %arr.data.6 to i8*
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %84, i8** %85, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %86 = bitcast i8* %84 to i32*
  %87 = getelementptr inbounds i32, i32* %86, i64 0
  store i32 1, i32* %87, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %88 = getelementptr inbounds i32, i32* %86, i64 1
  store i32 2, i32* %88, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %89 = getelementptr inbounds i32, i32* %86, i64 2
  store i32 3, i32* %89, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %90 = getelementptr inbounds i32, i32* %86, i64 3
  store i32 0, i32* %90, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %91 = load i64, i64* %forof.idx.1, align 8
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  %93 = load i64, i64* %92, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %94 = icmp ult i64 %91, %93
  br i1 %94, label %forof.body.1, label %forof.end.1

forof.body.1:
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  %96 = load i8*, i8** %95, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %97 = bitcast i8* %96 to i32*
  %98 = getelementptr inbounds i32, i32* %97, i64 %91
  %99 = load i32, i32* %98, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store i32 %99, i32* %ecn.addr, align 4
  %100 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %101 = load i8*, i8** %100, align 8
  %102 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %103 = load i64, i64* %102, align 8
  %104 = load i32, i32* %u.addr, align 4
  %105 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %106 = load %struct.nish_array*, %struct.nish_array** %to.addr, align 8
  %107 = load i32, i32* %ecn.addr, align 4
  %108 = add i64 0, 8
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %105, i64 0, i32 0
  %110 = load i64, i64* %109, align 8
  %111 = icmp ule i64 0, %108
  %112 = icmp ule i64 %108, %110
  %113 = and i1 %111, %112
  br i1 %113, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %108, i64 %110)
  unreachable

net.ok:
  %114 = call i32 @nish_udp_send_to(i32 %104, %struct.nish_array* %105, i64 0, i64 8, %struct.nish_array* %106, i32 0, i32 %107)
  store i32 %114, i32* %sent.addr, align 4
  %115 = load i32, i32* %sent.addr, align 4
  %116 = icmp ne i32 %115, 8
  br i1 %116, label %if.then.1, label %if.end.1

if.then.1:
  %117 = load i8*, i8** %host.addr, align 8
  %118 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.11 to i8*), i8* %117)
  %119 = call i8* @nish_str_concat(i8* %118, i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*))
  %120 = load i32, i32* %ecn.addr, align 4
  %121 = call i8* @nish_str_from_i32(i32 %120)
  %122 = call i8* @nish_str_concat(i8* %119, i8* %121)
  %123 = call i8* @nish_str_concat(i8* %122, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*))
  %124 = load i32, i32* %sent.addr, align 4
  %125 = call i8* @nish_str_from_i32(i32 %124)
  %126 = call i8* @nish_str_concat(i8* %123, i8* %125)
  call void @nish_print(i8* %126)
  %127 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %128 = load i8*, i8** %127, align 8
  %129 = icmp eq i8* %128, %101
  br i1 %129, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %130 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %103, i64* %130, align 8
  br label %pass.done.1

pass.free.1:
  %131 = ptrtoint i8* %101 to i64
  %132 = add i64 %131, %103
  call void @nish_arena_release(i64 %132)
  br label %pass.done.1

pass.done.1:
  br label %forof.inc.1

if.end.1:
  %133 = load i32, i32* %u.addr, align 4
  %134 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %135 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %136 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %135, i64 0, i32 0
  %137 = load i64, i64* %136, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %138 = trunc i64 %137 to i32
  %139 = sext i32 %138 to i64
  %140 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %141 = load %struct.nish_array*, %struct.nish_array** %meta.addr, align 8
  %142 = call i32 @nish_udp_recv_from(i32 %133, %struct.nish_array* %134, i64 0, i64 %139, %struct.nish_array* %140, %struct.nish_array* %141)
  store i32 %142, i32* %n.addr, align 4
  %143 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %144 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 0
  %145 = load i64, i64* %144, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %while.cond

while.cond:
  %146 = load i32, i32* %n.addr, align 4
  %147 = icmp eq i32 %146, -11
  br i1 %147, label %while.body, label %while.end

while.body:
  %148 = load i32, i32* %u.addr, align 4
  %149 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %150 = trunc i64 %145 to i32
  %151 = sext i32 %150 to i64
  %152 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %153 = load %struct.nish_array*, %struct.nish_array** %meta.addr, align 8
  %154 = call i32 @nish_udp_recv_from(i32 %148, %struct.nish_array* %149, i64 0, i64 %151, %struct.nish_array* %152, %struct.nish_array* %153)
  store i32 %154, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %155 = load i8*, i8** %host.addr, align 8
  %156 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.11 to i8*), i8* %155)
  %157 = call i8* @nish_str_concat(i8* %156, i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*))
  %158 = load i32, i32* %ecn.addr, align 4
  %159 = call i8* @nish_str_from_i32(i32 %158)
  %160 = call i8* @nish_str_concat(i8* %157, i8* %159)
  %161 = call i8* @nish_str_concat(i8* %160, i8* bitcast ({ i64, [3 x i8] }* @.str.14 to i8*))
  %162 = load i32, i32* %n.addr, align 4
  %163 = call i8* @nish_str_from_i32(i32 %162)
  %164 = call i8* @nish_str_concat(i8* %161, i8* %163)
  %165 = call i8* @nish_str_concat(i8* %164, i8* bitcast ({ i64, [13 x i8] }* @.str.15 to i8*))
  %166 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %167 = call i64 @nish_arena_mark()
  %168 = call i8* @hostOf(%struct.nish_array* %166)
  %169 = call i8* @nish_arena_keep(i64 %167, i8* %168)
  %170 = call i8* @nish_str_concat(i8* %165, i8* %169)
  %171 = call i8* @nish_str_concat(i8* %170, i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*))
  %172 = load %struct.nish_array*, %struct.nish_array** %meta.addr, align 8
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %172, i64 0, i32 0
  %174 = load i64, i64* %173, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %175 = icmp ult i64 1, %174
  br i1 %175, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %174)
  unreachable

bounds.ok:
  %176 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %172, i64 0, i32 2
  %177 = load i8*, i8** %176, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %178 = bitcast i8* %177 to i32*
  %179 = getelementptr inbounds i32, i32* %178, i64 1
  %180 = load i32, i32* %179, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %181 = call i8* @nish_str_from_i32(i32 %180)
  %182 = call i8* @nish_str_concat(i8* %171, i8* %181)
  call void @nish_print(i8* %182)
  %183 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %184 = load i8*, i8** %183, align 8
  %185 = icmp eq i8* %184, %101
  br i1 %185, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %186 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %103, i64* %186, align 8
  br label %pass.done.2

pass.free.2:
  %187 = ptrtoint i8* %101 to i64
  %188 = add i64 %187, %103
  call void @nish_arena_release(i64 %188)
  br label %pass.done.2

pass.done.2:
  br label %forof.inc.1

forof.inc.1:
  %189 = load i64, i64* %forof.idx.1, align 8
  %190 = add i64 %189, 1
  store i64 %190, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %191 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %192 = load i8*, i8** %191, align 8
  %193 = icmp eq i8* %192, %74
  br i1 %193, label %pass.rewind.3, label %pass.free.3

pass.rewind.3:
  %194 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %76, i64* %194, align 8
  br label %pass.done.3

pass.free.3:
  %195 = ptrtoint i8* %74 to i64
  %196 = add i64 %195, %76
  call void @nish_arena_release(i64 %196)
  br label %pass.done.3

pass.done.3:
  br label %forof.inc

forof.inc:
  %197 = load i64, i64* %forof.idx, align 8
  %198 = add i64 %197, 1
  store i64 %198, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %199 = load i32, i32* %u.addr, align 4
  %200 = call i32 @nish_net_close(i32 %199)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %200
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!19, !20, !21, !22, !23}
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
!14 = !{!9, !7, i64 8}
!15 = !{!"element i32", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"element ptr", !6, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{i32 8, !"cf-protection-branch", i32 1}
!20 = !{i32 8, !"cf-protection-return", i32 1}
!21 = !{i32 8, !"branch-target-enforcement", i32 1}
!22 = !{i32 8, !"sign-return-address", i32 1}
!23 = !{i32 4, !"probe-stack", !"inline-asm"}
