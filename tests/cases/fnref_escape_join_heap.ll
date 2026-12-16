%struct.P = type { i32 }
%struct.Keep = type { %struct.P* }
%struct.Holder = type { %struct.P* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #6 {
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

define internal void @P.constructor(%struct.P* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %x) #0 {
entry:
  %0 = getelementptr inbounds %struct.P, %struct.P* %this, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !4
  %1 = getelementptr inbounds %struct.P, %struct.P* %this, i32 0, i32 0
  store i32 %x, i32* %1, align 4, !tbaa !4
  ret void
}

define internal void @Keep.constructor(%struct.Keep* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.P*
  call void @P.constructor(%struct.P* %1, i32 0)
  %2 = getelementptr inbounds %struct.Keep, %struct.Keep* %this, i32 0, i32 0
  store %struct.P* %1, %struct.P** %2, align 8, !tbaa !7
  ret void
}

define internal void @Holder.constructor(%struct.Holder* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.P* noundef nonnull align 8 dereferenceable(4) %p) #0 {
entry:
  %0 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 0
  store %struct.P* %p, %struct.P** %0, align 8, !tbaa !9
  ret void
}

define internal noundef i32 @readX(%struct.P* noundef nonnull readonly align 8 dereferenceable(4) nocapture %p, %struct.Keep* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %0 = getelementptr inbounds %struct.P, %struct.P* %p, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  ret i32 %1
}

define internal noundef i32 @keepIt(%struct.P* noundef nonnull align 8 dereferenceable(4) %p, %struct.Keep* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %0 = getelementptr inbounds %struct.Keep, %struct.Keep* %k, i32 0, i32 0
  store %struct.P* %p, %struct.P** %0, align 8, !tbaa !7
  %1 = getelementptr inbounds %struct.P, %struct.P* %p, i32 0, i32 0
  %2 = load i32, i32* %1, align 4, !tbaa !4
  ret i32 %2
}

define void @nish_main() #2 {
entry:
  %k.addr = alloca %struct.Keep*, align 8
  %Keep.obj = alloca %struct.Keep, align 8
  %uses.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i32], align 8
  %h.addr = alloca %struct.Holder*, align 8
  %Holder.obj = alloca %struct.Holder, align 8
  %ps.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x %struct.P*], align 8
  %sum.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  call void @Keep.constructor(%struct.Keep* %Keep.obj)
  store %struct.Keep* %Keep.obj, %struct.Keep** %k.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %0, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %1, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %2 = bitcast [2 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 1, i32* %5, align 4, !alias.scope !14, !noalias !13, !tbaa !22
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 2, i32* %6, align 4, !alias.scope !14, !noalias !13, !tbaa !22
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %uses.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 4)
  %8 = bitcast i8* %7 to %struct.P*
  call void @P.constructor(%struct.P* %8, i32 7)
  call void @Holder.constructor(%struct.Holder* %Holder.obj, %struct.P* %8)
  store %struct.Holder* %Holder.obj, %struct.Holder** %h.addr, align 8
  %9 = call i8* @nish_alloc_struct(i64 4)
  %10 = bitcast i8* %9 to %struct.P*
  call void @P.constructor(%struct.P* %10, i32 1)
  %11 = call i8* @nish_alloc_struct(i64 4)
  %12 = bitcast i8* %11 to %struct.P*
  call void @P.constructor(%struct.P* %12, i32 2)
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %13, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %14, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %15 = bitcast [2 x %struct.P*]* %arr.data.1 to i8*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %15, i8** %16, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %15 to %struct.P**
  %18 = getelementptr inbounds %struct.P*, %struct.P** %17, i64 0
  store %struct.P* %10, %struct.P** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !24
  %19 = getelementptr inbounds %struct.P*, %struct.P** %17, i64 1
  store %struct.P* %12, %struct.P** %19, align 8, !alias.scope !14, !noalias !13, !tbaa !24
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %ps.addr, align 8
  store i32 0, i32* %sum.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %20 = load %struct.nish_array*, %struct.nish_array** %uses.addr, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %23 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  br label %while.cond

while.cond:
  %26 = load i32, i32* %i.addr, align 4
  %27 = icmp slt i32 %26, 4
  br i1 %27, label %while.body, label %while.end

while.body:
  %28 = load i32, i32* %sum.addr, align 4
  %29 = load i32, i32* %i.addr, align 4
  %30 = srem i32 %29, 2
  %31 = sext i32 %30 to i64
  %32 = bitcast i8* %22 to i32*
  %33 = getelementptr inbounds i32, i32* %32, i64 %31
  %34 = load i32, i32* %33, align 4, !alias.scope !14, !noalias !13, !tbaa !22
  %35 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %36 = getelementptr inbounds %struct.Holder, %struct.Holder* %35, i32 0, i32 0
  %37 = load %struct.P*, %struct.P** %36, align 8, !tbaa !9
  %38 = load %struct.Keep*, %struct.Keep** %k.addr, align 8
  %39 = call i32 @$ref.0.fr2.$P.$Keep.i32.0(i32 %34, %struct.P* %37, %struct.Keep* %38)
  %40 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %28, i32 %39)
  %41 = extractvalue { i32, i1 } %40, 0
  %42 = extractvalue { i32, i1 } %40, 1
  br i1 %42, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %41, i32* %sum.addr, align 4
  %43 = load i32, i32* %sum.addr, align 4
  %44 = load i32, i32* %i.addr, align 4
  %45 = srem i32 %44, 2
  %46 = sext i32 %45 to i64
  %47 = bitcast i8* %22 to i32*
  %48 = getelementptr inbounds i32, i32* %47, i64 %46
  %49 = load i32, i32* %48, align 4, !alias.scope !14, !noalias !13, !tbaa !22
  %50 = load i32, i32* %i.addr, align 4
  %51 = srem i32 %50, 2
  %52 = sext i32 %51 to i64
  %53 = bitcast i8* %25 to %struct.P**
  %54 = getelementptr inbounds %struct.P*, %struct.P** %53, i64 %52
  %55 = load %struct.P*, %struct.P** %54, align 8, !alias.scope !14, !noalias !13, !tbaa !24
  %56 = load %struct.Keep*, %struct.Keep** %k.addr, align 8
  %57 = call i32 @$ref.0.fr2.$P.$Keep.i32.0(i32 %49, %struct.P* %55, %struct.Keep* %56)
  %58 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %43, i32 %57)
  %59 = extractvalue { i32, i1 } %58, 0
  %60 = extractvalue { i32, i1 } %58, 1
  br i1 %60, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %59, i32* %sum.addr, align 4
  %61 = load i32, i32* %i.addr, align 4
  %62 = add nsw i32 %61, 1
  store i32 %62, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %63 = load i32, i32* %sum.addr, align 4
  %64 = call i8* @nish_str_from_i32(i32 %63)
  %65 = call i8* @nish_str_concat(i8* %64, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %66 = load %struct.Keep*, %struct.Keep** %k.addr, align 8
  %67 = getelementptr inbounds %struct.Keep, %struct.Keep* %66, i32 0, i32 0
  %68 = load %struct.P*, %struct.P** %67, align 8, !tbaa !7
  %69 = getelementptr inbounds %struct.P, %struct.P* %68, i32 0, i32 0
  %70 = load i32, i32* %69, align 4, !tbaa !4
  %71 = call i8* @nish_str_from_i32(i32 %70)
  %72 = call i8* @nish_str_concat(i8* %65, i8* %71)
  call void @nish_print(i8* %72)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @$ref.0.fr2.$P.$Keep.i32.0(i32 noundef %$t, %struct.P* noundef nonnull align 8 dereferenceable(4) %$a0, %struct.Keep* noundef nonnull align 8 dereferenceable(8) nocapture %$a1) #0 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %0 = call i32 @readX(%struct.P* %$a0, %struct.Keep* %$a1)
  ret i32 %0

sw.default:
  %1 = call i32 @keepIt(%struct.P* %$a0, %struct.Keep* %$a1)
  ret i32 %1
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!25, !26, !27, !28, !29}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"P", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"ptr", !1, i64 0}
!6 = !{!"Keep", !5, i64 0}
!7 = !{!6, !5, i64 0}
!8 = !{!"Holder", !5, i64 0}
!9 = !{!8, !5, i64 0}
!10 = !{!"nish array"}
!11 = !{!"header", !10}
!12 = !{!"elements", !10}
!13 = !{!11}
!14 = !{!12}
!15 = !{!"header i64", !1, i64 0}
!16 = !{!"header ptr", !1, i64 0}
!17 = !{!"array header", !15, i64 0, !15, i64 8, !16, i64 16}
!18 = !{!17, !15, i64 0}
!19 = !{!17, !15, i64 8}
!20 = !{!17, !16, i64 16}
!21 = !{!"element i32", !1, i64 0}
!22 = !{!21, !21, i64 0}
!23 = !{!"element ptr", !1, i64 0}
!24 = !{!23, !23, i64 0}
!25 = !{i32 8, !"cf-protection-branch", i32 1}
!26 = !{i32 8, !"cf-protection-return", i32 1}
!27 = !{i32 8, !"branch-target-enforcement", i32 1}
!28 = !{i32 8, !"sign-return-address", i32 1}
!29 = !{i32 4, !"probe-stack", !"inline-asm"}
