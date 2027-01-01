%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.i32.str = type { i1, i32, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"empty\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8

declare void @llvm.dbg.value(metadata, metadata, metadata)
declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.dbg.declare(metadata, metadata, metadata)
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5

define internal { i1, i32, i32 } @half(i32 noundef %n) #0 !dbg !15 {
entry:
  call void @llvm.dbg.value(metadata i32 %n, metadata !17, metadata !DIExpression()), !dbg !16
  %0 = srem i32 %n, 2, !dbg !19
  %1 = icmp ne i32 %0, 0, !dbg !19
  br i1 %1, label %if.then, label %if.end, !dbg !18

if.then:
  %2 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %n, 2, !dbg !23
  ret { i1, i32, i32 } %2, !dbg !23

if.end:
  %3 = sdiv i32 %n, 2, !dbg !26
  %4 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %3, 1, !dbg !25
  ret { i1, i32, i32 } %4, !dbg !25
}

define internal { i1, i64, i8* } @tag(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 !dbg !38 {
entry:
  call void @llvm.dbg.value(metadata i8* %path, metadata !40, metadata !DIExpression()), !dbg !39
  %0 = call zeroext i1 @nish_str_eq(i8* %path, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)), !dbg !42
  br i1 %0, label %if.then, label %if.end, !dbg !41

if.then:
  %1 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*), 2, !dbg !45
  ret { i1, i64, i8* } %1, !dbg !45

if.end:
  %2 = bitcast i8* %path to i64*, !dbg !48
  %3 = load i64, i64* %2, align 8, !dbg !48
  %4 = trunc i64 %3 to i32, !dbg !48
  %5 = zext i32 %4 to i64, !dbg !47
  %6 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %5, 1, !dbg !47
  ret { i1, i64, i8* } %6, !dbg !47
}

define internal noundef i32 @score({ i1, i32, i32 } %r) #1 !dbg !51 {
entry:
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  call void @llvm.dbg.value(metadata { i1, i32, i32 } %r, metadata !53, metadata !DIExpression()), !dbg !52
  %0 = extractvalue { i1, i32, i32 } %r, 0, !dbg !52
  %1 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0, !dbg !52
  store i1 %0, i1* %1, align 1, !dbg !52
  %2 = extractvalue { i1, i32, i32 } %r, 1, !dbg !52
  %3 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1, !dbg !52
  store i32 %2, i32* %3, align 4, !dbg !52
  %4 = extractvalue { i1, i32, i32 } %r, 2, !dbg !52
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2, !dbg !52
  store i32 %4, i32* %5, align 4, !dbg !52
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0, !dbg !55
  %7 = load i1, i1* %6, align 1, !dbg !55
  %8 = xor i1 %7, true, !dbg !55
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 false), !dbg !55
  br i1 %9, label %if.then, label %if.end, !dbg !54

if.then:
  ret i32 0, !dbg !57

if.end:
  %10 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1, !dbg !60
  %11 = load i32, i32* %10, align 4, !dbg !60
  ret i32 %11, !dbg !59
}

define noundef i32 @test() #2 !dbg !63 {
entry:
  %r.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %named.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = call { i1, i32, i32 } @half(i32 8), !dbg !66
  %1 = extractvalue { i1, i32, i32 } %0, 0, !dbg !66
  %2 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0, !dbg !66
  store i1 %1, i1* %2, align 1, !dbg !66
  %3 = extractvalue { i1, i32, i32 } %0, 1, !dbg !66
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1, !dbg !66
  store i32 %3, i32* %4, align 4, !dbg !66
  %5 = extractvalue { i1, i32, i32 } %0, 2, !dbg !66
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2, !dbg !66
  store i32 %5, i32* %6, align 4, !dbg !66
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, %struct.nish_result.i32.i32** %r.addr, align 8, !dbg !65
  call void @llvm.dbg.declare(metadata %struct.nish_result.i32.i32** %r.addr, metadata !74, metadata !DIExpression()), !dbg !65
  %7 = call { i1, i64, i8* } @tag(i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*)), !dbg !76
  %8 = extractvalue { i1, i64, i8* } %7, 0, !dbg !76
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0, !dbg !76
  store i1 %8, i1* %9, align 1, !dbg !76
  %10 = extractvalue { i1, i64, i8* } %7, 1, !dbg !76
  %11 = trunc i64 %10 to i32, !dbg !76
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1, !dbg !76
  store i32 %11, i32* %12, align 4, !dbg !76
  %13 = extractvalue { i1, i64, i8* } %7, 2, !dbg !76
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2, !dbg !76
  store i8* %13, i8** %14, align 8, !dbg !76
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %named.addr, align 8, !dbg !75
  call void @llvm.dbg.declare(metadata %struct.nish_result.i32.str** %named.addr, metadata !84, metadata !DIExpression()), !dbg !75
  %15 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8, !dbg !86
  %16 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %15, i32 0, i32 0, !dbg !86
  %17 = load i1, i1* %16, align 1, !dbg !86
  %18 = xor i1 %17, true, !dbg !86
  %19 = call i1 @llvm.expect.i1(i1 %18, i1 false), !dbg !86
  br i1 %19, label %lor.end, label %lor.rhs, !dbg !86

lor.rhs:
  %20 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %named.addr, align 8, !dbg !87
  %21 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %20, i32 0, i32 0, !dbg !87
  %22 = load i1, i1* %21, align 1, !dbg !87
  %23 = xor i1 %22, true, !dbg !87
  %24 = call i1 @llvm.expect.i1(i1 %23, i1 false), !dbg !87
  br label %lor.end, !dbg !86

lor.end:
  %25 = phi i1 [ true, %entry ], [ %24, %lor.rhs ], !dbg !86
  br i1 %25, label %if.then, label %if.end, !dbg !85

if.then:
  ret i32 -1, !dbg !89

if.end:
  %26 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8, !dbg !93
  %27 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 0, !dbg !92
  %28 = load i1, i1* %27, align 1, !dbg !92
  %29 = insertvalue { i1, i32, i32 } undef, i1 %28, 0, !dbg !92
  %30 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 2, !dbg !92
  %31 = load i32, i32* %30, align 4, !dbg !92
  %32 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 1, !dbg !92
  %33 = load i32, i32* %32, align 4, !dbg !92
  %34 = insertvalue { i1, i32, i32 } %29, i32 %33, 1, !dbg !92
  %35 = insertvalue { i1, i32, i32 } %34, i32 %31, 2, !dbg !92
  %36 = call i32 @score({ i1, i32, i32 } %35), !dbg !92
  %37 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %named.addr, align 8, !dbg !94
  %38 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %37, i32 0, i32 1, !dbg !94
  %39 = load i32, i32* %38, align 4, !dbg !94
  %40 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %36, i32 %39), !dbg !92
  %41 = extractvalue { i32, i1 } %40, 0, !dbg !92
  %42 = extractvalue { i32, i1 } %40, 1, !dbg !92
  br i1 %42, label %ovf.fail, label %ovf.ok, !dbg !92

ovf.ok:
  ret i32 %41, !dbg !91

ovf.fail:
  call void @nish_panic_overflow(i32 0), !dbg !92
  unreachable
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.dbg.cu = !{!0}
!llvm.module.flags = !{!2, !3, !95, !96, !97, !98, !99}
!0 = distinct !DICompileUnit(language: DW_LANG_C99, file: !1, producer: "nish <version>", isOptimized: false, runtimeVersion: 0, emissionKind: FullDebug)
!1 = !DIFile(filename: "<root>/tests/cases/dbg_result.ts", directory: ".")
!2 = !{i32 7, !"Dwarf Version", i32 5}
!3 = !{i32 2, !"Debug Info Version", i32 3}
!4 = distinct !DICompositeType(tag: DW_TAG_structure_type, name: "nish_result.i32.i32.word", file: !1, size: 64, align: 32, elements: !12)
!5 = distinct !DICompositeType(tag: DW_TAG_union_type, name: "nish_result.i32.i32.arms", file: !1, size: 32, elements: !9)
!6 = !DIBasicType(name: "int", size: 32, encoding: DW_ATE_signed)
!7 = !DIDerivedType(tag: DW_TAG_member, name: "value", scope: !5, baseType: !6, size: 32, offset: 0)
!8 = !DIDerivedType(tag: DW_TAG_member, name: "error", scope: !5, baseType: !6, size: 32, offset: 0)
!9 = !{!7, !8}
!10 = !DIDerivedType(tag: DW_TAG_member, name: "ok", scope: !4, baseType: !6, size: 32, offset: 0)
!11 = !DIDerivedType(tag: DW_TAG_member, name: "as", scope: !4, baseType: !5, size: 32, offset: 32)
!12 = !{!10, !11}
!13 = !{!4, !6}
!14 = !DISubroutineType(types: !13)
!15 = distinct !DISubprogram(name: "half", linkageName: "half", scope: !1, file: !1, line: 8, type: !14, scopeLine: 8, flags: DIFlagPrototyped, spFlags: DISPFlagDefinition | DISPFlagLocalToUnit, unit: !0)
!16 = !DILocation(line: 8, column: 1, scope: !15)
!17 = !DILocalVariable(name: "n", arg: 1, scope: !15, file: !1, line: 8, type: !6)
!18 = !DILocation(line: 9, column: 3, scope: !15)
!19 = !DILocation(line: 9, column: 7, scope: !15)
!20 = !DILocation(line: 9, column: 11, scope: !15)
!21 = !DILocation(line: 9, column: 17, scope: !15)
!22 = !DILocation(line: 9, column: 20, scope: !15)
!23 = !DILocation(line: 10, column: 5, scope: !15)
!24 = !DILocation(line: 10, column: 16, scope: !15)
!25 = !DILocation(line: 12, column: 3, scope: !15)
!26 = !DILocation(line: 12, column: 13, scope: !15)
!27 = !DILocation(line: 12, column: 17, scope: !15)
!28 = distinct !DICompositeType(tag: DW_TAG_structure_type, name: "nish_result.i32.str.wide", file: !1, size: 192, align: 64, elements: !35)
!29 = !DIBasicType(name: "bool", size: 8, encoding: DW_ATE_boolean)
!30 = !DIDerivedType(tag: DW_TAG_member, name: "ok", scope: !28, baseType: !29, size: 8, offset: 0)
!31 = !DIDerivedType(tag: DW_TAG_member, name: "value", scope: !28, baseType: !6, size: 32, offset: 64)
!32 = !DIBasicType(name: "char", size: 8, encoding: DW_ATE_signed_char)
!33 = !DIDerivedType(tag: DW_TAG_pointer_type, baseType: !32, size: 64)
!34 = !DIDerivedType(tag: DW_TAG_member, name: "error", scope: !28, baseType: !33, size: 64, offset: 128)
!35 = !{!30, !31, !34}
!36 = !{!28, !33}
!37 = !DISubroutineType(types: !36)
!38 = distinct !DISubprogram(name: "tag", linkageName: "tag", scope: !1, file: !1, line: 15, type: !37, scopeLine: 15, flags: DIFlagPrototyped, spFlags: DISPFlagDefinition | DISPFlagLocalToUnit, unit: !0)
!39 = !DILocation(line: 15, column: 1, scope: !38)
!40 = !DILocalVariable(name: "path", arg: 1, scope: !38, file: !1, line: 15, type: !33)
!41 = !DILocation(line: 16, column: 3, scope: !38)
!42 = !DILocation(line: 16, column: 7, scope: !38)
!43 = !DILocation(line: 16, column: 16, scope: !38)
!44 = !DILocation(line: 16, column: 20, scope: !38)
!45 = !DILocation(line: 17, column: 5, scope: !38)
!46 = !DILocation(line: 17, column: 16, scope: !38)
!47 = !DILocation(line: 19, column: 3, scope: !38)
!48 = !DILocation(line: 19, column: 13, scope: !38)
!49 = !{!6, !4}
!50 = !DISubroutineType(types: !49)
!51 = distinct !DISubprogram(name: "score", linkageName: "score", scope: !1, file: !1, line: 24, type: !50, scopeLine: 24, flags: DIFlagPrototyped, spFlags: DISPFlagDefinition | DISPFlagLocalToUnit, unit: !0)
!52 = !DILocation(line: 24, column: 1, scope: !51)
!53 = !DILocalVariable(name: "r", arg: 1, scope: !51, file: !1, line: 24, type: !4)
!54 = !DILocation(line: 25, column: 3, scope: !51)
!55 = !DILocation(line: 25, column: 7, scope: !51)
!56 = !DILocation(line: 25, column: 18, scope: !51)
!57 = !DILocation(line: 26, column: 5, scope: !51)
!58 = !DILocation(line: 26, column: 12, scope: !51)
!59 = !DILocation(line: 28, column: 3, scope: !51)
!60 = !DILocation(line: 28, column: 10, scope: !51)
!61 = !{!6}
!62 = !DISubroutineType(types: !61)
!63 = distinct !DISubprogram(name: "test", linkageName: "test", scope: !1, file: !1, line: 31, type: !62, scopeLine: 31, flags: DIFlagPrototyped, spFlags: DISPFlagDefinition, unit: !0)
!64 = !DILocation(line: 31, column: 1, scope: !63)
!65 = !DILocation(line: 32, column: 3, scope: !63)
!66 = !DILocation(line: 32, column: 13, scope: !63)
!67 = !DILocation(line: 32, column: 18, scope: !63)
!68 = distinct !DICompositeType(tag: DW_TAG_structure_type, name: "nish_result.i32.i32", file: !1, size: 96, align: 32, elements: !72)
!69 = !DIDerivedType(tag: DW_TAG_member, name: "ok", scope: !68, baseType: !29, size: 8, offset: 0)
!70 = !DIDerivedType(tag: DW_TAG_member, name: "value", scope: !68, baseType: !6, size: 32, offset: 32)
!71 = !DIDerivedType(tag: DW_TAG_member, name: "error", scope: !68, baseType: !6, size: 32, offset: 64)
!72 = !{!69, !70, !71}
!73 = !DIDerivedType(tag: DW_TAG_pointer_type, baseType: !68, size: 64)
!74 = !DILocalVariable(name: "r", scope: !63, file: !1, line: 32, type: !73)
!75 = !DILocation(line: 33, column: 3, scope: !63)
!76 = !DILocation(line: 33, column: 17, scope: !63)
!77 = !DILocation(line: 33, column: 21, scope: !63)
!78 = distinct !DICompositeType(tag: DW_TAG_structure_type, name: "nish_result.i32.str", file: !1, size: 128, align: 64, elements: !82)
!79 = !DIDerivedType(tag: DW_TAG_member, name: "ok", scope: !78, baseType: !29, size: 8, offset: 0)
!80 = !DIDerivedType(tag: DW_TAG_member, name: "value", scope: !78, baseType: !6, size: 32, offset: 32)
!81 = !DIDerivedType(tag: DW_TAG_member, name: "error", scope: !78, baseType: !33, size: 64, offset: 64)
!82 = !{!79, !80, !81}
!83 = !DIDerivedType(tag: DW_TAG_pointer_type, baseType: !78, size: 64)
!84 = !DILocalVariable(name: "named", scope: !63, file: !1, line: 33, type: !83)
!85 = !DILocation(line: 34, column: 3, scope: !63)
!86 = !DILocation(line: 34, column: 7, scope: !63)
!87 = !DILocation(line: 34, column: 20, scope: !63)
!88 = !DILocation(line: 34, column: 35, scope: !63)
!89 = !DILocation(line: 35, column: 5, scope: !63)
!90 = !DILocation(line: 35, column: 12, scope: !63)
!91 = !DILocation(line: 37, column: 3, scope: !63)
!92 = !DILocation(line: 37, column: 10, scope: !63)
!93 = !DILocation(line: 37, column: 16, scope: !63)
!94 = !DILocation(line: 37, column: 21, scope: !63)
!95 = !{i32 8, !"cf-protection-branch", i32 1}
!96 = !{i32 8, !"cf-protection-return", i32 1}
!97 = !{i32 8, !"branch-target-enforcement", i32 1}
!98 = !{i32 8, !"sign-return-address", i32 1}
!99 = !{i32 4, !"probe-stack", !"inline-asm"}
