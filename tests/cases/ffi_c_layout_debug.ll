%struct.KeyInfo = type { [4 x i8] }
%struct.EventKey = type { i32, %struct.KeyInfo* }
%struct.EventMove = type { i32, double }
%struct.Event = type { [16 x i8] }
%union.tagged = type { i32 }

declare void @llvm.dbg.value(metadata, metadata, metadata)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.dbg.declare(metadata, metadata, metadata)

define noundef i32 @kindOf(i32 noundef %kind) #0 !dbg !7 {
entry:
  %e.addr = alloca %struct.Event*, align 8
  %Event.obj = alloca %struct.Event, align 8
  %key.addr = alloca %struct.KeyInfo*, align 8
  %KeyInfo.obj = alloca %struct.KeyInfo, align 8
  call void @llvm.dbg.value(metadata i32 %kind, metadata !9, metadata !DIExpression()), !dbg !8
  %0 = bitcast %struct.Event* %Event.obj to i8*, !dbg !11
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 16, i1 false), !dbg !11
  store %struct.Event* %Event.obj, %struct.Event** %e.addr, align 8, !dbg !10
  call void @llvm.dbg.declare(metadata %struct.Event** %e.addr, metadata !30, metadata !DIExpression()), !dbg !10
  %1 = load %struct.Event*, %struct.Event** %e.addr, align 8, !dbg !31
  %2 = getelementptr inbounds %struct.Event, %struct.Event* %1, i32 0, i32 0, i64 0, !dbg !31
  %3 = bitcast i8* %2 to i32*, !dbg !31
  store i32 %kind, i32* %3, align 4, !dbg !31
  %4 = bitcast %struct.KeyInfo* %KeyInfo.obj to i8*, !dbg !34
  call void @llvm.memset.p0i8.i64(i8* align 8 %4, i8 0, i64 4, i1 false), !dbg !34
  store %struct.KeyInfo* %KeyInfo.obj, %struct.KeyInfo** %key.addr, align 8, !dbg !33
  call void @llvm.dbg.declare(metadata %struct.KeyInfo** %key.addr, metadata !35, metadata !DIExpression()), !dbg !33
  %5 = load %struct.KeyInfo*, %struct.KeyInfo** %key.addr, align 8, !dbg !36
  %6 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %5, i32 0, i32 0, i64 2, !dbg !36
  %7 = lshr i8 -1, 4, !dbg !36
  %8 = and i8 3, %7, !dbg !36
  %9 = shl i8 %7, 1, !dbg !36
  %10 = shl i8 %8, 1, !dbg !36
  %11 = xor i8 %9, -1, !dbg !36
  %12 = load i8, i8* %6, align 1, !dbg !36
  %13 = and i8 %12, %11, !dbg !36
  %14 = or i8 %13, %10, !dbg !36
  store i8 %14, i8* %6, align 1, !dbg !36
  %15 = load %struct.KeyInfo*, %struct.KeyInfo** %key.addr, align 8, !dbg !39
  %16 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %15, i32 0, i32 0, i64 2, !dbg !39
  %17 = load i8, i8* %16, align 1, !dbg !39
  %18 = shl i8 %17, 3, !dbg !39
  %19 = lshr i8 %18, 4, !dbg !39
  %20 = icmp eq i8 %19, 3, !dbg !39
  br i1 %20, label %cond.true, label %cond.false, !dbg !39

cond.true:
  %21 = load %struct.Event*, %struct.Event** %e.addr, align 8, !dbg !41
  %22 = getelementptr inbounds %struct.Event, %struct.Event* %21, i32 0, i32 0, i64 0, !dbg !41
  %23 = bitcast i8* %22 to i32*, !dbg !41
  %24 = load i32, i32* %23, align 4, !dbg !41
  br label %cond.end, !dbg !39

cond.false:
  br label %cond.end, !dbg !39

cond.end:
  %25 = phi i32 [ %24, %cond.true ], [ 0, %cond.false ], !dbg !39
  ret i32 %25, !dbg !38
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.dbg.cu = !{!0}
!llvm.module.flags = !{!2, !3, !43, !44, !45, !46, !47}
!0 = distinct !DICompileUnit(language: DW_LANG_C99, file: !1, producer: "nish <version>", isOptimized: false, runtimeVersion: 0, emissionKind: FullDebug)
!1 = !DIFile(filename: "<root>/tests/cases/ffi_c_layout_debug.ts", directory: ".")
!2 = !{i32 7, !"Dwarf Version", i32 5}
!3 = !{i32 2, !"Debug Info Version", i32 3}
!4 = !DIBasicType(name: "int", size: 32, encoding: DW_ATE_signed)
!5 = !{!4, !4}
!6 = !DISubroutineType(types: !5)
!7 = distinct !DISubprogram(name: "kindOf", linkageName: "kindOf", scope: !1, file: !1, line: 30, type: !6, scopeLine: 30, flags: DIFlagPrototyped, spFlags: DISPFlagDefinition, unit: !0)
!8 = !DILocation(line: 30, column: 1, scope: !7)
!9 = !DILocalVariable(name: "kind", arg: 1, scope: !7, file: !1, line: 30, type: !4)
!10 = !DILocation(line: 31, column: 3, scope: !7)
!11 = !DILocation(line: 31, column: 13, scope: !7)
!12 = distinct !DICompositeType(tag: DW_TAG_structure_type, name: "Event", file: !1, line: 25, size: 128, align: 64, elements: !29)
!13 = !DIDerivedType(tag: DW_TAG_pointer_type, baseType: !12, size: 64)
!14 = !DIDerivedType(tag: DW_TAG_member, name: "type", scope: !12, file: !1, line: 26, baseType: !4, size: 32, offset: 0)
!15 = distinct !DICompositeType(tag: DW_TAG_union_type, name: "data", file: !1, size: 64, elements: !27)
!16 = distinct !DICompositeType(tag: DW_TAG_structure_type, name: "KeyInfo", file: !1, line: 9, size: 32, align: 16, elements: !23)
!17 = !DIDerivedType(tag: DW_TAG_pointer_type, baseType: !16, size: 64)
!18 = !DIBasicType(name: "short", size: 16, encoding: DW_ATE_signed)
!19 = !DIDerivedType(tag: DW_TAG_member, name: "code", scope: !16, file: !1, line: 10, baseType: !18, size: 16, offset: 0)
!20 = !DIBasicType(name: "unsigned char", size: 8, encoding: DW_ATE_unsigned_char)
!21 = !DIDerivedType(tag: DW_TAG_member, name: "held", scope: !16, file: !1, line: 11, baseType: !20, size: 1, offset: 16, flags: DIFlagBitField)
!22 = !DIDerivedType(tag: DW_TAG_member, name: "repeat", scope: !16, file: !1, line: 12, baseType: !20, size: 4, offset: 17, flags: DIFlagBitField)
!23 = !{!19, !21, !22}
!24 = !DIDerivedType(tag: DW_TAG_member, name: "key", scope: !15, file: !1, line: 0, baseType: !16, size: 32, offset: 0)
!25 = !DIBasicType(name: "double", size: 64, encoding: DW_ATE_float)
!26 = !DIDerivedType(tag: DW_TAG_member, name: "dx", scope: !15, file: !1, line: 0, baseType: !25, size: 64, offset: 0)
!27 = !{!24, !26}
!28 = !DIDerivedType(tag: DW_TAG_member, name: "data", scope: !12, file: !1, line: 27, baseType: !15, size: 64, offset: 64)
!29 = !{!14, !28}
!30 = !DILocalVariable(name: "e", scope: !7, file: !1, line: 31, type: !13)
!31 = !DILocation(line: 32, column: 3, scope: !7)
!32 = !DILocation(line: 32, column: 12, scope: !7)
!33 = !DILocation(line: 33, column: 3, scope: !7)
!34 = !DILocation(line: 33, column: 15, scope: !7)
!35 = !DILocalVariable(name: "key", scope: !7, file: !1, line: 33, type: !17)
!36 = !DILocation(line: 34, column: 3, scope: !7)
!37 = !DILocation(line: 34, column: 16, scope: !7)
!38 = !DILocation(line: 35, column: 3, scope: !7)
!39 = !DILocation(line: 35, column: 10, scope: !7)
!40 = !DILocation(line: 35, column: 25, scope: !7)
!41 = !DILocation(line: 35, column: 29, scope: !7)
!42 = !DILocation(line: 35, column: 38, scope: !7)
!43 = !{i32 8, !"cf-protection-branch", i32 1}
!44 = !{i32 8, !"cf-protection-return", i32 1}
!45 = !{i32 8, !"branch-target-enforcement", i32 1}
!46 = !{i32 8, !"sign-return-address", i32 1}
!47 = !{i32 4, !"probe-stack", !"inline-asm"}
