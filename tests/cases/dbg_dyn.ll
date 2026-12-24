%struct.Shape = type {}
%struct.Square = type { i32 }
%struct.Line = type {}
%struct.Clock = type {}
%struct.Fixed = type {}
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.dbg.value(metadata, metadata, metadata)
declare void @llvm.dbg.declare(metadata, metadata, metadata)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #2

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #5 {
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

define internal void @Square.constructor(%struct.Square* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %side) #0 !dbg !11 {
entry:
  call void @llvm.dbg.value(metadata %struct.Square* %this, metadata !13, metadata !DIExpression()), !dbg !12
  call void @llvm.dbg.value(metadata i32 %side, metadata !14, metadata !DIExpression()), !dbg !12
  %0 = getelementptr inbounds %struct.Square, %struct.Square* %this, i32 0, i32 0, !dbg !15
  store i32 %side, i32* %0, align 4, !dbg !15
  ret void, !dbg !12
}

define internal noundef i32 @Square.area(%struct.Square* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #1 !dbg !19 {
entry:
  call void @llvm.dbg.value(metadata %struct.Square* %this, metadata !21, metadata !DIExpression()), !dbg !20
  %0 = getelementptr inbounds %struct.Square, %struct.Square* %this, i32 0, i32 0, !dbg !23
  %1 = load i32, i32* %0, align 4, !dbg !23
  %2 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %1, i32 2), !dbg !23
  %3 = extractvalue { i32, i1 } %2, 0, !dbg !23
  %4 = extractvalue { i32, i1 } %2, 1, !dbg !23
  br i1 %4, label %ovf.fail, label %ovf.ok, !dbg !23

ovf.ok:
  ret i32 %3, !dbg !22

ovf.fail:
  call void @nish_panic_overflow(i32 2), !dbg !23
  unreachable
}

define internal noundef i32 @Line.area(%struct.Line* noundef nonnull readonly align 8 nocapture %this) #2 !dbg !30 {
entry:
  call void @llvm.dbg.value(metadata %struct.Line* %this, metadata !32, metadata !DIExpression()), !dbg !31
  ret i32 0, !dbg !33
}

define internal noundef i32 @Fixed.now(%struct.Fixed* noundef nonnull readonly align 8 nocapture %this) #2 !dbg !39 {
entry:
  call void @llvm.dbg.value(metadata %struct.Fixed* %this, metadata !41, metadata !DIExpression()), !dbg !40
  ret i32 7, !dbg !42
}

define internal noundef i32 @areaOf({ i32, %struct.Shape* } noundef %s) #1 !dbg !52 {
entry:
  call void @llvm.dbg.value(metadata { i32, %struct.Shape* } %s, metadata !54, metadata !DIExpression()), !dbg !53
  %0 = call i32 @$dyn.0.Shape.area.0({ i32, %struct.Shape* } %s), !dbg !55
  ret i32 %0, !dbg !53
}

define internal noundef i32 @read$(%struct.Fixed* noundef nonnull readonly align 8 nocapture %c) #2 !dbg !56 {
entry:
  call void @llvm.dbg.value(metadata %struct.Fixed* %c, metadata !58, metadata !DIExpression()), !dbg !57
  %0 = call i32 @Fixed.now(%struct.Fixed* %c), !dbg !59
  ret i32 %0, !dbg !57
}

define noundef i32 @nish_main() #1 !dbg !62 {
entry:
  %square.addr = alloca { i32, %struct.Shape* }, align 8
  %clock.addr = alloca %struct.Fixed*, align 8
  %Fixed.obj = alloca %struct.Fixed, align 8
  %0 = call i8* @nish_alloc_struct(i64 4), !dbg !65
  %1 = bitcast i8* %0 to %struct.Square*, !dbg !65
  call void @Square.constructor(%struct.Square* %1, i32 3), !dbg !65
  %2 = bitcast %struct.Square* %1 to %struct.Shape*, !dbg !65
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0, !dbg !65
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1, !dbg !65
  store { i32, %struct.Shape* } %4, { i32, %struct.Shape* }* %square.addr, align 8, !dbg !64
  call void @llvm.dbg.declare(metadata { i32, %struct.Shape* }* %square.addr, metadata !67, metadata !DIExpression()), !dbg !64
  store %struct.Fixed* %Fixed.obj, %struct.Fixed** %clock.addr, align 8, !dbg !68
  call void @llvm.dbg.declare(metadata %struct.Fixed** %clock.addr, metadata !70, metadata !DIExpression()), !dbg !68
  %5 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %square.addr, align 8, !dbg !74
  %6 = call i32 @areaOf({ i32, %struct.Shape* } %5), !dbg !73
  %7 = call i8* @nish_str_from_i32(i32 %6), !dbg !72
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*)), !dbg !72
  %9 = call i8* @nish_alloc_struct(i64 0), !dbg !76
  %10 = bitcast i8* %9 to %struct.Line*, !dbg !76
  %11 = bitcast %struct.Line* %10 to %struct.Shape*, !dbg !76
  %12 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0, !dbg !76
  %13 = insertvalue { i32, %struct.Shape* } %12, %struct.Shape* %11, 1, !dbg !76
  %14 = call i32 @areaOf({ i32, %struct.Shape* } %13), !dbg !75
  %15 = call i8* @nish_str_from_i32(i32 %14), !dbg !72
  %16 = call i8* @nish_str_concat(i8* %8, i8* %15), !dbg !72
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*)), !dbg !72
  %18 = load %struct.Fixed*, %struct.Fixed** %clock.addr, align 8, !dbg !78
  %19 = call i32 @read$(%struct.Fixed* %18), !dbg !77
  %20 = call i8* @nish_str_from_i32(i32 %19), !dbg !72
  %21 = call i8* @nish_str_concat(i8* %17, i8* %20), !dbg !72
  call void @nish_print(i8* %21), !dbg !71
  ret i32 0, !dbg !79
}

define internal noundef i32 @$dyn.0.Shape.area.0({ i32, %struct.Shape* } noundef %$d) #1 !dbg !81 {
entry:
  call void @llvm.dbg.value(metadata { i32, %struct.Shape* } %$d, metadata !83, metadata !DIExpression()), !dbg !82
  %0 = extractvalue { i32, %struct.Shape* } %$d, 0, !dbg !82
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ], !dbg !82

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %$d, 1, !dbg !82
  %2 = bitcast %struct.Shape* %1 to %struct.Square*, !dbg !82
  %3 = call i32 @Square.area(%struct.Square* %2), !dbg !82
  ret i32 %3, !dbg !82

sw.default:
  %4 = extractvalue { i32, %struct.Shape* } %$d, 1, !dbg !82
  %5 = bitcast %struct.Shape* %4 to %struct.Line*, !dbg !82
  %6 = call i32 @Line.area(%struct.Line* %5), !dbg !82
  ret i32 %6, !dbg !82
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 !dbg !84 {
entry:
  %0 = call i32 @nish_main(), !dbg !85
  call void @nish_free_arena(), !dbg !85
  ret i32 %0, !dbg !85
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.dbg.cu = !{!0}
!llvm.module.flags = !{!2, !3, !86, !87, !88, !89, !90}
!0 = distinct !DICompileUnit(language: DW_LANG_C99, file: !1, producer: "nish <version>", isOptimized: false, runtimeVersion: 0, emissionKind: FullDebug)
!1 = !DIFile(filename: "<root>/tests/cases/dbg_dyn.ts", directory: ".")
!2 = !{i32 7, !"Dwarf Version", i32 5}
!3 = !{i32 2, !"Debug Info Version", i32 3}
!4 = distinct !DICompositeType(tag: DW_TAG_structure_type, name: "Square", file: !1, line: 10, size: 32, align: 32, elements: !8)
!5 = !DIDerivedType(tag: DW_TAG_pointer_type, baseType: !4, size: 64)
!6 = !DIBasicType(name: "int", size: 32, encoding: DW_ATE_signed)
!7 = !DIDerivedType(tag: DW_TAG_member, name: "side", scope: !4, file: !1, line: 11, baseType: !6, size: 32, offset: 0)
!8 = !{!7}
!9 = !{null, !5, !6}
!10 = !DISubroutineType(types: !9)
!11 = distinct !DISubprogram(name: "Square.constructor", linkageName: "Square.constructor", scope: !1, file: !1, line: 12, type: !10, scopeLine: 12, flags: DIFlagPrototyped, spFlags: DISPFlagDefinition | DISPFlagLocalToUnit, unit: !0)
!12 = !DILocation(line: 12, column: 3, scope: !11)
!13 = !DILocalVariable(name: "this", arg: 1, scope: !11, file: !1, line: 12, type: !5, flags: DIFlagArtificial | DIFlagObjectPointer)
!14 = !DILocalVariable(name: "side", arg: 2, scope: !11, file: !1, line: 12, type: !6)
!15 = !DILocation(line: 13, column: 5, scope: !11)
!16 = !DILocation(line: 13, column: 17, scope: !11)
!17 = !{!6, !5}
!18 = !DISubroutineType(types: !17)
!19 = distinct !DISubprogram(name: "Square.area", linkageName: "Square.area", scope: !1, file: !1, line: 15, type: !18, scopeLine: 15, flags: DIFlagPrototyped, spFlags: DISPFlagDefinition | DISPFlagLocalToUnit, unit: !0)
!20 = !DILocation(line: 15, column: 3, scope: !19)
!21 = !DILocalVariable(name: "this", arg: 1, scope: !19, file: !1, line: 15, type: !5, flags: DIFlagArtificial | DIFlagObjectPointer)
!22 = !DILocation(line: 16, column: 5, scope: !19)
!23 = !DILocation(line: 16, column: 12, scope: !19)
!24 = !DILocation(line: 16, column: 24, scope: !19)
!25 = distinct !DICompositeType(tag: DW_TAG_structure_type, name: "Line", file: !1, line: 20, size: 0, align: 8, elements: !27)
!26 = !DIDerivedType(tag: DW_TAG_pointer_type, baseType: !25, size: 64)
!27 = !{}
!28 = !{!6, !26}
!29 = !DISubroutineType(types: !28)
!30 = distinct !DISubprogram(name: "Line.area", linkageName: "Line.area", scope: !1, file: !1, line: 21, type: !29, scopeLine: 21, flags: DIFlagPrototyped, spFlags: DISPFlagDefinition | DISPFlagLocalToUnit, unit: !0)
!31 = !DILocation(line: 21, column: 3, scope: !30)
!32 = !DILocalVariable(name: "this", arg: 1, scope: !30, file: !1, line: 21, type: !26, flags: DIFlagArtificial | DIFlagObjectPointer)
!33 = !DILocation(line: 22, column: 5, scope: !30)
!34 = !DILocation(line: 22, column: 12, scope: !30)
!35 = distinct !DICompositeType(tag: DW_TAG_structure_type, name: "Fixed", file: !1, line: 30, size: 0, align: 8, elements: !27)
!36 = !DIDerivedType(tag: DW_TAG_pointer_type, baseType: !35, size: 64)
!37 = !{!6, !36}
!38 = !DISubroutineType(types: !37)
!39 = distinct !DISubprogram(name: "Fixed.now", linkageName: "Fixed.now", scope: !1, file: !1, line: 31, type: !38, scopeLine: 31, flags: DIFlagPrototyped, spFlags: DISPFlagDefinition | DISPFlagLocalToUnit, unit: !0)
!40 = !DILocation(line: 31, column: 3, scope: !39)
!41 = !DILocalVariable(name: "this", arg: 1, scope: !39, file: !1, line: 31, type: !36, flags: DIFlagArtificial | DIFlagObjectPointer)
!42 = !DILocation(line: 32, column: 5, scope: !39)
!43 = !DILocation(line: 32, column: 12, scope: !39)
!44 = distinct !DICompositeType(tag: DW_TAG_structure_type, name: "Dyn<Shape>", file: !1, size: 128, elements: !49)
!45 = !DIDerivedType(tag: DW_TAG_member, name: "tag", scope: !44, baseType: !6, size: 32, offset: 0)
!46 = distinct !DICompositeType(tag: DW_TAG_structure_type, name: "Shape", file: !1, line: 6, size: 0, align: 8, elements: !27)
!47 = !DIDerivedType(tag: DW_TAG_pointer_type, baseType: !46, size: 64)
!48 = !DIDerivedType(tag: DW_TAG_member, name: "object", scope: !44, baseType: !47, size: 64, offset: 64)
!49 = !{!45, !48}
!50 = !{!6, !44}
!51 = !DISubroutineType(types: !50)
!52 = distinct !DISubprogram(name: "areaOf", linkageName: "areaOf", scope: !1, file: !1, line: 36, type: !51, scopeLine: 36, flags: DIFlagPrototyped, spFlags: DISPFlagDefinition | DISPFlagLocalToUnit, unit: !0)
!53 = !DILocation(line: 36, column: 1, scope: !52)
!54 = !DILocalVariable(name: "s", arg: 1, scope: !52, file: !1, line: 36, type: !44)
!55 = !DILocation(line: 36, column: 40, scope: !52)
!56 = distinct !DISubprogram(name: "read", linkageName: "read$", scope: !1, file: !1, line: 37, type: !38, scopeLine: 37, flags: DIFlagPrototyped, spFlags: DISPFlagDefinition | DISPFlagLocalToUnit, unit: !0)
!57 = !DILocation(line: 37, column: 1, scope: !56)
!58 = !DILocalVariable(name: "c", arg: 1, scope: !56, file: !1, line: 37, type: !36)
!59 = !DILocation(line: 37, column: 38, scope: !56)
!60 = !{!6}
!61 = !DISubroutineType(types: !60)
!62 = distinct !DISubprogram(name: "main", linkageName: "nish_main", scope: !1, file: !1, line: 39, type: !61, scopeLine: 39, flags: DIFlagPrototyped, spFlags: DISPFlagDefinition, unit: !0)
!63 = !DILocation(line: 39, column: 1, scope: !62)
!64 = !DILocation(line: 40, column: 3, scope: !62)
!65 = !DILocation(line: 40, column: 30, scope: !62)
!66 = !DILocation(line: 40, column: 41, scope: !62)
!67 = !DILocalVariable(name: "square", scope: !62, file: !1, line: 40, type: !44)
!68 = !DILocation(line: 41, column: 3, scope: !62)
!69 = !DILocation(line: 41, column: 29, scope: !62)
!70 = !DILocalVariable(name: "clock", scope: !62, file: !1, line: 41, type: !36)
!71 = !DILocation(line: 42, column: 3, scope: !62)
!72 = !DILocation(line: 42, column: 15, scope: !62)
!73 = !DILocation(line: 42, column: 18, scope: !62)
!74 = !DILocation(line: 42, column: 25, scope: !62)
!75 = !DILocation(line: 42, column: 36, scope: !62)
!76 = !DILocation(line: 42, column: 43, scope: !62)
!77 = !DILocation(line: 42, column: 58, scope: !62)
!78 = !DILocation(line: 42, column: 63, scope: !62)
!79 = !DILocation(line: 43, column: 3, scope: !62)
!80 = !DILocation(line: 43, column: 10, scope: !62)
!81 = distinct !DISubprogram(name: "$dyn.0.Shape.area.0", linkageName: "$dyn.0.Shape.area.0", scope: !1, file: !1, line: 0, type: !51, scopeLine: 0, flags: DIFlagPrototyped | DIFlagArtificial, spFlags: DISPFlagDefinition | DISPFlagLocalToUnit, unit: !0)
!82 = !DILocation(line: 0, scope: !81)
!83 = !DILocalVariable(name: "$d", arg: 1, scope: !81, file: !1, line: 0, type: !44)
!84 = distinct !DISubprogram(name: "main", linkageName: "main", scope: !1, file: !1, line: 39, type: !61, scopeLine: 39, flags: DIFlagPrototyped | DIFlagArtificial, spFlags: DISPFlagDefinition, unit: !0)
!85 = !DILocation(line: 39, column: 1, scope: !84)
!86 = !{i32 8, !"cf-protection-branch", i32 1}
!87 = !{i32 8, !"cf-protection-return", i32 1}
!88 = !{i32 8, !"branch-target-enforcement", i32 1}
!89 = !{i32 8, !"sign-return-address", i32 1}
!90 = !{i32 4, !"probe-stack", !"inline-asm"}
