// The checker's first pass for stage1 (stage0's `src/checker/index.ts`,
// docs/wp14-selfhost.md milestone S3): signatures, so that functions can call
// each other in any order and an annotation anywhere can name any class.
//
// The order inside pass 1 is the same as stage0's and it matters: imports and
// class names first, so any annotation can resolve; then members and function
// signatures in source order; then the checks that need every layout
// (`implements`). Recovery is per declaration — a rejected class, import or
// signature is reported and the next declaration is collected — which is
// WP10's multi-error guarantee, and here it is D1's status returns rather
// than the six `try`/`catch` sites stage0's `src/` uses.

import { attachOverloads } from "../features/compat/overloads"
import { isBoundedWait } from "../features/async/check"
import { recordAccumulation } from "../features/accumulate/check"
import { removedFileBuiltin } from "./builtins"
import {
  checkDeferredDyn,
  checkExportedLayouts,
  aliasType,
  checkGenericAlias,
  isGenericAlias,
  builtinTypeName,
  rejectRangedIntegerName,
  resolveType,
  typedArrayElement,
} from "./annotations"
import { annotationSpelling, checkElementReferences } from "./arrays"
import { checkExpression, WANT_INFERRED } from "./expressions"
import { checkDefiniteAssignment } from "./assignment"
import {
  enumMemberValue,
  foldConstant,
  reportLateConstants,
  isConstantType,
  isTableElement,
  parseIntegerLiteral,
} from "./constants"
import { CheckContext, NUMBER_MODE_F64 } from "./context"
import {
  ASYNC_SPECIFIER,
  isBuiltinSpecifier,
  isFileWriterImport,
  isNishModule,
  nishExport,
  nishModuleExports,
  nishModuleNames,
  STRING_SPECIFIER,
  unsafeModule,
} from "./nish-modules"
import { DiagnosticSink, Edit, SourceFile } from "../diagnostics/diagnostics"
import {
  checkCGlobal,
  collectFunctionSignature,
  collectImports,
  isExported,
  isOptionalParameter,
  markEntryMain,
  reportCPtrParams,
} from "./declarations"
import {
  checkDeferredConstraints,
  collectStructTypeParamNames,
  collectTypeParamNames,
  declareMethodTypeParameters,
  instantiateStruct,
  isCollectionKey,
  isCollectionStruct,
  isGenericStruct,
  isMapOwner,
  isTemplateFunction,
  refuseNestedFunctionTypes,
  parameterOrigin,
  qualifiesClashing,
  refuseUninferable,
  rejectDollarInSymbolName,
  resolveStructTemplateConstraints,
  resolveTemplateConstraints,
} from "./generics"
import { moduleSymbolQualifier } from "../driver/packages"
import { checkSimdHints } from "../features/simd/hints"
import {
  FLAG_ABSTRACT,
  FLAG_COMPUTED,
  FLAG_CONST,
  FLAG_FOREIGN,
  FLAG_PREFIX,
  FLAG_STATIC,
  FLAG_TYPE_ONLY,
  FLAG_VAR,
  Node,
  NodeKind,
} from "../syntax/nodes"
import { StringMap, StringSet } from "../support/map"
import {
  DATE_GLOBAL,
  DATE_SPECIFIER,
  DATE_UTC_EXPORT,
  DATE_UTC_LOCAL,
  declaresDate,
  scanDateUses,
} from "../features/compat/date"
import {
  isTemporalTypeName,
  scanTemporalNames,
  TEMPORAL_GLOBAL,
  TEMPORAL_SPECIFIER,
  temporalExport,
} from "../features/temporal/global"
import { checkJsonRests, jsonConstraintsAt, jsonIsUtf8 } from "../features/json/typed"
import {
  checkStorageUses,
  isStorageNew,
  recheckStorage,
  storageNewNode,
} from "../features/module-storage/storage"
import { lateUses, scriptMain } from "./script"
import {
  ARRAY_SPECIFIER,
  ASYNC_STD_SPECIFIER,
  WAIT_OUTCOME_LOCAL,
  writtenSpecifier,
  arrayMethodLocal,
  arrayMethodTemplate,
  arrayMethodTemplateCount,
  collectionForEachLocal,
  FOR_EACH_ELEMENT,
  FOR_EACH_ENTRY,
  FOR_EACH_VALUE,
  COLLECTIONS_SPECIFIER,
  ERROR_NEW_LOCAL,
  FAILURE_CODE_LOCAL,
  ERROR_TEXT_LOCAL,
  ERROR_ENUM_LOCAL,
  FAILURE_NEW_LOCAL,
  FAILURE_SPECIFIER,
  FAILURE_WRAP_LOCAL,
  FAILURE_WRAP_TEXT_LOCAL,
  FAILURE_WRAP_ENUM_LOCAL,
  RESULT_CONTEXT_ENUM_LOCAL,
  RESULT_CONTEXT_ENUM_VOID_LOCAL,
  FAILURE_WITH_CONTEXT_LOCAL,
  FAILURE_WITH_TIME_LOCAL,
  FAILURE_HAS_CODE_LOCAL,
  FAILURE_HAS_CODE_TEXT_LOCAL,
  FAILURE_FIND_CAUSE_LOCAL,
  FAILURE_FIND_CAUSE_TEXT_LOCAL,
  FAILURE_CHAIN_LOCAL,
  FAILURE_CHAIN_TEXT_LOCAL,
  FAILURE_CHAIN_ENUM_LOCAL,
  FAILURE_RENDER_LOCAL,
  FAILURE_RENDER_TEXT_LOCAL,
  FAILURE_RENDER_ENUM_LOCAL,
  FAILURE_TO_LOG_JSON_LOCAL,
  FAILURE_TO_PUBLIC_LOCAL,
  FAILURE_TO_PUBLIC_JSON_LOCAL,
  RESULT_CONTEXT_LOCAL,
  RESULT_CONTEXT_TEXT_LOCAL,
  RESULT_CONTEXT_TEXT_VOID_LOCAL,
  RESULT_CONTEXT_VOID_LOCAL,
  FLOAT_REM_LOCAL,
  MATH_SPECIFIER,
  rewrittenArrayMethod,
  routedBuiltinLocal,
  JSON_CONSTRAINTS_LOCAL,
  JSON_CONSTRAINTS_SPECIFIER,
  jsonConstraintChecks,
  SORT_LOCAL,
  SORT_SPECIFIER,
  CASE_SPECIFIER,
  isCaseMethod,
  stdModuleName,
  stringMethodLocal,
} from "./std-modules"
import {
  AliasInfo,
  CGlobalInfo,
  CheckedProgram,
  ConstInfo,
  DeferredInstance,
  EnumInfo,
  FunctionSig,
  ImportBinding,
  Instantiation,
  TemplateInfo,
  STRUCT_CLASS,
  STRUCT_INTERFACE,
  StructInfo,
  StructRegistry,
  StructTemplateInfo,
} from "./program"
import { BoundsWalk, Offset, analyzeBounds, isBuiltinConversion, offsetIndex } from "../analysis/bounds"
import { isArrayWriteMethod, isAssignmentOperator, isOptionalChain, unwrapParens } from "../codegen/util"
import { checkResultLocalsHandled } from "./result"
import { isResultConstructorCall } from "../codegen/result"
import { checkHygiene } from "./hygiene"
import { checkSecretFlow } from "../features/secret/secret"
import { checkReturnValue, checkStatements, checkVoidConciseBody, refuseUnsupportedForms } from "./statements"
import { Local, STORAGE_PARAM, Scope, sourceLocal } from "./symbols"
import {
  checkCompactClass,
  checkInitializerCycle,
  resolveNewInitializers,
  refuseCompactTemplate,
  checkImplements,
  collectStructMembers,
  declaresCompact,
  declaresWide,
  declareStruct,
  isOpaqueLayout,
  markTemplateImplements,
  noteStructTypes,
  referencedStructTypes,
  signatureStructTypes,
} from "./structs"
import { handleHeaderMessage, isHandleFieldAnnotation } from "../features/handles/handles"
import { T_ERROR, T_I32, T_STRING, T_U16, T_U32, T_U8, T_VOID, TypeTable, intBits } from "./types"

export class Checker {
  ctx: CheckContext
  program: CheckedProgram
  /** The classes `declareNames` declared, whose layout checks run at the end of pass 1. */
  declared: StructInfo[]
  /** Set by `resolveInitializers`: a `new` initializer can be resolved at once. */
  importsBound: boolean
  /** Instantiations finished before then, whose initializers wait for it. */
  unresolvedInitializers: StructInfo[]

  constructor(
    table: TypeTable,
    source: SourceFile,
    file: Node,
    isEntry: boolean,
    nodeCount: i32,
    sink: DiagnosticSink,
    numberMode: i32,
    strictExports: boolean,
    packageName: string
  ) {
    this.program = new CheckedProgram(source, file, isEntry, nodeCount, packageName)
    this.program.f64Mode = numberMode === NUMBER_MODE_F64
    this.declared = []
    this.importsBound = false
    this.unresolvedInitializers = []
    this.ctx = new CheckContext(table, this.program, sink, numberMode, strictExports)
  }

  /**
   * Pass 1a: every name this module declares or imports — imports, classes,
   * interfaces, aliases and enums — with nothing resolved yet.
   *
   * It runs as the module is loaded, and `collectSignatures` only once every
   * module of the program has run it and bound its imported enums
   * (`bindTypeImports`): an enum is a type with no layout, so a signature in
   * another module that names one has to find it declared, where a class can
   * be resolved provisionally and bound later.
   */
  declareNames(): void {
    for (const stmt of this.program.file.children) {
      if (stmt.kind === NodeKind.Import) {
        // One diagnostic per import, as stage0 recovered per statement: a
        // refused import binds nothing, so the next one is still read.
        this.ctx.errored = false
        collectImports(this.ctx, stmt)
      } else if (stmt.kind === NodeKind.Class || stmt.kind === NodeKind.Interface) {
        // WP18 G5: a class or interface with type parameters is a template, not
        // a struct. It declares no layout, so it is registered beside the
        // function templates and the member loop below skips it: its members
        // are collected once per instantiation instead.
        // One diagnostic per declaration, as an enum's is: an anonymous class
        // is refused here and nowhere else (NL2018), so an earlier
        // declaration's refusal must not silence it.
        this.ctx.errored = false
        const kind = stmt.kind === NodeKind.Class ? STRUCT_CLASS : STRUCT_INTERFACE
        const what = kind === STRUCT_CLASS ? "class" : "interface"
        // Nothing is declared for a refused `integer`: the name is refused as a
        // type wherever it is written, whatever the module declares.
        if (rejectRangedIntegerName(this.ctx, stmt.children[0], what)) {
          continue
        }
        if (isGenericStruct(stmt)) {
          this.registerStructTemplate(stmt, kind)
        } else {
          // A `class Box$i32` would be one struct type with the instantiation
          // `Box<i32>` wherever either is declared (#193), so the rule a
          // template's name is held to holds here too. The struct is declared
          // all the same, so that an annotation naming it does not add a
          // second diagnostic to the first.
          rejectDollarInSymbolName(this.ctx, stmt.children[0].text, what, stmt.children[0])
          const info = declareStruct(this.ctx, stmt, kind)
          if (info !== null) {
            this.declared.push(info)
          }
        }
      } else if (stmt.kind === NodeKind.TypeAlias) {
        // Names first, resolution last: an alias may name a class declared
        // further down the file, or another alias.
        this.declareAlias(stmt)
      } else if (stmt.kind === NodeKind.Enum) {
        // An enum is complete the moment it is read — its members are
        // literals, not a right-hand side that can name something later — so
        // unlike an alias there is no second pass for it (WP23).
        this.ctx.errored = false
        this.declareEnum(stmt)
      }
    }
    // WP32: the global `Map` and `Set`, bound before any annotation is resolved.
    // Here rather than in pass 1 because it is an import, and the module it
    // names has to be loaded with the rest.
    this.importCollections()
    this.program.javaScriptHost = this.ctx.wasm || this.ctx.pageModule
    this.importMath()
    this.importSort()
    this.importArrayMethods()
    this.importCaseMethods()
    this.importFailure()
    this.importWaitOutcome()
    this.importTemporal()
    this.importDate()
    this.importJsonConstraints()
    this.ctx.errored = false
  }

  /**
   * WP57 S3d: add one to `parties` for each class and interface name this
   * module declares, generic or not, exported or not.
   */
  countStructNames(parties: StringMap): void {
    for (const info of this.declared) {
      parties.set(info.name, parties.get(info.name, 0) + 1)
    }
    for (const template of this.program.structTemplateList) {
      parties.set(template.sourceName, parties.get(template.sourceName, 0) + 1)
    }
  }

  /**
   * WP57 S3d (`docs/wp57-module-scoped-names.md` §4): give each private class
   * and interface whose name another module of the program also declares its
   * own symbol, `<package prefix><module qualifier>$.<name>`, and with it its
   * own type id. `parties` counts every module (`countStructNames`); every
   * package counts, because a struct's name carries no package prefix.
   *
   * It runs before any annotation is resolved, so no other id is built on the
   * bare one. The bare id keeps no mark of the struct that leaves it:
   * `markClashingStructs` sets every mark again once each struct has its id,
   * so neither depends on the order the modules were loaded in.
   */
  qualifyClashingStructs(parties: StringMap, entryPath: string): void {
    if (!this.ctx.strictExports) {
      return
    }
    const stem = `${this.program.symbolPrefix}${moduleSymbolQualifier(this.program.source.path, entryPath)}$.`
    for (const info of this.declared) {
      if (parties.get(info.name, 0) < 2) {
        continue
      }
      this.ctx.table.setHandle(info.type, false)
      this.ctx.table.setOpaque(info.type, false)
      if (info.exported) {
        continue
      }
      info.symbol = `${stem}${info.name}`
      info.qualified = true
      this.program.requalifyStruct(info, this.ctx.table.declaredStructOf(info.symbol, info.name))
    }
    for (const template of this.program.structTemplateList) {
      if (parties.get(template.sourceName, 0) < 2) {
        continue
      }
      template.clashes = true
      if (template.exported) {
        continue
      }
      template.symbol = `${stem}${template.sourceName}`
    }
  }

  /** Mark each clashing struct's final id (`qualifyClashingStructs`) as its declaration says, and with its module. */
  markClashingStructs(parties: StringMap): void {
    for (const info of this.declared) {
      if (parties.get(info.name, 0) < 2) {
        continue
      }
      this.ctx.table.setHome(info.type, this.program.source.path)
      if (info.handle) {
        this.ctx.table.setHandle(info.type, true)
      }
      if (isOpaqueLayout(info)) {
        this.ctx.table.setOpaque(info.type, true)
      }
    }
  }

  /**
   * WP48: marks this module's compact classes. The compilation runs it for
   * every module before any module's pass 1, since a class declared above `R`,
   * or in a module that imports `R`, may hold an `R` link and lays it out then.
   */
  markCompact(): void {
    for (const info of this.declared) {
      info.compact = info.compact || declaresCompact(this.ctx, info.decl)
      info.wide = info.wide || declaresWide(this.ctx, info.decl)
      if (info.compact) {
        this.ctx.compactNames.add(info.symbol)
      }
    }
  }

  /**
   * Pass 1, after `declareNames` and `bindTypeImports`: members and
   * signatures, then the layout checks. A struct that fails at any step is left
   * in the registry so annotations still resolve; it is the diagnostics that
   * stop the compilation, not a missing entry.
   */
  collectSignatures(): void {
    for (const stmt of this.program.file.children) {
      // Per declaration: stage0 wraps each of these in `sink.recover`, so one
      // rejected class or constant costs its own diagnostic and no more
      // (`collectSignatures` in stage0's `src/checker/index.ts`).
      this.ctx.errored = false
      // An anonymous class is pass 1a's to refuse (NL2018, `declareStruct`),
      // and that is its one diagnostic: nothing in it is swept or collected.
      if (stmt.kind === NodeKind.Class && stmt.children[0].kind === NodeKind.Empty) {
        continue
      }
      // WP33 R1: the forms the parser reads for pass 1 to refuse, before the
      // declaration is collected, so a declaration that has one reports that
      // and nothing else — an unannotated constant holding `[1, , 2]` is the
      // hole, not the missing annotation (`tests/cases/reject_expr_sweep_together`).
      // An interface is swept for its types, which a generic one resolves only
      // per instantiation (`tests/cases/reject_type_keyof_template`).
      if (
        stmt.kind === NodeKind.Class ||
        stmt.kind === NodeKind.Interface ||
        stmt.kind === NodeKind.ModuleConst ||
        stmt.kind === NodeKind.DeclareVar ||
        stmt.kind === NodeKind.FunctionDecl
      ) {
        refuseUnsupportedForms(this.ctx, stmt)
      }
      if (stmt.kind === NodeKind.Class || stmt.kind === NodeKind.Interface) {
        const refused = this.ctx.errored
        const info = this.program.struct(stmt.children[0].text)
        if (info !== null && info.decl === stmt) {
          collectStructMembers(this.ctx, info)
          // A struct the sweep refused is registered, so its name resolves,
          // but it has no layout worth checking: `implements` and definite
          // assignment would be a second diagnostic about the same declaration.
          info.poisoned = info.poisoned || refused
        }
        // WP18 G6: a generic one's constraints, for the reason
        // `registerTemplate` resolves a function's. In this loop rather than
        // at registration because a constraint may name a class declared
        // further down, which the loop above has declared by now.
        // WP18 G8: then the rules about a generic method that are its
        // declaration's, once per class, for the reason the constraints are
        // resolved here: a generic class's members are collected once per
        // instantiation. Both clear `errored` per parameter, so neither runs
        // for a declaration the sweep refused, whose refusal is its one
        // diagnostic; an instantiation still resolves the constraints lazily.
        if (!refused) {
          const template = this.program.structTemplate(stmt.children[0].text)
          if (template !== null && template.decl === stmt) {
            resolveStructTemplateConstraints(template)
            markTemplateImplements(this.program, stmt)
            refuseCompactTemplate(this.ctx, stmt)
          }
          declareMethodTypeParameters(this.ctx, stmt)
        }
      } else if (stmt.kind === NodeKind.ModuleConst) {
        this.collectConstants(stmt)
      } else if (stmt.kind === NodeKind.DeclareVar) {
        this.collectCGlobals(stmt)
      } else if (stmt.kind === NodeKind.FunctionDecl) {
        this.collectFunction(stmt)
      } else if (
        stmt.kind !== NodeKind.Import &&
        stmt.kind !== NodeKind.TypeAlias &&
        stmt.kind !== NodeKind.Enum
      ) {
        refuseTopLevelForm(this.ctx, stmt)
      }
    }
    this.ctx.errored = false

    // The checks that need every layout: `implements` compares field lists,
    // and definite assignment needs the fields.
    for (const info of this.declared) {
      this.ctx.errored = false
      if (info.kind === STRUCT_CLASS && !info.poisoned) {
        checkImplements(this.ctx, info)
        checkDefiniteAssignment(this.ctx, info)
        checkCompactClass(this.ctx, info)
      }
    }
    // Every instantiation an annotation in this module's signatures asked for
    // now has its members, and so does every struct declared here, so the two
    // checks that need both can run (WP18 G5).
    this.finishPendingStructs()
    // Every record the module's exported types name has its fields now.
    checkExportedLayouts(this.ctx)

    // Last, exactly where stage0 puts it, so two compilers report one file's
    // diagnostics in one order: every alias is resolved even when nothing
    // names it, so a broken right-hand side and a cycle are reported where
    // they are written rather than at the first use -- or never. An imported
    // one is the module that wrote it to resolve, and to report.
    for (const alias of this.program.aliasList) {
      if (alias.origin === this.program.source) {
        this.ctx.errored = false
        if (isGenericAlias(alias)) {
          checkGenericAlias(alias)
        } else {
          aliasType(alias)
        }
      }
    }
    this.ctx.errored = false
    this.qualifySymbols()
  }

  /**
   * WP32: the implicit `import { Map, Set } from "nish/collections"`
   * (docs/wp32-map.md §4.2).
   *
   * A module that names the global `Map` or `Set` — in a type or after `new` —
   * is given a binding for it, synthesised here exactly as `collectImports`
   * would have written it, so everything after this is the ordinary imported
   * generic class (`bindStructTemplateImport`). A module that declares or
   * imports a `Map` or `Set` of its own keeps its own, as it would under `tsc`,
   * and one that names neither loads nothing, so every program that compiled
   * before this compiles to the same bytes.
   */
  importCollections(): void {
    // Neither name in the text means neither can be in the tree: most modules
    // stop here without the walk.
    const text = this.program.source.text
    if (this.program.isCollections() || (text.indexOf("Map") < 0 && text.indexOf("Set") < 0)) {
      return
    }
    const names = new CollectionNames()
    scanCollectionNames(this.program.file, names, this.program, false, false)
    this.importCollection("Map", names.map)
    this.importCollection("Set", names.set)
  }

  importCollection(name: string, at: Node | null): void {
    if (at === null || this.nameTaken(name)) {
      return
    }
    for (const imp of this.program.imports) {
      if (imp.localName === name) {
        return
      }
    }
    this.program.imports.push(new ImportBinding(COLLECTIONS_SPECIFIER, name, name, at, at))
    this.program.typeNames.add(name)
  }

  /**
   * `Math.atan2`, `Math.tan` and `Math.hypot` are `std/math.ts`'s, not libm's:
   * a module that calls one is given an import of it from `nish/math`, under
   * the dotted spelling as its local name, which no declaration can take.
   * `checkMath` records that function as the call's callee, and from there it
   * is an ordinary call into a library copied like `nish/collections`. A
   * module that calls none of the three loads nothing. The gate is the scan
   * itself, not the source text, so `Math\n  .tan(x)` is found too.
   *
   * A page module (`--profile wasm`, `wasm-host`) links no libm, and
   * `--deterministic` wants libm's answers on no target, so there `Math.sin`,
   * `cos`, `exp`, `log` and `pow` are `std/math.ts`'s too, and a `%` or `%=`
   * imports `fmodF64` under `FLOAT_REM_LOCAL` for the emitter to call on a
   * float remainder. The scan is syntax, so an integer `%` loads the library
   * and copies nothing from it. Under `--deterministic` an `f64ToBits` or
   * `f32ToBits` imports `quietBitsF64` or `quietBitsF32` under
   * `routedBuiltinLocal`, so a NaN answers one set of bits everywhere, and a
   * `Number` or `parseFloat` imports `numberExact` or `parseFloatExact`, so a
   * `0x` string is read with one grammar everywhere.
   */
  importMath(): void {
    if (this.program.isMathLibrary()) {
      return
    }
    const calls: Node[] = []
    const rems: Node[] = []
    const bits: Node[] = []
    const parses: Node[] = []
    const routed = this.ctx.pageModule || this.ctx.deterministic
    scanMathCalls(
      this.program.file,
      calls,
      routed ? rems : null,
      this.ctx.deterministic ? bits : null,
      this.ctx.deterministic ? parses : null
    )
    for (const call of calls) {
      const name = call.children[0].text
      this.bindMath(`${name}F64`, `Math.${name}`, call)
    }
    if (rems.length > 0) {
      this.bindMath("fmodF64", FLOAT_REM_LOCAL, rems[0])
    }
    for (const call of bits) {
      const name = call.children[0].text
      this.bindMath(name === "f64ToBits" ? "quietBitsF64" : "quietBitsF32", routedBuiltinLocal(name), call)
    }
    for (const call of parses) {
      const name = call.children[0].text
      this.bindMath(name === "Number" ? "numberExact" : "parseFloatExact", routedBuiltinLocal(name), call)
    }
  }

  /**
   * WP64 S2: the global `Temporal` is `nish/temporal`'s. Every dotted name in
   * the subset the module spells, `Temporal.PlainDate.from` or the type
   * `Temporal.PlainDate`, is imported under that spelling, as `importMath`
   * imports `Math.atan2`; a module that declares its own `Temporal` keeps it.
   */
  importTemporal(): void {
    if (this.program.source.text.indexOf(TEMPORAL_GLOBAL) < 0 || this.nameTaken(TEMPORAL_GLOBAL)) {
      return
    }
    const names: string[] = []
    const at: Node[] = []
    scanTemporalNames(this.program.file, names, at)
    let i = 0
    while (i < names.length && i < at.length) {
      const local = names[i]
      this.program.imports.push(
        new ImportBinding(TEMPORAL_SPECIFIER, temporalExport(local), local, at[i], at[i])
      )
      if (isTemporalTypeName(local)) {
        this.program.typeNames.add(local)
      }
      i = i + 1
    }
  }

  /**
   * WP28 C-lib: under the `date` feature the global `Date` is `nish/date`'s
   * class, imported into a module that writes `new Date` or the type `Date`,
   * and `Date.UTC` is its `dateUTC`, imported under that dotted spelling as
   * `importMath` imports `Math.atan2` (`src/features/compat/date.ts`). A module that
   * declares or imports its own `Date` keeps it.
   */
  importDate(): void {
    if (
      !this.ctx.compatAllows("date") ||
      this.program.source.text.indexOf(DATE_GLOBAL) < 0 ||
      this.nameTaken(DATE_GLOBAL) ||
      declaresDate(this.program.file)
    ) {
      return
    }
    const classAt: Node[] = []
    const utcAt: Node[] = []
    scanDateUses(this.program.file, classAt, utcAt)
    if (classAt.length > 0) {
      this.program.imports.push(
        new ImportBinding(DATE_SPECIFIER, DATE_GLOBAL, DATE_GLOBAL, classAt[0], classAt[0])
      )
      this.program.typeNames.add(DATE_GLOBAL)
    }
    if (utcAt.length > 0) {
      this.program.imports.push(
        new ImportBinding(DATE_SPECIFIER, DATE_UTC_EXPORT, DATE_UTC_LOCAL, utcAt[0], utcAt[0])
      )
    }
  }

  /**
   * WP61 S1: a module with a class whose `static readonly json` gives
   * `constraints` imports `nish/json-constraints`'s checks, each under a
   * dotted local name no declaration can take; the decoder its fields write
   * calls them (`jsonReadConstraints`). The scan is syntax, as pass 1a runs
   * before any member is collected, and a module with no `constraints` loads
   * nothing, so its program links none of the module.
   */
  importJsonConstraints(): void {
    if (this.program.source.text.indexOf("constraints") < 0) {
      return
    }
    const at = jsonConstraintsAt(this.program.file)
    if (at === null) {
      return
    }
    for (const name of jsonConstraintChecks()) {
      this.program.imports.push(
        new ImportBinding(JSON_CONSTRAINTS_SPECIFIER, name, JSON_CONSTRAINTS_LOCAL + name, at, at)
      )
    }
  }

  /** Import `name` from `nish/math` as `local`, once per module. */
  bindMath(name: string, local: string, at: Node): void {
    for (const imp of this.program.imports) {
      if (imp.localName === local) {
        return
      }
    }
    this.program.imports.push(new ImportBinding(MATH_SPECIFIER, name, local, at, at))
  }

  /**
   * `s.toUpperCase()` and `s.toLowerCase()` are `std/case.ts`'s functions of
   * those names: a module that calls either as a method is given an import of
   * it under a dotted name no declaration can take, and `checkStringMethod`
   * checks the call as one to that function. The scan is syntax, so a class's
   * own `toUpperCase` loads the module too, and `Compilation.dropUnusedCase`
   * takes it out again once the receivers have types.
   */
  importCaseMethods(): void {
    const text = this.program.source.text
    if (text.indexOf("toUpperCase") < 0 && text.indexOf("toLowerCase") < 0) {
      return
    }
    const names = new StringSet()
    scanMethodCalls(this.program.file, isCaseMethod, names)
    let i = 0
    while (i < names.size()) {
      const name = names.at(i)
      this.program.imports.push(
        new ImportBinding(CASE_SPECIFIER, name, stringMethodLocal(name), this.program.file, this.program.file)
      )
      i = i + 1
    }
  }

  /**
   * `xs.sort(cmp)` is `std/sort.ts`'s `sortWith`: a module that makes a
   * `.sort(...)` call is given an import of it from `nish/sort` under
   * `SORT_LOCAL`, a dotted name no declaration can take, and `checkArrayMethod`
   * checks the call as one to that template. The scan is syntax, so a `sort`
   * method of a class loads the module too; it costs nothing, because a
   * template nothing instantiates emits nothing.
   */
  importSort(): void {
    if (
      this.program.isMathLibrary() ||
      this.program.source.text.indexOf("sort") < 0 ||
      !hasSortCall(this.program.file)
    ) {
      return
    }
    this.program.imports.push(
      new ImportBinding(SORT_SPECIFIER, "sortWith", SORT_LOCAL, this.program.file, this.program.file)
    )
  }

  /**
   * `xs.map(f)`, `xs.filter(f)`, `xs.some(f)`, `xs.every(f)`, `xs.find(f)`,
   * `xs.findIndex(f)`, `xs.forEach(f)`, `xs.reduce(f, init)` and
   * `xs.slice(...)` are `std/array.ts`'s templates: a module that calls a
   * method of one of those names is given an import of each template the call
   * may become, under `arrayMethodLocal`'s dotted name, and `checkArrayMethod`
   * checks the call as one to the template that fits. The scan is syntax, so a
   * string's `slice` loads the module too; it costs nothing, because a template
   * nothing instantiates emits nothing.
   */
  importArrayMethods(): void {
    if (this.program.isMathLibrary() || !mentionsArrayMethod(this.program.source.text)) {
      return
    }
    const names = new StringSet()
    scanMethodCalls(this.program.file, isArrayTemplateMethod, names)
    for (let i: i32 = 0; i < names.size(); i++) {
      const name = names.at(i)
      for (let k: i32 = 0; k < arrayMethodTemplateCount(name); k++) {
        const template = arrayMethodTemplate(name, k)
        this.program.imports.push(
          new ImportBinding(
            ARRAY_SPECIFIER,
            template,
            arrayMethodLocal(template),
            this.program.file,
            this.program.file
          )
        )
      }
      if (name === "forEach" && !this.program.isCollections()) {
        this.importCollectionForEach()
      }
    }
  }

  /**
   * WP67: `Error`, `Failure`, `FailureCode`, `FailureField` and
   * `PublicFailure` are `std/failure.ts`'s. A module that names one, writes
   * `new Error(...)` or a `Failure.*` call, calls `findCause`, `errorChain` or
   * `errorText`, or calls a method named `wrap`, `wrapPublic`, `context` or
   * one of the other queries, is given an import of each name it has not declared itself,
   * and of the functions those calls become under dotted locals no
   * declaration can take (`ERROR_NEW_LOCAL` and the rest). The scan is syntax, so a
   * `context` method of a class loads the module too; it costs nothing,
   * because a template nothing instantiates emits nothing. The library itself
   * imports nothing, even as the entry of another package (`nish
   * std/failure.ts` from the repository), where `isFailure` does not hold of
   * it and an import would load the file a second time.
   */
  importFailure(): void {
    const text = this.program.source.text
    if (
      this.program.isFailure() ||
      this.program.source.path === stdModuleName(FAILURE_SPECIFIER) ||
      (text.indexOf("Error") < 0 &&
        text.indexOf("Failure") < 0 &&
        text.indexOf("wrap") < 0 &&
        text.indexOf("context") < 0 &&
        text.indexOf("withContext") < 0 &&
        text.indexOf("withTime") < 0 &&
        text.indexOf("hasCode") < 0 &&
        text.indexOf("findCause") < 0 &&
        text.indexOf("errorChain") < 0 &&
        text.indexOf("errorText") < 0 &&
        text.indexOf("toLogJson") < 0 &&
        text.indexOf("toPublic") < 0) ||
      !usesFailure(this.program.file)
    ) {
      return
    }
    const at = this.program.file
    const types = ["Error", "Failure", "FailureCode", "FailureField", "PublicFailure"]
    const ownFailure = this.nameTaken("Failure") || this.program.importNamed("Failure") !== null
    for (const name of types) {
      const own = this.nameTaken(name) || this.program.importNamed(name) !== null
      if (!own || name === "FailureCode") {
        const local = own ? FAILURE_CODE_LOCAL : name
        this.program.imports.push(new ImportBinding(FAILURE_SPECIFIER, name, local, at, at))
        this.program.typeNames.add(local)
        if (name === "FailureCode") {
          this.program.failureCodeLocal = local
        }
      }
    }
    if (!ownFailure && text.indexOf("Failure") >= 0) {
      defaultFailureCode(this.program, at)
      this.program.grewNodes()
    }
    this.importFailureCall(ERROR_NEW_LOCAL, "newError")
    this.importFailureCall(ERROR_TEXT_LOCAL, "newErrorText")
    this.importFailureCall(ERROR_ENUM_LOCAL, "newErrorEnum")
    this.importFailureCall(FAILURE_NEW_LOCAL, "failureNew")
    this.importFailureCall(FAILURE_WRAP_LOCAL, "failureWrap")
    this.importFailureCall(FAILURE_WRAP_TEXT_LOCAL, "failureWrapText")
    this.importFailureCall(FAILURE_WRAP_ENUM_LOCAL, "failureWrapEnum")
    this.importFailureCall(RESULT_CONTEXT_LOCAL, "resultContext")
    this.importFailureCall(RESULT_CONTEXT_TEXT_LOCAL, "resultContextText")
    this.importFailureCall(RESULT_CONTEXT_ENUM_LOCAL, "resultContextEnum")
    this.importFailureCall(RESULT_CONTEXT_VOID_LOCAL, "resultContextVoid")
    this.importFailureCall(RESULT_CONTEXT_TEXT_VOID_LOCAL, "resultContextTextVoid")
    this.importFailureCall(RESULT_CONTEXT_ENUM_VOID_LOCAL, "resultContextEnumVoid")
    this.importFailureCall(FAILURE_WITH_CONTEXT_LOCAL, "failureWithContext")
    this.importFailureCall(FAILURE_WITH_TIME_LOCAL, "failureWithTime")
    this.importFailureCall(FAILURE_HAS_CODE_LOCAL, "failureHasCode")
    this.importFailureCall(FAILURE_HAS_CODE_TEXT_LOCAL, "failureHasCodeText")
    this.importFailureCall(FAILURE_FIND_CAUSE_LOCAL, "failureFindCause")
    this.importFailureCall(FAILURE_FIND_CAUSE_TEXT_LOCAL, "failureFindCauseText")
    this.importFailureCall(FAILURE_CHAIN_LOCAL, "failureErrorChain")
    this.importFailureCall(FAILURE_CHAIN_TEXT_LOCAL, "failureErrorChainText")
    this.importFailureCall(FAILURE_CHAIN_ENUM_LOCAL, "failureErrorChainEnum")
    this.importFailureCall(FAILURE_RENDER_LOCAL, "failureErrorText")
    this.importFailureCall(FAILURE_RENDER_TEXT_LOCAL, "failureErrorTextText")
    this.importFailureCall(FAILURE_RENDER_ENUM_LOCAL, "failureErrorTextEnum")
    this.importFailureCall(FAILURE_TO_LOG_JSON_LOCAL, "failureToLogJson")
    this.importFailureCall(FAILURE_TO_PUBLIC_LOCAL, "failureToPublic")
    this.importFailureCall(FAILURE_TO_PUBLIC_JSON_LOCAL, "failureToPublicJson")
  }

  /**
   * Sends an import of a builtin module's export that has source to that source.
   *
   * `WaitOutcome` is the one export of `nish:async` with source behind it
   * (`std/async.ts`), so an import of it is sent there. A module that imports a
   * bounded wait is given an import of its own under a local no declaration
   * can take, because the wait has that type whether or not the program names
   * it. `nish/async` as the program wrote it is refused: one module, one
   * spelling. That is said here and not where a specifier resolves, because by
   * then the imports this makes are spelled the same way.
   *
   * `fileCreate` and `FileWriter` of `nish:fs` go to `nish:string` the same
   * way, where a write handle has its source (`isFileWriterImport`).
   */
  importWaitOutcome(): void {
    let refused: Node = this.program.file
    let bounded = false
    for (const imp of this.program.imports) {
      if (isFileWriterImport(imp.specifier, imp.importedName)) {
        imp.specifier = STRING_SPECIFIER
      } else if (imp.specifier === ASYNC_STD_SPECIFIER) {
        if (imp.decl !== refused) {
          refused = imp.decl
          this.ctx.errored = false
          this.ctx.errorAtSpecifier(
            imp.decl,
            `\`${ASYNC_STD_SPECIFIER}\` is the builtin module \`${ASYNC_SPECIFIER}\`: import \`WaitOutcome\` from \`${ASYNC_SPECIFIER}\``
          )
        }
      } else if (imp.specifier === ASYNC_SPECIFIER) {
        if (imp.importedName === "WaitOutcome") {
          imp.specifier = ASYNC_STD_SPECIFIER
        } else if (isBoundedWait(imp.importedName)) {
          bounded = true
        }
      }
    }
    if (bounded) {
      const at = this.program.file
      this.program.imports.push(
        new ImportBinding(ASYNC_STD_SPECIFIER, "WaitOutcome", WAIT_OUTCOME_LOCAL, at, at)
      )
      this.program.typeNames.add(WAIT_OUTCOME_LOCAL)
    }
  }

  importFailureCall(local: string, exported: string): void {
    const at = this.program.file
    this.program.imports.push(new ImportBinding(FAILURE_SPECIFIER, exported, local, at, at))
  }

  /**
   * The `nish/collections` templates a `.forEach(...)` call on a `Map` or a
   * `Set` becomes (`checkCollectionForEach`), imported for the reason the
   * array ones are: the call is scanned by name before any type is known. One
   * that no call instantiates emits nothing and is left out of the dumps
   * (`isUnusedArrayImport`), and so is `std/collections.ts` when nothing else
   * loaded it.
   */
  importCollectionForEach(): void {
    this.importCollectionTemplate(FOR_EACH_ENTRY)
    this.importCollectionTemplate(FOR_EACH_VALUE)
    this.importCollectionTemplate(FOR_EACH_ELEMENT)
  }

  /** Imports the `nish/collections` template `template` under its dotted local (`collectionForEachLocal`). */
  importCollectionTemplate(template: string): void {
    this.program.imports.push(
      new ImportBinding(
        COLLECTIONS_SPECIFIER,
        template,
        collectionForEachLocal(template),
        this.program.file,
        this.program.file
      )
    )
  }

  /**
   * WP21 S1: put every symbol this module declares inside its package.
   *
   * One place, and after every signature exists, so a free function, a method
   * (`Owner.method`) and a constructor are scoped by the same line of code and
   * nothing added later can forget to be. The root package's prefix is empty,
   * which is why a single-package program — every program that could be
   * compiled before this existed — emits exactly the symbols it always did.
   *
   * `main` needs no exception: only the entry module may declare it, and the
   * entry module is the root package by construction (`Compilation` derives
   * every other module's package by comparing it with the entry's own). Nor
   * does WP57 S1's module qualifier need one here: it is applied separately,
   * by `qualifyClashing`, only to a private free function whose bare symbol
   * clashes, and the entry's exported `main` is never one.
   *
   * A `declare function` is the exception that is not a symbol of the package
   * at all: it names a C function, and C has one namespace, so it keeps the
   * name as written wherever it is declared (`docs/LANGUAGE.md` "Calling C").
   * The fact table it shares a key in holds the same facts for every
   * declaration that agrees, and `Compilation.rejectSymbolClashes` refuses two
   * that do not.
   */
  qualifySymbols(): void {
    const prefix = this.program.symbolPrefix
    if (prefix.length === 0) {
      return
    }
    for (const sig of this.program.functions) {
      // Pass 1b appends an imported signature to the importer's `functions`
      // (`src/program.ts`), where stage0 leaves that list holding only what
      // the module declares. It has not run yet, but qualifying an imported
      // symbol would rename the *exporter's* function, so say so rather than
      // depend on the order.
      // WP18: an instantiation's symbol carries the prefix from the moment it is
      // minted, because it may be created on either side of this pass — a
      // signature annotation that names `Box<i32>` runs before it, and a
      // `new Box<i32>(v)` in a body runs long after. Qualifying it again would
      // spell the package twice.
      // A member of a struct whose symbol is qualified (WP57 S3d) is spelled
      // from that symbol, which starts with the prefix already.
      const owner = sig.owner
      if (
        sig.instance === null &&
        !sig.foreign() &&
        sig.definedIn(this.program.source) &&
        (owner === null || !owner.qualified)
      ) {
        sig.name = `${prefix}${sig.name}`
      }
    }
  }

  /**
   * Give each free function this module defines whose bare symbol would clash
   * (`qualifiesClashing`, in `src/checker/generics.ts`) its module-qualified symbol,
   * `<prefix><qualifier>$.<name>` (WP57 S1, `docs/wp57-module-scoped-names.md`
   * §4). `Compilation.qualifyClashingSymbols` runs this for every module
   * before any import is bound, so an importer copies the final symbol. A
   * method or constructor is named after its class and is never in reach, and
   * a template's instantiations are named when they are minted
   * (`templateSymbol`). The qualifier is spelled only once a function needs it,
   * so a module with no clash allocates nothing here.
   *
   * `qualifiesClashing` reads each peer's functions by source name, so
   * renaming one here does not change the answer for the next.
   *
   * `$` cannot appear in a declared name and `.` cannot appear in a qualifier,
   * so `lib_util$.helper` is spelled like no declared function, method or
   * instantiation; the clash check still runs over the result, which is what
   * refuses two modules whose paths reduce to one qualifier.
   */
  qualifyClashing(peers: CheckContext[], modulePath: string, entryPath: string): void {
    const prefix = this.program.symbolPrefix
    let qualifier = ""
    for (const sig of this.program.functions) {
      if (
        sig.owner === null &&
        sig.instance === null &&
        !sig.foreign() &&
        sig.definedIn(this.program.source) &&
        qualifiesClashing(peers, this.ctx, sig.sourceName, sig.exported)
      ) {
        if (qualifier.length === 0) {
          qualifier = moduleSymbolQualifier(modulePath, entryPath)
        }
        sig.name = `${prefix}${qualifier}$.${sig.sourceName}`
      }
    }
  }

  /**
   * One `type X = T;`. The name goes in now and the right-hand side is
   * resolved later; the language shares one declaration namespace, so a clash
   * with a function, class, interface or constant reads the same way whichever
   * came first.
   */
  declareAlias(stmt: Node): void {
    const nameNode = stmt.children[0]
    const name = nameNode.text
    if (builtinTypeName(name)) {
      this.ctx.error(nameNode, `\`${name}\` is a built-in type name and cannot be used for a type alias`)
      return
    }
    if (this.nameTaken(name)) {
      this.ctx.error(nameNode, `\`${name}\` is already declared in this module`)
      return
    }
    const info = new AliasInfo(name, stmt, this.program.source, this.ctx)
    info.exported = isExported(stmt)
    this.program.addAlias(info)
  }

  /**
   * Whether a top-level declaration has already claimed `name` in this module.
   * A generic template counts (WP18): it is a `function` however it is spelled,
   * and it shares the one declaration namespace with everything else, so an
   * `enum` and a `function f<T>()` of the same name clash whichever was written
   * first. Listing every kind in one test is what keeps that symmetric.
   */
  nameTaken(name: string): boolean {
    return (
      this.program.aliases.has(name) ||
      this.program.enums.has(name) ||
      this.program.structs.has(name) ||
      this.program.structTemplates.has(name) ||
      this.program.templates.has(name) ||
      this.ctx.sigs.has(name) ||
      this.program.constants.has(name) ||
      this.program.cGlobals.has(name)
    )
  }

  /**
   * One `enum X { A = 1, B }` (WP23). A distinct type with `i32`
   * representation, complete the moment it is read: the members are literals,
   * so they are folded here and `Kind.If` lowers to its integer with no symbol
   * and no table. Phase 0 owns the shape of an initialiser — anything that is
   * not a numeric literal is refused there — and what is left is what needs
   * the type model: an integer, in range, under a name nothing else has taken.
   */
  declareEnum(stmt: Node): void {
    const nameNode = stmt.children[0]
    const name = nameNode.text
    // `declare` is written first, so it is the refusal (WP33 R1).
    if ((stmt.flags & FLAG_FOREIGN) !== 0) {
      this.ctx.error(stmt, "`declare enum` is not supported")
      return
    }
    if (builtinTypeName(name)) {
      this.ctx.error(nameNode, `\`${name}\` is a built-in type name and cannot be used for an enum`)
      return
    }
    if ((stmt.flags & FLAG_CONST) !== 0) {
      this.ctx.error(
        stmt,
        "`const enum` is not supported: an enum member is already folded to its integer, so `const` would ask for nothing"
      )
      return
    }
    const members = stmt.children[1]
    if (members.children.length === 0) {
      this.ctx.error(nameNode, `Enum \`${name}\` must declare at least one member`)
      return
    }
    const type = this.ctx.table.declaredEnumOf(name)
    if (this.program.asyncLibrary && name === "WaitOutcome") {
      this.ctx.table.waitOutcome = type
    }
    const info = new EnumInfo(
      name,
      stmt,
      this.program.source,
      type,
      this.ctx.table.nameOf(type),
      isExported(stmt)
    )
    // Phase 0 has seen to it that a string enum's members are all string
    // literals, so its first member says which kind this is.
    const isString = members.children[0].children[1].kind === NodeKind.String
    const strings = new StringMap()
    let next = toI64(0)
    for (const member of members.children) {
      const memberName = member.children[0].text
      if (info.hasMember(memberName)) {
        this.ctx.error(member.children[0], `Duplicate member \`${memberName}\` in enum \`${name}\``)
        return
      }
      if (isString) {
        // A string member is its ordinal, so two members of one string would
        // be two values `tsc` reads as one: the string has to name one member.
        const text = member.children[1].text
        if (strings.has(text)) {
          const first = info.memberNames[strings.get(text, 0)]
          this.ctx.error(
            member.children[1],
            `Enum member \`${name}.${memberName}\` repeats the string of \`${name}.${first}\`: each member of a string enum has its own string, because the string is how JSON and \`String\` name the member`
          )
          return
        }
        if (!jsonIsUtf8(text)) {
          this.ctx.error(
            member.children[1],
            `Enum member \`${name}.${memberName}\` is not valid UTF-8: a string enum's values are written to and matched against JSON, which is UTF-8`
          )
          return
        }
        strings.set(text, info.memberNames.length)
        info.addStringMember(memberName, text)
        continue
      }
      let value = next
      const initializer = member.children[1]
      if (initializer.kind !== NodeKind.Empty) {
        const literal = enumMemberValue(initializer)
        if (!literal.known) {
          this.ctx.error(initializer, `Enum member \`${name}.${memberName}\` must be an integer literal`)
          return
        }
        value = literal.value
      }
      if (value < I32_MIN || value > I32_MAX) {
        this.ctx.error(member, `Enum member \`${name}.${memberName}\` does not fit in i32`)
        return
      }
      info.addMember(memberName, toI32(value))
      next = value + toI64(1)
    }
    if (this.nameTaken(name)) {
      this.ctx.error(nameNode, `\`${name}\` is already declared in this module`)
      return
    }
    if (isString) {
      this.ctx.table.markStringEnum(type, info.memberStrings, info.memberNames)
    }
    this.program.addEnum(info)
  }

  /** One `function` declaration: its signature, its name, and `main`. */
  collectFunction(stmt: Node): void {
    if (rejectRangedIntegerName(this.ctx, stmt.children[0], "function")) {
      return
    }
    // WP29: a function with a function-typed parameter is a template too,
    // with or without type parameters, because each callee it is given names
    // a different function.
    if (isTemplateFunction(stmt)) {
      this.registerTemplate(stmt)
      return
    }
    const sig = collectFunctionSignature(this.ctx, stmt)
    const name = sig.sourceName
    attachOverloads(this.ctx, sig, -1, name)
    if (rejectDollarInSymbolName(this.ctx, name, "function", stmt.children[0])) {
      return
    }
    // Three messages rather than one, because stage0 has three here and a
    // clash is the one thing a reader looks up by its words. A second function
    // of the same name is a duplicate; a name a class or interface already has
    // says so; everything else in the one declaration namespace -- an alias, an
    // enum, a module constant -- reads the way every other clash reads. The
    // order is stage0's `registerFunction`, and so is the node each is
    // reported at: this one at the statement, the two below at the name.
    if (this.ctx.sigs.has(name) || this.program.templates.has(name)) {
      this.ctx.error(stmt, `Duplicate function \`${name}\``)
      return
    }
    if (this.program.structs.has(name)) {
      this.ctx.error(stmt.children[0], `\`${name}\` is already declared as a class or interface`)
      return
    }
    if (this.nameTaken(name)) {
      this.ctx.error(stmt.children[0], `\`${name}\` is already declared in this module`)
      return
    }
    this.ctx.addFunction(sig)
    if (sig.exported) {
      this.program.exports.set(name, this.program.functions.length - 1)
    }
    if (name === "main" && sig.exported) {
      // Reported, not returned: stage0 marks the entry anyway, so a module that
      // wrongly declares `main` is still checked as one that has it and the
      // reader gets every follow-on error at once (`tests/link/main_in_import`).
      if (!this.program.isEntry) {
        this.ctx.error(stmt.children[0], "Only the entry module may declare `export function main`")
      }
      markEntryMain(this.ctx, sig)
    }
  }

  /**
   * WP18: one generic function declaration. A template shares the declaration
   * namespace with everything else — it is a `function` however it is spelled —
   * but it is not a signature: it has no types until an instantiation binds its
   * parameters, so it never joins `sigs` or `program.functions`.
   */
  registerTemplate(stmt: Node): void {
    const nameNode = stmt.children[0]
    const name = nameNode.text
    // A generic `declare function` arrives here rather than at
    // `collectFunctionSignature`, because a function with type parameters is a
    // template before it is anything else. Stage0 refuses it in
    // `collectFunctionTemplate` with these words, so stage1 does too (WP27 S1).
    if ((stmt.flags & FLAG_FOREIGN) !== 0) {
      this.ctx.error(
        stmt,
        "`declare function` cannot be generic: a C symbol is one function, not a template to instantiate"
      )
      return
    }
    // The order is stage0's: the name's own rules before the ones about what
    // else is declared, because that is the order `collectFunctionTemplate`
    // and `registerTemplate` run in over there.
    if (name.startsWith("nish_")) {
      this.ctx.error(nameNode, "Function names starting with `nish_` are reserved for the runtime")
      return
    }
    if (rejectDollarInSymbolName(this.ctx, name, "function", nameNode)) {
      return
    }
    if (this.nameTaken(name)) {
      this.ctx.error(nameNode, `\`${name}\` is already declared in this module`)
      return
    }
    const template = new TemplateInfo(name, stmt, this.program.source, this.ctx)
    template.exported = isExported(stmt)
    template.typeParams = collectTypeParamNames(stmt)
    if (template.exported && name === "main") {
      this.ctx.error(
        nameNode,
        "`main` cannot be generic: the entry point is called by the C runtime, which has no type arguments to give it"
      )
      return
    }
    if (refuseUninferable(this.ctx, stmt, template.typeParams, name)) {
      return
    }
    if (refuseNestedFunctionTypes(this.ctx, stmt)) {
      return
    }
    this.program.addTemplate(template)
    // WP18 G6: here, once, so a constraint that names nothing a constraint may
    // name is reported against the declaration even when nothing calls it.
    resolveTemplateConstraints(template)
  }

  /**
   * WP18 G5: one generic class or interface declaration. It shares the single
   * declaration namespace with everything else, and like a function template it
   * never becomes a layout: `Box` has no fields until an instantiation binds its
   * parameters, so it is not in `structs` and `Box` on its own is not a type.
   */
  registerStructTemplate(stmt: Node, kind: i32): void {
    const nameNode = stmt.children[0]
    const name = nameNode.text
    const what = kind === STRUCT_CLASS ? "class" : "interface"
    // WP27 S4.1: a C struct has one layout, and a template has none until `T`
    // is bound. An abstract or interface `declare` is refused by its header.
    if (kind === STRUCT_CLASS && (stmt.flags & (FLAG_FOREIGN | FLAG_ABSTRACT)) === FLAG_FOREIGN) {
      this.ctx.error(
        stmt,
        "A generic `declare class` is not supported: a C struct layout has no type parameters"
      )
      return
    }
    if (name.length === 0) {
      this.ctx.error(stmt, kind === STRUCT_CLASS ? "Classes must be named" : "Interfaces must be named")
      return
    }
    if (name.startsWith("nish_")) {
      this.ctx.error(nameNode, "Names starting with `nish_` are reserved for the runtime")
      return
    }
    if (rejectDollarInSymbolName(this.ctx, name, what, nameNode)) {
      return
    }
    if (this.program.structs.has(name) || this.program.structTemplates.has(name)) {
      this.ctx.error(nameNode, `Duplicate declaration of \`${name}\``)
      return
    }
    if (this.ctx.sigs.has(name) || this.program.templates.has(name)) {
      this.ctx.error(nameNode, `\`${name}\` is already declared as a function`)
      return
    }
    if (this.nameTaken(name)) {
      this.ctx.error(nameNode, `\`${name}\` is already declared in this module`)
      return
    }
    // WP53 §4a H: a class owning a C pointer is a handle class, and a handle
    // class has no type parameters.
    if (kind === STRUCT_CLASS) {
      for (const member of stmt.children[3].children) {
        if (
          member.kind === NodeKind.Field &&
          (member.flags & FLAG_STATIC) === 0 &&
          isHandleFieldAnnotation(member.children[1])
        ) {
          this.ctx.error(nameNode, handleHeaderMessage(name, "have type parameters"))
          return
        }
      }
    }
    const template = new StructTemplateInfo(name, kind, stmt, this.program.source, this.ctx)
    template.exported = isExported(stmt)
    template.typeParams = collectStructTypeParamNames(stmt)
    this.program.addStructTemplate(template)
  }

  /**
   * Pass 3 (WP18): check every instantiation's body, to a fixed point. Each one
   * may request more, and the queue is drained rather than recursed into, so
   * `from` is a chain of requests and not a call stack.
   */
  drainInstantiations(): boolean {
    const worked = this.ctx.pending.length > 0 || this.ctx.pendingFinish.length > 0
    this.finishPendingStructs()
    let at = 0
    while (at < this.ctx.pending.length) {
      const info = this.ctx.pending[at]
      at = at + 1
      // Appended here rather than at the request, so that `functions` is in the
      // order the bodies are checked and the emitter walks it the same way. A
      // method of an instantiated class is the exception: `collectStructMembers`
      // appended it where a declared class's method is appended, which keeps an
      // instantiated class's functions together and in member order. An
      // instantiation of a generic method (WP18 G8) is a request, not a member
      // collected with its class, so it has a template and is appended here
      // like a function's.
      if (info.template !== null) {
        this.program.functions.push(info.sig)
      }
      this.checkInstanceBody(info)
      this.finishPendingStructs()
    }
    this.ctx.pending = []
    return worked
  }

  /**
   * Hold every `new` field initializer to its rule. It needs the constructor
   * of the class it names, which may be imported, so it runs once every
   * module's imports are bound (`Compilation`), for the declared classes and
   * the instantiations pass 1 finished before then.
   */
  resolveInitializers(): void {
    this.importsBound = true
    for (const info of this.declared) {
      if (info.kind === STRUCT_CLASS && !info.poisoned) {
        resolveNewInitializers(this.ctx, info)
      }
    }
    for (const info of this.unresolvedInitializers) {
      resolveNewInitializers(this.ctx, info)
    }
    this.unresolvedInitializers = []
    this.ctx.errored = false
  }

  /**
   * Refuse a class whose initializers construct it again. After every
   * module's `resolveInitializers`, because the loop may pass through an
   * imported class. An instantiation is never in one: an initializer cannot
   * `new` a generic class. `reported` is shared by every module, so a cycle
   * through two of them is reported once.
   */
  checkInitializerCycles(reported: StringSet): void {
    for (const info of this.declared) {
      if (info.kind === STRUCT_CLASS && !info.poisoned) {
        checkInitializerCycle(this.ctx, info, reported)
      }
    }
    this.ctx.errored = false
  }

  /**
   * The `implements` and definite-assignment checks owed by struct
   * instantiations, run once every struct in the module has its members.
   *
   * They cannot run at the request, because an annotation that names `Box<i32>`
   * may be resolved before the interface `Box` implements has been collected —
   * the same reason a *declared* struct's two checks are a sub-pass of their
   * own rather than the tail of `collectStructMembers`.
   */
  finishPendingStructs(): void {
    let at = 0
    while (at < this.ctx.pendingFinish.length) {
      const info = this.ctx.pendingFinish[at]
      at = at + 1
      this.ctx.errored = false
      if (info.kind === STRUCT_CLASS && !info.poisoned) {
        if (this.importsBound) {
          resolveNewInitializers(this.ctx, info)
        } else {
          this.unresolvedInitializers.push(info)
        }
        checkImplements(this.ctx, info)
        checkDefiniteAssignment(this.ctx, info)
      }
    }
    this.ctx.pendingFinish = []
    this.ctx.errored = false
  }

  /** One instantiation's body, over its own side tables and with its own type bindings. */
  checkInstanceBody(info: Instantiation): void {
    const savedBindings = this.ctx.typeBindings
    const savedInstance = this.ctx.currentInstance
    const savedStruct = this.ctx.currentStructInstance
    this.program.enterInstance(info)
    const savedFunctions = this.ctx.functionBindings
    this.ctx.typeBindings = info.bindings
    this.ctx.functionBindings = info.functionBindings
    this.ctx.currentInstance = info
    // A method of an instantiated class continues its class's chain: a body
    // that names `Box<T[]>` expands exactly as a field of that type would.
    this.ctx.currentStructInstance = info.owner
    this.checkFunctionBody(info.sig)
    this.ctx.currentStructInstance = savedStruct
    this.ctx.currentInstance = savedInstance
    this.ctx.typeBindings = savedBindings
    this.ctx.functionBindings = savedFunctions
    this.program.leaveInstance()
  }

  /**
   * `const NAME: T = <constant expression>` at the top level. The initialiser
   * is *not* folded here: it may name a constant imported from a module that
   * has not been checked yet, so folding waits until every module has its
   * signatures.
   */
  collectConstants(stmt: Node): void {
    // A `var` is Phase 0's (NL1036), which stops the module before this, and
    // a top-level `let` the pass 1 sweep's (`refuseUnsupportedForms`), which
    // has refused it already.
    if ((stmt.flags & (FLAG_CONST | FLAG_VAR)) === 0) {
      return
    }
    const exported = isExported(stmt)
    for (const decl of stmt.children[0].children) {
      const name = decl.children[0].text
      if (decl.children[2].kind !== NodeKind.Empty && this.collectStorage(decl, name, exported)) {
        continue
      }
      if (decl.children[1].kind === NodeKind.Empty) {
        this.ctx.error(decl.children[0], `Module constant \`${name}\` needs a type annotation`)
        continue
      }
      if (decl.children[2].kind === NodeKind.Empty) {
        this.ctx.error(decl.children[0], `Module constant \`${name}\` needs an initialiser`)
        continue
      }
      const type = resolveType(decl.children[1], this.ctx)
      if (
        type !== T_ERROR &&
        this.ctx.table.isArray(type) &&
        unwrapParens(decl.children[2]).kind === NodeKind.Array
      ) {
        this.collectTable(decl, name, exported, type)
        continue
      }
      if (type !== T_ERROR && !isConstantType(type)) {
        const spelled = this.ctx.table.typeName(type)
        this.ctx.error(
          decl.children[1],
          `Module constant \`${name}\` must be a number, boolean, string, or a \`readonly\` array of numbers written out as a literal, not ${spelled}; there is no top-level code to build anything else`
        )
        continue
      }
      if (this.nameTaken(name)) {
        this.ctx.error(decl.children[0], `\`${name}\` is already declared in this module`)
        continue
      }
      const info = new ConstInfo(name, type, decl, this.program.source)
      info.exported = exported
      info.scope = this.program
      this.program.addConstant(info)
    }
  }

  /** `declare const environ: CPtr` or `declare let optind: i32`: C extern variables (WP99 S8). */
  collectCGlobals(stmt: Node): void {
    for (const decl of stmt.children[0].children) {
      const name = decl.children[0].text
      const info = checkCGlobal(this.ctx, stmt, decl)
      if (info === null) {
        continue
      }
      if (this.nameTaken(name)) {
        this.ctx.error(decl.children[0], `\`${name}\` is already declared in this module`)
        continue
      }
      info.exported = isExported(stmt)
      this.program.addCGlobal(name, info)
    }
  }

  /**
   * `const TAB: readonly u8[] = [0, 1, 2]` at the top level: a constant
   * table (`docs/LANGUAGE.md`, "Constant tables"). Its elements are folded
   * with the other constants, once every module has its signatures.
   */
  collectTable(decl: Node, name: string, exported: boolean, type: i32): void {
    const table = this.ctx.table
    const elem = table.refOf(type)
    if (!isTableElement(elem)) {
      this.ctx.error(
        decl.children[1],
        `Constant table \`${name}\` cannot hold ${table.typeName(elem)}: a table holds i8, i16, u8, u16, u32, i32, i64 or f64, the numbers whose bytes are their value`
      )
      return
    }
    const readonly = `readonly ${table.typeName(elem)}[]`
    if (!table.isReadonlyArray(type)) {
      this.ctx.error(
        decl.children[1],
        `Constant table \`${name}\` must be declared \`${readonly}\`: its elements are constant data that nothing may write, and a \`${table.typeName(type)}\` could be written through`
      )
      return
    }
    if (unwrapParens(decl.children[2]).children.length === 0) {
      this.ctx.error(
        decl.children[2],
        `Constant table \`${name}\` has no elements; a table holds at least one`
      )
      return
    }
    if (this.nameTaken(name)) {
      this.ctx.error(decl.children[0], `\`${name}\` is already declared in this module`)
      return
    }
    const info = new ConstInfo(name, type, decl, this.program.source)
    info.exported = exported
    info.scope = this.program
    info.table = true
    info.storageElem = elem
    this.program.addConstant(info)
  }

  /**
   * WP50 S3: `const sim = new Array<Sim>(4)` at the top level is module
   * storage (`src/features/module-storage/storage.ts`). Answers false when `decl` is not a
   * storage `new`, so it is collected as a constant. The element and the
   * length are checked when constants fold, once every interface knows
   * whether a class implements it.
   */
  collectStorage(decl: Node, name: string, exported: boolean): boolean {
    const init = storageNewNode(decl.children[2])
    if (init.kind !== NodeKind.New || init.children[0].kind !== NodeKind.Ident) {
      return false
    }
    const typed = typedArrayElement(init.children[0].text)
    if (!isStorageNew(init, typed)) {
      return false
    }
    const typeArgs = init.children[1]
    let elem = typed
    if (typed < 0) {
      if (typeArgs.children.length !== 1) {
        this.ctx.error(init, "`new Array` needs exactly one type argument, e.g. `new Array<number>(n)`")
        return true
      }
      elem = resolveType(typeArgs.children[0], this.ctx)
    } else if (typeArgs.children.length > 0) {
      this.ctx.error(init, `\`new ${init.children[0].text}\` takes no type argument`)
      return true
    }
    if (elem === T_ERROR) {
      return true
    }
    const type = this.ctx.table.arrayOf(elem)
    if (decl.children[1].kind !== NodeKind.Empty) {
      const declared = resolveType(decl.children[1], this.ctx)
      if (declared !== T_ERROR && declared !== type) {
        this.ctx.error(
          decl.children[1],
          `Module storage \`${name}\` is declared ${this.ctx.table.typeName(declared)} but its \`new\` makes ${this.ctx.table.typeName(type)}; annotate it ${this.ctx.table.typeName(type)}, or leave the annotation off`
        )
        return true
      }
    }
    if (this.nameTaken(name)) {
      this.ctx.error(decl.children[0], `\`${name}\` is already declared in this module`)
      return true
    }
    const info = new ConstInfo(name, type, decl, this.program.source)
    info.exported = exported
    info.scope = this.program
    info.storage = true
    info.storageElem = elem
    this.program.addConstant(info)
    return true
  }

  /**
   * Pass 2: every body, now that every callee in the program is known.
   * Recovery is per statement, so one bad expression costs one statement's
   * worth of checking and the rest of the function is still checked — the
   * granularity stage0's `try` per statement gives it, and `errored` in
   * `context.ts` is how a language without exceptions reaches it.
   */
  checkBodies(): void {
    this.checkScript()
    reportLateConstants(this.ctx)
    for (const sig of this.program.functions) {
      // WP18 G5: a method of an instantiated class is already in this list —
      // `collectStructMembers` put it where a declared class's method goes —
      // but its body means something only with its own tables and type bindings
      // installed, so `drainInstantiations` is what checks it.
      // WP29: a lifted arrow was checked where it was written, inside the body
      // of the function this loop is on when it is appended.
      if (sig.instance === null && !sig.lifted && sig.definedIn(this.program.source)) {
        this.checkFunctionBody(sig)
      }
    }
    // An instantiation a body asked for collects its fields here, after
    // `collectSignatures` drained the list.
    checkExportedLayouts(this.ctx)
  }

  /**
   * The `CPtr` parameters no C callback accounts for, once every instantiation
   * is checked: a function given to a function parameter is registered by the
   * instantiation that passes it on to C, in whichever module declares it.
   */
  checkCPtrParams(): void {
    reportCPtrParams(this.ctx)
  }

  /**
   * The rules an entry module's top-level code keeps so that the same source
   * means the same thing natively and under Node (`src/checker/script.ts`). Natively
   * the code runs as `main`, after everything is declared; under Node it runs
   * where it stands, in the module's own scope. So a value the code could
   * reach must be declared above it, and a variable of the code may not share
   * a name with anything the module declares or imports.
   */
  checkScript(): void {
    const main = scriptMain(this.program.file)
    if (main === null) {
      return
    }
    for (const late of lateUses(this.program.file, main)) {
      const name = late.name
      const constant = this.program.constant(name.text)
      if (constant !== null) {
        const reader = constant.lateReader
        if (reader !== null && reader.decl.start < late.stmt.start) {
          continue // `reportLateConstants` names the higher line, and reports it
        }
        constant.lateReader = null
      }
      const line = this.program.source.lineOf(late.stmt.start)
      this.ctx.errored = false // each declaration has to move, so each is reported
      this.ctx.error(
        name,
        `\`${name.text}\` is declared below the top-level code on line ${line} that reaches it: under Node a top-level statement runs where it stands, before the declarations after it exist, so declare it above that line`
      )
    }
    for (const stmt of main.children[3].children) {
      if (stmt.kind !== NodeKind.Var) {
        continue
      }
      for (const decl of stmt.children[0].children) {
        const name = decl.children[0]
        if (name.kind !== NodeKind.Ident) {
          continue
        }
        this.program.scriptLocals.add(name.text)
        if (this.nameTaken(name.text) || this.program.builtinImport(name.text) !== null) {
          this.ctx.error(
            name,
            `\`${name.text}\` is a variable of the top-level code and also a name the module declares or imports: under Node both live in the one module scope, so rename one`
          )
        }
      }
    }
  }

  checkFunctionBody(sig: FunctionSig): void {
    this.ctx.current = sig
    this.ctx.errored = false
    this.ctx.loopKinds = []
    this.ctx.loopBreaks = []
    this.ctx.loopLabels = []
    this.ctx.loopFrames = []
    this.ctx.switchFrames = []
    this.ctx.flowFrames = []
    // A path's variable stands for it within one body only.
    this.ctx.pathLocals = []
    this.ctx.pathRoots = []
    this.ctx.pathKeys = []
    this.ctx.pathNodes = []
    const scope = new Scope(null)
    let i = 0
    while (i < sig.paramNames.length) {
      // WP29: a compile-time function parameter is no local at all. The body
      // reaches it through `ctx.functionBindings`, and only by calling it or
      // passing it on, so there is nothing for a scope to hold.
      if (sig.isCompileTime(i)) {
        i = i + 1
        continue
      }
      // A parameter is an SSA value, so it is immutable, and `this` is one
      // too — which is what makes `this = x` a parameter assignment error.
      const local = new Local(sig.paramNames[i], sig.paramTypes[i], false, STORAGE_PARAM)
      local.origin = parameterOrigin(this.ctx, sig, i)
      local.typedArray = parameterSpelling(this.ctx, sig, sig.paramNames[i])
      if (isOptionalParameter(this.ctx, sig, i)) {
        this.ctx.optionalLocals.push(local)
      }
      if (!scope.declare(local)) {
        this.ctx.error(sig.decl, `Duplicate parameter \`${sig.paramNames[i]}\``)
      }
      i = i + 1
    }
    checkSignatureBody(this.ctx, sig, scope, false)
    this.ctx.current = null
  }

  /**
   * Pass 1b: bind each import to what the exporting module actually exports.
   * `targets[i]` is the checked program `imports[i]`'s specifier resolved to;
   * the caller builds that list because module loading is the driver's job,
   * not the checker's.
   */
  /**
   * Fold every constant this module declares. Separate from collecting them
   * because an initialiser may name a constant imported from a module that
   * has not been checked yet, so nothing may fold until every module has its
   * signatures.
   */
  foldConstants(): void {
    for (const info of this.program.constantList) {
      if (info.origin === this.program.source) {
        // Per constant, as `sink.recover(() => constValue(info))` makes it in
        // stage0: a cycle is reported once for each constant in it, not once
        // for the program (`tests/cases/reject_const_cycle`).
        this.ctx.errored = false
        foldConstant(this.ctx, info)
      }
    }
    this.ctx.errored = false
  }

  /**
   * The layouts an imported class or function drags in with it. `import
   * { Box }` where `Box.all(): Item[]` gives this module `Item` values it can
   * call methods on and read fields of, and both the checker and the emitter
   * need the layout — a `%struct.Item = type opaque` would make a field access
   * impossible to emit. Run after *every* module is bound, so that a struct
   * reached through a chain of modules does not depend on the binding order.
   */
  closeReachableStructs(declared: StructRegistry): void {
    const pending: StructInfo[] = []
    const seen = new StringSet()
    for (const imp of this.program.imports) {
      const struct = imp.struct
      if (struct !== null) {
        // The imported class itself is already registered under its name.
        seen.add(struct.symbol)
        pending.push(struct)
      }
      // An imported *function* drags its types in the same way: `parse(): Node`
      // hands this module `Node` values with no mention of `Node` anywhere.
      const sig = imp.sig
      if (sig !== null) {
        const types: i32[] = []
        signatureStructTypes(this.ctx.table, sig, types)
        this.reachAll(declared, seen, pending, types)
      }
      // So does an imported module storage: `cells[0].v` reads a `Cell` this
      // module may never name (`tests/link/storage_import_record`).
      const constant = imp.constant
      if (constant !== null) {
        const types: i32[] = []
        noteStructTypes(this.ctx.table, constant.type, types)
        this.reachAll(declared, seen, pending, types)
      }
    }
    while (pending.length > 0) {
      const info = pending.pop()
      const types: i32[] = []
      // A self-referential field (`parent: Node | null`) puts the struct's own type in
      // here; `reach` ignores it, since nothing reaches `pending` unless marked seen.
      // @ts-expect-error `pop` is `T` in Nish and `T | undefined` in lib.es5 (runtime/nish.d.ts).
      referencedStructTypes(this.ctx.table, info, types)
      this.reachAll(declared, seen, pending, types)
    }
  }

  reachAll(declared: StructRegistry, seen: StringSet, pending: StructInfo[], types: i32[]): void {
    for (const type of types) {
      this.reach(declared, seen, pending, type)
    }
  }

  /**
   * Register the layout of the struct type `type` here, if the program
   * declares it and this module has not seen it. It is found by its type, not
   * its name (WP57 S3a), and registered under its symbol.
   */
  reach(declared: StructRegistry, seen: StringSet, pending: StructInfo[], type: i32): void {
    if (!seen.add(this.ctx.table.symbolOf(type))) {
      return
    }
    const info = declared.byType(type)
    if (info === null) {
      return
    }
    if (this.program.structByType(type) === null) {
      this.program.reachableStructs.push(this.program.structList.length)
      this.program.addReachedStruct(info)
    }
    pending.push(info)
  }

  /**
   * WP50 §5.1: every generic class's `implements` clause, marked again once
   * imports are bound. Pass 1 marks it before `bindImports`, when an imported
   * interface does not resolve yet, and module storage reads `implemented`
   * when the constants fold, before any body asks for `Box<i32>`
   * (`tests/link/reject_storage_import_generic_implementer`). Marking is
   * idempotent, so a clause pass 1 already resolved changes nothing.
   */
  markBoundImplements(): void {
    for (const stmt of this.program.file.children) {
      if (stmt.kind === NodeKind.Class && stmt.children[0].kind !== NodeKind.Empty) {
        const template = this.program.structTemplate(stmt.children[0].text)
        if (template !== null && template.decl === stmt) {
          markTemplateImplements(this.program, stmt)
        }
      }
    }
  }

  /**
   * WP50 §5.1: every module storage this module declares, checked again once
   * every body and instantiation is checked. Whether an interface element has
   * an implementer is read when the constants fold; this refuses one that
   * gained an implementer after that, whatever route it took there.
   */
  recheckStorage(): void {
    for (const info of this.program.constantList) {
      if (info.storage && info.origin === this.program.source) {
        recheckStorage(this.ctx, info)
      }
    }
  }

  bindImports(targets: CheckedProgram[]): void {
    let i = 0
    while (i < this.program.imports.length) {
      this.bindImport(i, targets[i])
      i = i + 1
    }
    checkDeferredDyn(this.ctx)
    // A page module's float `%` calls `fmodF64` (`importMath`).
    const rem = this.ctx.sigs.get(FLOAT_REM_LOCAL, -1)
    if (rem >= 0) {
      this.program.floatRemainder = this.program.functions[rem]
    }
  }

  /**
   * The pre-pass between `declareNames` and pass 1: bind every import that
   * names an enum or a type alias its target declares, so that pass 1 resolves
   * `Kind` or `Conn` in a signature to what it names. `targets` runs beside
   * `imports`, with `null` for a builtin or an import whose module did not
   * load. These imports leave `imports` (`CheckedProgram.typeImports` says
   * why) and every other import is left to pass 1b.
   */
  bindTypeImports(targets: (CheckedProgram | null)[]): void {
    const rest: ImportBinding[] = []
    let i = 0
    while (i < this.program.imports.length) {
      const imp = this.program.imports[i]
      const target: CheckedProgram | null = i < targets.length ? targets[i] : null
      const declared = declaredEnum(target, imp.importedName)
      const alias = declaredAlias(target, imp.importedName)
      this.ctx.errored = false
      if (declared !== null) {
        if (this.claimTypeImport(imp, declared.exported, rest)) {
          this.program.addEnumAs(imp.localName, declared)
        }
      } else if (target !== null && target.isFailure() && imp.specifier === FAILURE_SPECIFIER) {
        this.prebindFailureType(imp, target)
        rest.push(imp)
      } else if (alias !== null) {
        // The alias record itself, not its type: its right-hand side is
        // resolved by need, in its own module (`aliasType`), so a chain of
        // aliases across modules and a cycle through them resolve as they do
        // within one.
        if (this.claimTypeImport(imp, alias.exported, rest)) {
          this.program.addAliasAs(imp.localName, alias)
        }
      } else {
        rest.push(imp)
      }
      i = i + 1
    }
    this.program.imports = rest
    this.ctx.errored = false
  }

  /**
   * WP67: `Error` and `FailureField`, the non-generic classes of the implicit
   * `std/failure.ts` import, bound now rather than in pass 1b, because a
   * class here may write `implements Error` and pass 1 resolves that. Every
   * other imported interface stays refused there (NL2079): `importFailure`
   * only binds a name the module has not declared, so this cannot clash.
   * `bindStructImport` sees the struct already bound and leaves it.
   */
  prebindFailureType(imp: ImportBinding, target: CheckedProgram): void {
    const struct = target.struct(imp.importedName)
    if (struct === null || this.program.structs.has(imp.localName)) {
      return
    }
    imp.struct = struct
    this.program.addStruct(imp.localName, struct)
  }

  /**
   * Whether `imp`, naming an enum or an alias, may take its local name. An
   * imported enum is the exporter's enum: the same record and the same type
   * id under the importer's local name, so `Kind.If` folds to the exporter's
   * integer here and a `Kind` value crosses the boundary as itself; an
   * imported alias is the exporter's alias, and so the type it names. Either
   * may be renamed, as a class may. `earlier` holds the imports written above
   * this one that pass 1b will bind.
   */
  claimTypeImport(imp: ImportBinding, exported: boolean, earlier: ImportBinding[]): boolean {
    // Reported, and bound all the same, as an unexported class is: the name
    // still means the enum or the alias, and nothing downstream reports it a
    // second time.
    if (!exported) {
      this.ctx.error(
        imp.node,
        `\`${imp.importedName}\` is declared in \`${imp.specifier}\` but not exported (add \`export\`)`
      )
    }
    // An import of the name written above this one is the first binding,
    // whatever it names, so this one is the duplicate — not the other way
    // round because the enum or alias happens to be bound first.
    for (const other of earlier) {
      if (other.localName === imp.localName) {
        this.ctx.error(imp.node, `\`${imp.localName}\` is already imported from \`${other.specifier}\``)
        return false
      }
    }
    if (this.nameTaken(imp.localName)) {
      const other = this.importedType(imp.localName)
      this.ctx.error(
        imp.node,
        other !== null
          ? `\`${imp.localName}\` is already imported from \`${writtenSpecifier(other.specifier)}\``
          : `\`${imp.localName}\` is already declared in this module`
      )
      return false
    }
    this.program.typeImports.push(imp)
    return true
  }

  /** The import that bound `localName` to an enum or an alias, or `null`. */
  importedType(localName: string): ImportBinding | null {
    for (const imp of this.program.typeImports) {
      if (imp.localName === localName) {
        return imp
      }
    }
    return null
  }

  /**
   * `import { readFileSync } from "nish:fs"`: bind a local name to a builtin
   * the checker already has.
   *
   * Nothing is emitted for one of these. The binding exists so the call and
   * identifier checkers can prefer it over the ambient builtin tables, which is
   * the point of the feature: an imported name cannot be taken over by a user
   * function that happens to share it, because declaring one is a collision
   * here rather than a silent shadow.
   */
  bindBuiltinImport(index: i32): void {
    const imp = this.program.imports[index]
    if (!isNishModule(imp.specifier)) {
      this.ctx.errorAtSpecifier(
        imp.decl,
        `Unknown builtin module \`${imp.specifier}\` (the builtin modules are ${nishModuleNames()})`
      )
      return
    }
    const exported = nishExport(imp.specifier, imp.importedName)
    if (exported === null) {
      this.ctx.error(
        imp.node,
        removedFileBuiltin(imp.importedName) !== ""
          ? `Module \`${imp.specifier}\` has no export \`${imp.importedName}\`: it was removed; ${removedFileBuiltin(imp.importedName)}`
          : `Module \`${imp.specifier}\` has no export \`${imp.importedName}\` (it exports ${nishModuleExports(imp.specifier)})`
      )
      return
    }
    if (this.program.importsUsedAsTypes.has(imp.localName)) {
      this.ctx.error(
        imp.node,
        `\`${imp.localName}\` is a builtin imported from \`${imp.specifier}\`, not a type`
      )
    }
    if (
      this.ctx.sigs.get(imp.localName, -1) >= 0 ||
      this.program.constant(imp.localName) !== null ||
      this.program.cGlobals.has(imp.localName)
    ) {
      this.ctx.error(imp.node, `\`${imp.localName}\` is already declared in this module`)
      return
    }
    let origin = ""
    for (const other of this.program.imports) {
      if (other.builtin !== null && other.localName === imp.localName && origin.length === 0) {
        origin = other.specifier
      }
    }
    if (origin.length > 0) {
      this.ctx.error(imp.node, `\`${imp.localName}\` is already imported from \`${origin}\``)
      return
    }
    imp.builtin = exported
    this.program.addBuiltinImport(imp.localName, exported)
    if (imp.specifier === unsafeModule()) {
      this.program.unsafeImports.push(imp)
    }
  }

  bindImport(index: i32, target: CheckedProgram): void {
    const imp = this.program.imports[index]
    // An enum or alias written above this import was bound before pass 1
    // (`bindTypeImports`), and a second import of the name it took is the
    // duplicate-import mistake whatever it names, a builtin included.
    const typeImport = this.importedType(imp.localName)
    if (typeImport !== null) {
      this.ctx.error(
        imp.node,
        `\`${imp.localName}\` is already imported from \`${writtenSpecifier(typeImport.specifier)}\``
      )
      return
    }
    // A `nish:` import names a builtin, so it never looks at `target`: there is
    // no module behind it.
    if (isBuiltinSpecifier(imp.specifier)) {
      this.bindBuiltinImport(index)
      return
    }
    const constant = target.constant(imp.importedName)
    if (constant !== null && constant.exported) {
      this.bindConstantImport(index, constant)
      return
    }
    const cGlobal = target.cGlobal(imp.importedName)
    if (cGlobal !== null && cGlobal.exported && cGlobal.origin === target.source) {
      this.bindCGlobalImport(index, cGlobal)
      return
    }
    const struct = target.struct(imp.importedName)
    if (struct !== null && struct.origin === target.source) {
      this.bindStructImport(index, struct)
      return
    }
    // WP18 G7. `origin` is what tells a declaration from the exporter's own
    // import, exactly as it does for a class above: a template is not
    // re-exported by the module that imported it.
    const structTemplate = target.structTemplate(imp.importedName)
    if (structTemplate !== null && structTemplate.origin === target.source) {
      this.bindStructTemplateImport(index, structTemplate)
      return
    }
    const template = target.template(imp.importedName)
    if (template !== null && template.origin === target.source) {
      this.bindTemplateImport(index, template)
      return
    }
    const sig = target.exported(imp.importedName)
    if (sig === null) {
      let exists = false
      for (const candidate of target.functions) {
        if (candidate.sourceName === imp.importedName) {
          exists = true
        }
      }
      this.ctx.error(
        imp.node,
        exists
          ? `\`${imp.importedName}\` is declared in \`${imp.specifier}\` but not exported (add \`export\`)`
          : `Module \`${imp.specifier}\` has no exported function \`${imp.importedName}\``
      )
      return
    }
    if (this.program.importsUsedAsTypes.has(imp.localName)) {
      this.ctx.error(
        imp.node,
        `\`${imp.localName}\` is a function imported from \`${imp.specifier}\`, not a type`
      )
    }
    // Two imports of one local name are two symbols under one spelling. Naming
    // the module the name came from first is what makes the second `import`
    // readable (`tests/link/duplicate_import`); a name the module declares
    // itself has no such origin to name.
    const clashAt = this.ctx.sigs.get(imp.localName, -1)
    if (clashAt >= 0) {
      const clash = this.program.functions[clashAt]
      let origin = ""
      for (const other of this.program.imports) {
        const bound = other.sig
        if (bound !== null && bound === clash && origin.length === 0) {
          origin = other.specifier
        }
      }
      this.ctx.error(
        imp.node,
        origin.length > 0
          ? `\`${imp.localName}\` is already imported from \`${origin}\``
          : `\`${imp.localName}\` is already declared in this module`
      )
    }
    imp.sig = sig
    this.ctx.sigs.set(imp.localName, this.program.functions.length)
    this.program.functions.push(sig)
  }

  /**
   * An imported class or interface joins this module's registry under the name
   * the import gives it, and only that one: after `import { P as Q }` the module
   * can write `Q` and not `P`. The LLVM type `%struct.<name>` and the method
   * symbols are the exporter's either way, because the type carries its symbol.
   */
  bindStructImport(index: i32, struct: StructInfo): void {
    const imp = this.program.imports[index]
    const bound = imp.struct
    if (bound !== null && bound === struct) {
      return // bound before pass 1 (`prebindFailureType`)
    }
    if (!struct.exported) {
      this.ctx.error(
        imp.node,
        `\`${imp.importedName}\` is declared in \`${imp.specifier}\` but not exported (add \`export\`)`
      )
    }
    if (this.program.structs.has(imp.localName) || this.ctx.sigs.has(imp.localName)) {
      this.ctx.error(imp.node, `\`${imp.localName}\` is already declared in this module`)
      return
    }
    imp.struct = struct
    this.program.addStruct(imp.localName, struct)
    this.program.typeNames.add(imp.localName)
  }

  /**
   * WP18 G7: an imported generic function. What is bound is the *template*, and
   * that is the whole difference from every other import.
   *
   * A plain import is one name and one symbol, so it binds a `FunctionSig` and
   * the emitter writes one `declare`. A template is one name and as many symbols
   * as the program has distinct type-argument tuples for it, none of which
   * exists yet: each is minted the first time a call site here picks it, defined
   * by the module that declares the template, and recorded in
   * `externalInstances` so this module declares exactly the ones it calls.
   *
   * The local name may differ from the exported one and the *symbol* does not
   * follow it: `import { identity as id }` still calls `@identity$i32`, because
   * one instantiation is one definition for the whole program and the module
   * that defines it never learns what anyone else called it.
   */
  bindTemplateImport(index: i32, template: TemplateInfo): void {
    const imp = this.program.imports[index]
    if (!template.exported) {
      this.ctx.error(
        imp.node,
        `\`${imp.importedName}\` is declared in \`${imp.specifier}\` but not exported (add \`export\`)`
      )
      return
    }
    if (this.program.importsUsedAsTypes.has(imp.localName)) {
      this.ctx.error(
        imp.node,
        `\`${imp.localName}\` is a function imported from \`${imp.specifier}\`, not a type`
      )
    }
    if (this.ctx.sigs.has(imp.localName) || this.program.templates.has(imp.localName)) {
      let origin = ""
      for (const other of this.program.imports) {
        const bound = other.template
        if (other !== imp && other.localName === imp.localName && origin.length === 0 && bound !== null) {
          origin = other.specifier
        }
      }
      this.ctx.error(
        imp.node,
        origin.length > 0
          ? `\`${imp.localName}\` is already imported from \`${origin}\``
          : `\`${imp.localName}\` is already declared in this module`
      )
      return
    }
    imp.template = template
    this.program.addTemplateAs(imp.localName, template)
  }

  /**
   * WP18 G7, one level up: an imported generic class or interface. It joins this
   * module's template table rather than its struct table, because a template has
   * no layout — `Box` is not a type here any more than it is in the module that
   * wrote it, and `Box<i32>` is.
   *
   * It may be renamed on import, as a declared class may. A template has no
   * symbol at all, and the instantiation that does is named after the
   * template's source name wherever the request came from, so
   * `import { Box as B }` and `B<i32>` still name `%struct.Box$i32`.
   */
  bindStructTemplateImport(index: i32, template: StructTemplateInfo): void {
    const imp = this.program.imports[index]
    if (!template.exported) {
      this.ctx.error(
        imp.node,
        `\`${imp.importedName}\` is declared in \`${imp.specifier}\` but not exported (add \`export\`)`
      )
      return
    }
    // Named with no type arguments somewhere in this module's signatures: the
    // arity rule, said in the words a locally declared template says it in.
    if (this.program.importsUsedAsTypes.has(imp.localName)) {
      let example = ""
      let i = 0
      while (i < template.typeParams.length) {
        example = i === 0 ? "number" : `${example}, number`
        i = i + 1
      }
      this.ctx.error(
        imp.node,
        `\`${template.sourceName}\` is generic: it must be written with its type arguments, e.g. ` +
          `\`${template.sourceName}<${example}>\``
      )
      return
    }
    if (
      this.ctx.sigs.has(imp.localName) ||
      this.program.structs.has(imp.localName) ||
      this.program.structTemplates.has(imp.localName)
    ) {
      this.ctx.error(imp.node, `\`${imp.localName}\` is already declared in this module`)
      return
    }
    imp.structTemplate = template
    this.program.addStructTemplateAs(imp.localName, template)
  }

  /**
   * Pass 1b, after every module has bound its imports: make the requests pass 1
   * could only write down (WP18 G7).
   *
   * It runs after *every* module has bound rather than after this one, because
   * the module that answers resolves the template's members in its own scope
   * and those members may name its own imports.
   */
  makeDeferredInstantiations(): void {
    // WP18 G6: every import is bound, so every class a type argument can name
    // has its `implements` clause, and pass 1's constraint checks can run.
    checkDeferredConstraints(this.ctx)
    for (const request of this.program.deferredInstances) {
      this.ctx.errored = false
      this.makeDeferredInstantiation(request)
    }
    this.ctx.errored = false
    this.program.deferredInstances = []
  }

  /** Typed JSON's `rest` fields, typed once imports are bound (`checkJsonRests`). */
  checkJsonRests(): void {
    checkJsonRests(this.ctx)
    this.ctx.errored = false
  }

  makeDeferredInstantiation(request: DeferredInstance): void {
    const imp = request.imp
    const template = imp.structTemplate
    if (template === null) {
      // An import that bound to nothing at all already has a diagnostic of its
      // own, and a second one about the same name would only bury it.
      if (
        imp.sig === null &&
        imp.struct === null &&
        imp.constant === null &&
        imp.cGlobal === null &&
        imp.builtin === null &&
        imp.template === null
      ) {
        return
      }
      this.ctx.error(
        request.at,
        `\`${imp.importedName}\` in \`${imp.specifier}\` takes no type arguments: only a generic ` +
          "class or interface is written with them"
      )
      return
    }
    if (request.args.length !== template.typeParams.length) {
      let example = ""
      let i = 0
      while (i < template.typeParams.length) {
        example = i === 0 ? "number" : `${example}, number`
        i = i + 1
      }
      this.ctx.error(
        request.at,
        `\`${template.sourceName}\` is generic: it must be written with its type arguments, e.g. ` +
          `\`${template.sourceName}<${example}>\``
      )
      return
    }
    instantiateStruct(this.ctx, template, request.args, request.at)
  }

  /**
   * An imported `export const` joins this module's constant table under its
   * local name. Nothing is linked: the value is folded into every use site
   * here exactly as it is in the exporting module, so the import costs no
   * symbol and no relocation.
   */
  bindConstantImport(index: i32, constant: ConstInfo): void {
    const imp = this.program.imports[index]
    const localName = imp.localName
    if (
      this.program.constants.has(localName) ||
      this.program.cGlobals.has(localName) ||
      this.ctx.sigs.has(localName) ||
      this.program.structs.has(localName)
    ) {
      this.ctx.error(imp.node, `\`${localName}\` is already declared in this module`)
      return
    }
    if (this.program.importsUsedAsTypes.has(localName)) {
      this.ctx.error(
        imp.node,
        `\`${localName}\` is a constant imported from \`${imp.specifier}\`, not a type`
      )
    }
    imp.constant = constant
    this.program.constants.set(localName, this.program.constantList.length)
    this.program.constantList.push(constant)
  }

  /**
   * An imported `export declare const` or `export declare let` (WP99 S8): the
   * importer names C's own symbol, as an imported `declare function` does, so
   * the exporting module links nothing for it.
   */
  bindCGlobalImport(index: i32, info: CGlobalInfo): void {
    const imp = this.program.imports[index]
    const localName = imp.localName
    if (this.nameTaken(localName)) {
      this.ctx.error(imp.node, `\`${localName}\` is already declared in this module`)
      return
    }
    if (this.program.importsUsedAsTypes.has(localName)) {
      this.ctx.error(
        imp.node,
        `\`${localName}\` is a C variable imported from \`${imp.specifier}\`, not a type`
      )
    }
    imp.cGlobal = info
    this.program.addCGlobal(localName, info)
  }
}

/** The enum `target` itself declares as `name`, or `null`: a module does not re-export one it imported. */
const declaredEnum = (target: CheckedProgram | null, name: string): EnumInfo | null =>
  target?.ownEnum(name) ?? null

/** The alias `target` itself declares as `name`, or `null`, for the reason `declaredEnum` answers so. */
const declaredAlias = (target: CheckedProgram | null, name: string): AliasInfo | null =>
  target?.ownAlias(name) ?? null

/**
 * WP33 R2: the typed-array name parameter `name` of `sig` is declared with,
 * or `""` — `this` and a signature with no parameter list of its own among them.
 */
export const parameterSpelling = (ctx: CheckContext, sig: FunctionSig, name: string): string => {
  const at = sig.decl.kind === NodeKind.Constructor ? 0 : 1
  if (sig.decl.children.length <= at || sig.decl.children[at].kind !== NodeKind.List) {
    return ""
  }
  for (const param of sig.decl.children[at].children) {
    if (param.children[0].text === name) {
      return annotationSpelling(ctx, sig.definedIn(ctx.source), param.children[1])
    }
  }
  return ""
}

/** The node a "must return on every path" diagnostic points at: the name, or the declaration. */
// A lifted arrow (WP29) has no name to point at, so the arrow itself is the span.
const nameOf = (sig: FunctionSig): Node =>
  sig.decl.kind === NodeKind.Constructor || sig.decl.kind === NodeKind.Arrow ? sig.decl : sig.decl.children[0]

// ---- WP15 §8: the `performance` diagnostic class --------------------------------
//
// The stage1 half of stage0's `src/checker/performance.ts`; every rule, every guard and
// every word of both messages is that file's, because `tests/run.js` and the
// stage1 oracles compare the two compilers byte for byte.
//
// Two warnings ship, the two that need no analysis the checker does not have:
//
//   1. **Quadratic string building** — `s = <something built from s>` where
//      `s` is a string local declared outside the loop the assignment sits in.
//      Every pass copies the whole accumulator into a fresh arena string, so
//      the loop is quadratic in time *and* in arena bytes: 88 KB of output
//      measured 180 MB of peak RSS (WP15 §1). The rewrite is `StringBuilder`
//      or a `string[]` and one `join`, which is what this compiler's own
//      subset rules already require of `src/`.
//   2. **Allocation in a loop** — a `new Array<T>(n)` with a non-constant `n`,
//      declared inside a loop, whose value is only ever read through in that
//      iteration. A dynamically sized array can never be an entry-block
//      alloca (`docs/wp6-memory.md` §1), so it comes out of the arena once per
//      pass and stays there until the function returns.
//
// Everything WP6 already handles is deliberately silent: a `new C(...)`, an
// object literal, an array literal and a `new Array<T>(<literal>)` in a loop
// are stackable, so when their flow is local they become one entry-block
// alloca whose slot is reused every pass and there is nothing to hoist; and an
// allocation that escapes the iteration is memory the program asked for. A
// warning that fires where the compiler already did the right thing is exactly
// the un-actionable kind §8 forbids.

/**
 * The state the walk carries. `loops` is the enclosing loop *statements*,
 * innermost last, so a candidate allocation knows which subtree to scan for
 * the uses of its local. `declared` and `declaredDepth` are parallel: the
 * local a declaration introduced and the loop depth it was introduced at,
 * which is how "the accumulator is reset every pass" is told from "the
 * accumulator outlives the pass". Entries are never popped — locals are
 * compared by identity, so a sibling loop's local can never be mistaken for
 * this one's.
 */
class PerfWalk {
  ctx: CheckContext
  /** The function being walked: the arena rule reads its return type. */
  sig: FunctionSig
  /** Its body, which is the search root when an assignment is not inside a loop. */
  body: Node
  /**
   * The accesses whose bounds check survived `src/analysis/bounds.ts` inside a loop.
   * The proof is not this section's — it is a flow-sensitive analysis of its
   * own — but the *report* is, because every WP15 §8 warning has to come out
   * of one source-order walk or the diagnostics stop being in source order.
   */
  unprovenIndices: Node[]
  /** The range entries whose check survived inside a loop (WP31 §8), found by the same walk. */
  unprovenRanges: Node[]
  loops: Node[]
  declared: Local[]
  declaredDepth: i32[]
  /**
   * Whether each declared local's initializer was itself a visible allocation.
   * Parallel to `declared`, and the difference between "this assignment drops
   * an allocation nobody can reach again" and "this local is being given its
   * one value in a branch", which is ordinary code with nothing to fix.
   */
  declaredAllocates: boolean[]
  /**
   * The assignments that run on every pass of the innermost loop around the
   * walk: each is a statement of its own at the top of a loop body that can
   * come round again (`walkLoopBody`). Only these can say "drops the value
   * the pass before gave it", because one in a branch may run once, as a
   * search loop's `found = ...` before its `break` does.
   */
  passAssignments: Node[]

  constructor(
    ctx: CheckContext,
    sig: FunctionSig,
    body: Node,
    unprovenIndices: Node[],
    unprovenRanges: Node[]
  ) {
    this.ctx = ctx
    this.sig = sig
    this.body = body
    this.unprovenIndices = unprovenIndices
    this.unprovenRanges = unprovenRanges
    this.loops = []
    this.declared = []
    this.declaredDepth = []
    this.declaredAllocates = []
    this.passAssignments = []
  }

  /** Whether `expr` is one of the innermost loop's `passAssignments`. */
  isPassAssignment(expr: Node): boolean {
    for (const assignment of this.passAssignments) {
      if (assignment === expr) {
        return true
      }
    }
    return false
  }

  /** Whether `local` was declared holding an allocation. */
  declaredHoldingAllocation(local: Local): boolean {
    let i = 0
    while (i < this.declared.length) {
      if (this.declared[i] === local) {
        return this.declaredAllocates[i]
      }
      i = i + 1
    }
    return false
  }

  /** The loop depth `local` was declared at, or -1 when it was not declared inside a loop. */
  depthOf(local: Local): i32 {
    let i = 0
    while (i < this.declared.length) {
      if (this.declared[i] === local) {
        return this.declaredDepth[i]
      }
      i = i + 1
    }
    return -1
  }
}

/**
 * The body of `sig`, checked in `scope`, which already holds its parameters,
 * and every rule that runs over a body once it has checked cleanly. Shared by
 * pass 2 and by an arrow lifted out of a call (WP29), which is checked where it
 * was written rather than on a pass of its own.
 *
 * `inferReturn` is the arrow's case with no return type to check against: a
 * concise body's own type becomes the function's (`map(xs, (x) => x * 2)`
 * binds `U` from `x * 2`). The caller refuses a block body before it gets
 * here, because a block has many returns and no single type to take. The body
 * is checked as an inferred position, so `(k) => k` answers a `Kind.Array`
 * when `k` is one, as TypeScript infers it.
 */
export const checkSignatureBody = (
  ctx: CheckContext,
  sig: FunctionSig,
  scope: Scope,
  inferReturn: boolean
): void => {
  const body = sig.body()
  if (body === null) {
    return
  }
  // The body shares the parameter scope rather than opening a child, so
  // `function f(a) { let a; }` is a duplicate declaration as in TypeScript.
  const before = ctx.sink.count()
  // A concise arrow body (`=> n * 2`) is a block with one `return`, so it
  // always terminates and its expression is checked as that return's.
  let terminates = true
  if (body.kind === NodeKind.Block) {
    terminates = checkStatements(ctx, body.children, scope)
  } else if (inferReturn) {
    sig.returnType = checkExpression(ctx, body, scope, WANT_INFERRED)
  } else if (sig.returnType === T_VOID) {
    checkVoidConciseBody(ctx, body, scope, sig.decl.children[2].kind !== NodeKind.Empty)
  } else {
    checkReturnValue(ctx, body, scope)
  }
  let failed = ctx.sink.count() > before
  // Outside a statement list the flag is always clear, so a diagnostic from
  // constant folding or from another module is never dropped by this body.
  ctx.errored = false
  if (failed) {
    sig.poisoned = true
  } else {
    // WP16: a `Result` local nobody reads is an unhandled failure. Reported
    // after the body so the diagnostic names a variable whose type is known.
    checkResultLocalsHandled(ctx, body)
    // `nish:secret`: a `Secret` the body makes leaves it returned or wiped on
    // every path, and is never copied or read once wiped (`src/features/secret/secret.ts`).
    checkSecretFlow(ctx, body)
    // The mistakes every type is happy with: an unread local, a `let` never
    // reassigned, `x = x`, `a === a`, a statement with no effect. Held, not
    // reported: the compilation adds them once nothing else failed (`src/checker/hygiene.ts`).
    checkHygiene(ctx, body)
    // WP15 §2.1/§2.2: prove what indices are in range before the warnings
    // are reported, because one of the warnings is about the proofs that did
    // not come off, and it has to be reported by the same source-order walk
    // as the rest of the class.
    const bounds = analyzeBounds(ctx, body)
    // Issue #1582: a function whose recursive returns are `X + self(...)` is
    // recorded to be emitted as one loop (`src/features/accumulate/check.ts`).
    recordAccumulation(ctx, sig, body)
    // WP15 §8: the performance warnings, over the same body and the same
    // side tables. Only for a body that checked cleanly — advice about code
    // that does not compile is noise, and a poisoned body has incomplete
    // side tables anyway.
    checkPerformance(ctx, sig, body, bounds)
    // WP15 §2a: an element reference into contiguous struct storage may not
    // be held across a `push`. Same placement and same reason as the line
    // above — the walk reads types and bindings pass 2 has just written.
    const beforeElements = ctx.sink.count()
    checkElementReferences(ctx, body)
    // WP50 S3: module storage is a place, never a value (`src/features/module-storage/storage.ts`).
    checkStorageUses(ctx, body)
    if (ctx.sink.count() > beforeElements) {
      sig.poisoned = true
      failed = true
      ctx.errored = false
    }
  }
  // A body with a rejected statement may have lost its `return`; reporting
  // a missing one on top of that is a cascade, not a second bug.
  if (sig.returnType !== T_VOID && sig.returnType !== T_ERROR && !terminates && !failed) {
    const spelled = ctx.table.typeName(sig.returnType)
    ctx.error(
      nameOf(sig),
      `Function \`${sig.sourceName}\` must return a value of type ${spelled} on every path`
    )
  }
}

/**
 * Report the performance warnings of one checked function body. Called after
 * the body has been checked so every type and binding it reads is recorded,
 * and only for a body that checked cleanly — advice about code that does not
 * compile is noise, and a poisoned body has incomplete side tables anyway.
 */
const checkPerformance = (ctx: CheckContext, sig: FunctionSig, body: Node, bounds: BoundsWalk): void => {
  walkPerformance(new PerfWalk(ctx, sig, body, bounds.unproven, bounds.unprovenRanges), body)
}

/**
 * A bounds check `src/analysis/bounds.ts` could not remove, on an access inside a loop
 * whose receiver is a plain local and whose index is a plain local or an
 * offset from one, `i + c` — the shapes the analysis knows how to prove, so a
 * guard really would remove the check. The advice for a local is
 * `indexGuardAdvice`'s, which NL2457 gives too, and for an offset
 * `offsetGuardAdvice`'s.
 */
const checkSurvivingBoundsCheck = (walk: PerfWalk, access: Node): void => {
  let receiver = access
  let index = access
  if (access.kind === NodeKind.Index) {
    receiver = access.children[0]
    index = access.children[1]
  } else {
    const callee = unwrapPerfParens(access.children[0])
    if (callee.kind !== NodeKind.Member || access.children[1].children.length !== 1) {
      return
    }
    receiver = callee.children[0]
    index = access.children[1].children[0]
  }
  const holder = perfLocalName(walk.ctx, receiver)
  const offset = offsetIndex(walk.ctx, index)
  if (holder.length > 0 && offset !== null) {
    const sum = offsetSpelling(index, offset)
    walk.ctx.performance(
      index,
      `\`${sum}\` is not proven to be in range for \`${holder}\` here, so this access keeps its bounds check and ` +
        `compares against the length on every iteration: ${offsetGuardAdvice(walk.ctx.program, offset, sum, holder)}`
    )
    return
  }
  const name = perfLocalName(walk.ctx, index)
  if (holder.length === 0 || name.length === 0) {
    return
  }
  const advice = indexGuardAdvice(walk.ctx.program, walk.ctx.table, index, name, holder)
  const message =
    `\`${name}\` is not proven to be in range for \`${holder}\` here, so this access keeps its bounds check and ` +
    `compares against the length on every iteration: ${advice}`
  const edits = boundsGuardEdits(walk, access, index, name, holder)
  if (edits.length > 0) {
    walk.ctx.performanceFix(index, message, edits)
  } else {
    walk.ctx.performance(index, message)
  }
}

/**
 * How to remove the check on `index` into `holder`, for NL9007 and NL2457:
 * one guard, and only a spelling that type-checks against the length and that
 * `src/analysis/bounds.ts` credits (`orderFacts`), or none at all.
 *
 * An `i32` or ranged index is given `i >= 0 && i < xs.length`, which proves
 * both ends whatever took the proof away; under
 * `--number-mode f64` the length is an `f64`, so the bound is spelled
 * `toI32(xs.length)`, which `lengthOf` accepts. A `u8`, `u16` or `u32`
 * index, which that `i32` test does not type-check against, is given the
 * credited `u32` compare `toU32(i) < toU32(xs.length)`, its type the lower
 * end. Both conversions must be the builtins, so a module that declares its
 * own is given no guard, as `boundsGuardEdits` gives it no fix. An `i64`, a
 * `u64` or a float has no spelling at all: `i < xs.length` does not type-check
 * for the first two, `lengthOf` reads no `toI64(xs.length)` or
 * `toU64(xs.length)`, and `isIndexType` proves nothing about a float.
 */
export const indexGuardAdvice = (
  program: CheckedProgram,
  table: TypeTable,
  index: Node,
  name: string,
  holder: string
): string => {
  const f64Mode = program.f64Mode
  const type = program.nodeTypes[index.id]
  const unsigned = type === T_U8 || type === T_U16 || type === T_U32
  if (type !== T_I32 && !table.isRanged(type) && !unsigned) {
    const what = type >= 0 ? `an index of type \`${table.typeName(type)}\`` : "this index"
    return (
      `no guard removes the check on ${what}, because the compiler credits no compare of it with the length: ` +
      "an `i32` index, or a `u8`, `u16` or `u32` one, has a guard that does"
    )
  }
  const convert = unsigned ? "toU32" : "toI32"
  if ((unsigned || f64Mode) && shadowsGuardName(program, convert)) {
    return (
      "no guard removes the check here, because the one the compiler credits for this index calls the builtin " +
      `\`${convert}\`, which this module's own \`${convert}\` hides: rename it to guard the access`
    )
  }
  const lead = "guard it with a test that reaches the access — "
  if (unsigned) {
    return `${lead}\`if (toU32(${name}) < toU32(${holder}.length))\` proves it, because an unsigned index needs only the upper end`
  }
  const length = f64Mode ? `toI32(${holder}.length)` : `${holder}.length`
  return `${lead}\`if (${name} >= 0 && ${name} < ${length})\` proves both ends, and an unsigned index needs only the upper one`
}

/** `i + c` or `c + i`, in the order the source wrote the offset index. */
const offsetSpelling = (index: Node, offset: Offset): string =>
  unwrapPerfParens(unwrapPerfParens(index).children[0]).kind === NodeKind.Ident
    ? `${offset.v.name} + ${offset.c}`
    : `${offset.c} + ${offset.v.name}`

/**
 * What proves an offset index: a guard on the sum itself, which
 * `src/analysis/bounds.ts` reads as a bound on the local (`offsetIndex`). The loop
 * condition is the usual place for it, because a loop that reads `c + 1`
 * elements a pass stops `c` short of the length. Under `--number-mode f64` the
 * length is an `f64`, so the spelling is the one that compiles in both modes,
 * and a module's own `toI32` hides the builtin that spelling calls.
 */
const offsetGuardAdvice = (program: CheckedProgram, offset: Offset, sum: string, holder: string): string => {
  const f64Mode = program.f64Mode
  if (f64Mode && shadowsGuardName(program, "toI32")) {
    return (
      "no guard removes the check here, because the one the compiler credits for this index calls the builtin " +
      "`toI32`, which this module's own `toI32` hides: rename it to guard the access"
    )
  }
  const length = f64Mode ? `toI32(${holder}.length)` : `${holder}.length`
  return (
    `guard the sum with a test that reaches the access — \`if (${offset.v.name} >= 0 && ${sum} < ${length})\` ` +
    `proves both ends, and so does a loop condition \`${sum} < ${length}\` on a counter that starts at 0`
  )
}

/**
 * The fix NL9007 carries: a guard inserted at the start of the statement that
 * holds the access, which `src/analysis/bounds.ts` credits because its failing branch
 * ends in `panic`. `toI32(xs.length)` is the one spelling of the upper bound
 * that compiles and is credited in both number modes: under `--number-mode
 * f64` the length is an `f64` and `i < xs.length` does not compile. A `u8`,
 * `u16` or `u32` index is never negative and cannot be compared with an `i32`,
 * so its guard is the upper end alone, `toU32(i) < toU32(xs.length)`, a `u32`
 * compare the proof credits in both modes too.
 *
 * Applying it changes nothing on an index in range, and an index out of range
 * still stops the program with status 1, at a `panic` rather than at the
 * runtime's index error. That holds only when nothing the statement does
 * before the access can be skipped or reordered by the earlier test, so the
 * fix is offered only where `guardStatement` finds such a statement, the
 * index is one a guard's compare is typed for — an `i32`, a range over one, or
 * a `u8`, `u16` or `u32` (an `i64` or a `u64` has no credited spelling) — and
 * `panic` and the conversion the guard calls are the builtins. An empty list
 * means the warning goes out with no fix.
 */
const boundsGuardEdits = (
  walk: PerfWalk,
  access: Node,
  index: Node,
  name: string,
  holder: string
): Edit[] => {
  const ctx = walk.ctx
  const none: Edit[] = []
  const type = ctx.program.nodeTypes[index.id]
  const unsigned = type === T_U8 || type === T_U16 || type === T_U32
  if (type !== T_I32 && !ctx.table.isRanged(type) && !unsigned) {
    return none
  }
  const convert = unsigned ? "toU32" : "toI32"
  if (shadowsGuardName(ctx.program, "panic") || shadowsGuardName(ctx.program, convert)) {
    return none
  }
  // A statement that declares the index or the receiver (`const j = i, v = xs[j]`)
  // would have the guard read it before its declaration.
  const stmt = guardStatement(walk.body, access)
  if (stmt === null || declaresName(stmt, name) || declaresName(stmt, holder)) {
    return none
  }
  // The statement's own indentation when it starts a line, so the guard reads
  // as the line above it; a statement sharing its line keeps it.
  const text = ctx.source.text
  let lineStart = stmt.start
  while (lineStart > 0 && (text.charCodeAt(lineStart - 1) === 32 || text.charCodeAt(lineStart - 1) === 9)) {
    lineStart = lineStart - 1
  }
  const ownLine = lineStart === 0 || text.charCodeAt(lineStart - 1) === 10
  const after = ownLine ? `\n${text.substring(lineStart, stmt.start)}` : " "
  const test = unsigned
    ? `toU32(${name}) < toU32(${holder}.length)`
    : `${name} >= 0 && ${name} < toI32(${holder}.length)`
  const guard = `if (!(${test})) { panic("index out of range") }`
  const edits: Edit[] = [ctx.edit(stmt.start, stmt.start, guard + after)]
  return edits
}

/**
 * The statement a guard for `access` goes before, or `null` when there is
 * none it can safely go before. It is the innermost statement of a block that
 * holds the access, and the guard runs everything up to the access earlier
 * than the statement did, so the path down to the access may not pass through
 * anything that runs it conditionally or more than once — a branch of an
 * `if`, a `? :` or an `&&` / `||` / `??` other than its first operand, a loop, which
 * is also where an access in a loop's own condition ends up — and the rest of
 * the statement may not call, allocate or assign, which could resize the
 * array, move the index or print before the access fails. The branches of
 * an `if` or a `switch` whose test holds the access run after it, so only
 * the test is held to that.
 */
const guardStatement = (body: Node, access: Node): Node | null => {
  const path: Node[] = []
  if (!pathTo(body, access, path)) {
    return null
  }
  let at = -1
  let i = 0
  while (i < path.length) {
    if (path[i].kind === NodeKind.Block && i + 1 < path.length) {
      at = i + 1
    }
    i = i + 1
  }
  if (at < 0) {
    return null
  }
  // Every step down from the statement to the access, which is the last node
  // and has nothing below it to cross.
  i = at
  while (i < path.length) {
    const node = path[i]
    const down = i + 1 < path.length ? path[i + 1] : node
    const first = node.children.length > 0 && node.children[0] === down
    const logical =
      node.kind === NodeKind.Binary && (node.text === "&&" || node.text === "||" || node.text === "??")
    const branches =
      node.kind === NodeKind.If ||
      node.kind === NodeKind.Conditional ||
      node.kind === NodeKind.Switch ||
      logical
    // A `?.` chain on the left of `??` may stop at any `?.` link, so not even
    // the first operand of that `??` is sure to run.
    const chained =
      node.kind === NodeKind.Binary && node.text === "??" && isOptionalChain(unwrapParens(node.children[0]))
    // WP28 C1: a statement that is a `?.` chain stops at its links the same way.
    const skipped = node.kind === NodeKind.ExprStmt && isOptionalChain(node.children[0])
    const repeats =
      node.kind === NodeKind.While ||
      node.kind === NodeKind.Do ||
      node.kind === NodeKind.For ||
      node.kind === NodeKind.ForOf
    const crosses =
      down !== node &&
      ((branches && (!first || chained)) ||
        repeats ||
        skipped ||
        node.kind === NodeKind.Arrow ||
        node.kind === NodeKind.Labeled)
    if (crosses) {
      return null
    }
    i = i + 1
  }
  const stmt = path[at]
  // The test of an `if` or a `switch` runs before either branch, so only the
  // test can do anything the guard would run ahead of.
  const head =
    (stmt.kind === NodeKind.If || stmt.kind === NodeKind.Switch) && path[at + 1] === stmt.children[0]
  return hasEffectOffPath(head ? stmt.children[0] : stmt, path) ? null : stmt
}

/** Push the nodes from `node` down to `target` onto `path`, and answer whether `target` is under `node`. */
const pathTo = (node: Node, target: Node, path: Node[]): boolean => {
  path.push(node)
  if (node === target) {
    return true
  }
  for (const child of node.children) {
    if (child.start <= target.start && target.end <= child.end && pathTo(child, target, path)) {
      return true
    }
  }
  path.pop()
  return false
}

/**
 * Whether anything under `node` that is not on `path` calls, allocates or
 * assigns. The nodes on the path are the access and what consumes its value,
 * which all run after the access; `charCodeAt` is let through because it only
 * reads an immutable string, so an index sharing a statement with it can still
 * be guarded.
 */
const hasEffectOffPath = (node: Node, path: Node[]): boolean => {
  let onPath = false
  for (const step of path) {
    onPath = onPath || step === node
  }
  if (!onPath) {
    const callee = node.kind === NodeKind.Call ? unwrapPerfParens(node.children[0]) : node
    const reads =
      node.kind === NodeKind.Call && callee.kind === NodeKind.Member && callee.text === "charCodeAt"
    if ((node.kind === NodeKind.Call && !reads) || node.kind === NodeKind.New) {
      return true
    }
    if (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")) {
      return true
    }
    if (node.kind === NodeKind.Binary && isAssignmentOperator(node.text)) {
      return true
    }
  }
  for (const child of node.children) {
    if (hasEffectOffPath(child, path)) {
      return true
    }
  }
  return false
}

/** Whether `node` is a declaration whose name `declaresName` reads from its children. */
const isNameDeclaration = (node: Node): boolean => {
  const k = node.kind
  return (
    k === NodeKind.VarDecl ||
    k === NodeKind.Param ||
    k === NodeKind.FunctionDecl ||
    k === NodeKind.Class ||
    k === NodeKind.Interface ||
    k === NodeKind.Enum ||
    k === NodeKind.TypeAlias ||
    k === NodeKind.ImportSpec
  )
}

/**
 * Whether `node` declares `name` anywhere inside it: a function, a class, a
 * constant, a local, a parameter or an import. A guard calls `panic` and
 * `toI32` by name, so any such declaration might be what the call reaches
 * instead of the builtin, and the fix is not offered at all rather than
 * reasoning about scopes. A question about the whole module goes through
 * `shadowsGuardName`, which walks it once.
 */
export const declaresName = (node: Node, name: string): boolean => {
  if (isNameDeclaration(node)) {
    for (const child of node.children) {
      if (child.kind === NodeKind.Ident && child.text === name) {
        return true
      }
    }
  }
  for (const child of node.children) {
    if (declaresName(child, name)) {
      return true
    }
  }
  return false
}

/** The `CheckedProgram.guardShadows` bit for `name`, or 0 for a name a guard does not call. */
const guardNameBit = (name: string): i32 => {
  if (name === "panic") {
    return 1
  }
  if (name === "toI32") {
    return 2
  }
  return name === "toU32" ? 4 : 0
}

/** The `guardShadows` bits of every name `node` declares anywhere inside it, as `declaresName` reads a declaration. */
const guardNamesDeclared = (node: Node): i32 => {
  let bits = 0
  if (isNameDeclaration(node)) {
    for (const child of node.children) {
      if (child.kind === NodeKind.Ident) {
        bits = bits | guardNameBit(child.text)
      }
    }
  }
  for (const child of node.children) {
    bits = bits | guardNamesDeclared(child)
  }
  return bits
}

/**
 * `declaresName(program.file, name)` for `panic`, `toI32` or `toU32`, the
 * names a bounds guard calls. The first question walks the module once for
 * all three and keeps the answer in `guardShadows`; every NL9007 warning
 * after it reads the bits, where it used to walk the module twice.
 */
export const shadowsGuardName = (program: CheckedProgram, name: string): boolean => {
  if (program.guardShadows < 0) {
    program.guardShadows = guardNamesDeclared(program.file)
  }
  return (program.guardShadows & guardNameBit(name)) !== 0
}

/** The test that proves `name` into `[lo, hi]`, for a range starting at 0 or at `-2147483648`. */
const rangeGuard = (name: string, lo: i32, hi: i32): string => {
  if (lo !== 0) {
    return `${name} <= ${hi}`
  }
  return hi === 2147483647 ? `${name} >= 0` : `${name} >= 0 && ${name} <= ${hi}`
}

/**
 * A range entry `src/analysis/bounds.ts` could not prove, inside a loop (WP31 §8): the
 * compare and the cold panic run on every iteration. The words follow the
 * value that enters. A local is named with the guard that proves it, which is
 * why only a range starting at 0 or at `-2147483648` is ever reported
 * (`judgeRange`). Anything computed has no guard of its own, so the advice is
 * to bind it to a local first, or, when it is a counter or a cursor written
 * back into its own range, not to range it: §7's trap, where the counter has
 * to leave the range to leave the loop.
 */
const checkSurvivingRangeCheck = (walk: PerfWalk, value: Node): void => {
  const ctx = walk.ctx
  // A store back (`i++`, `i += 1`) is reported at its target, whose range it is.
  const stored = ctx.program.nodeCoercions[value.id] < 0
  const at = stored ? value.children[0] : value
  const range = ctx.program.nodeTypes[at.id]
  const lo = ctx.table.rangeLo(range)
  const hi = ctx.table.rangeHi(range)
  const spelled = ctx.table.typeName(range)
  const name = stored ? "" : perfLocalName(ctx, value)
  if (name.length > 0) {
    ctx.performance(
      value,
      `\`${name}\` is not proven to lie in ${spelled} here, so entering the range keeps its check on every ` +
        `iteration of this loop: guard it with a test that reaches it — \`if (${rangeGuard(name, lo, hi)})\` proves it`
    )
    return
  }
  const target = stored ? perfLocalName(ctx, at) : ""
  const what = target.length > 0 ? `the value written to \`${target}\`` : "this value"
  ctx.performance(
    at,
    `${what} is not proven to lie in ${spelled} here, so entering the range keeps its check on every ` +
      "iteration of this loop: bind it to an `i32` local and guard that local, or, for a counter or a cursor, " +
      "declare it `i32` and give the range to the value that is used, where the loop condition proves it"
  )
}

/**
 * A call, inside a loop, to a function this module does not export, while
 * `--no-strict-exports` is keeping it an external symbol.
 *
 * The default gives a non-exported function `internal` linkage, which is what
 * lets LLVM treat the call sites it can see as all of them: specialise the body
 * to their arguments, and drop the out-of-line copy once they are inlined. The
 * flag withdraws that for every function in the module at once, and the loop is
 * what makes it worth saying.
 *
 * What that is worth is a size, not a time. On `bench/sieve`, whose hot `sieve`
 * is exactly this shape, the flag is 240 bytes — 6,576 against 6,816 — because
 * `opt -O3` inlines and deletes `@sieve` under the default and keeps the
 * out-of-line copy under the flag. The wall clock does not move: five
 * interleaved protocols put the two within 2.4% of each other with the sign
 * flipping between them, and a paired run of 40 rounds had the flagged build
 * ahead 22 times. `bench/spectral` is 64 bytes *smaller* with the flag and the
 * same time either way. So the message names the missed specialisation and no
 * speed figure, and WP15 §8 records the measurement.
 *
 * It cannot be noise for anybody who did not ask for it: the flag is opt-in, so
 * a default build reports none of these, and the rewrite the message names is
 * to stop passing it. An exported function is silent because the ABI is then
 * the point, and a call outside a loop is silent because one call is not a cost
 * anybody is paying.
 *
 * A `declare function` is silent too, and testing `exported` is not enough to
 * get that right. A foreign declaration is external because C defines it, not
 * because this module withheld an `export` — and an `export declare function`
 * (WP89 S3b) only lends the binding to the modules that import it, so
 * `exported` says nothing about its linkage. Both rewrites the message names
 * are therefore unavailable: exporting it still defines nothing, and dropping
 * the flag would not make it `internal`, because there is no body here to give
 * linkage to. The IR says as much — the `declare` line is the same
 * under the flag as under the default, and a program whose only functions are
 * its entry and the declaration comes out byte for byte identical either way,
 * so the warning would be naming a cost that is not being paid. `foreign()` is
 * the predicate rather
 * than a missing `body()`, because a body can be absent for other reasons
 * (`FunctionSig.foreign`, WP27 S1), and it is exactly the failure
 * `perf_inline_quiet`'s header warns about: a warning that fires where there is
 * nothing to fix is what teaches people to ignore a whole diagnostic class.
 * `tests/cases/perf_inline_foreign` pins it, with a foreign call and an
 * ordinary non-exported one in the *same* loop, so the single diagnostic it
 * reports is what says this guard is not too wide.
 */
const checkNotInlinable = (walk: PerfWalk, call: Node): void => {
  const ctx = walk.ctx
  if (ctx.strictExports || walk.loops.length === 0) {
    return
  }
  const callee = ctx.program.nodeCallees[call.id]
  if (callee === null || callee.exported) {
    return
  }
  // A `declare function` is external because C defines it, not because this
  // module withheld an `export`: the rewrite named below cannot be taken (the
  // checker refuses `export declare function`) and dropping
  // `--no-strict-exports` would not make it `internal` either. WP27 S1.
  if (callee.foreign()) {
    return
  }
  ctx.performance(
    call.children[0],
    `\`${callee.sourceName}\` is called here inside a loop and \`--no-strict-exports\` keeps it an external ` +
      "symbol, so the whole-program passes must assume there are callers they cannot see: the function is not " +
      "specialised to these arguments and its out-of-line copy survives even where every call was inlined — " +
      "drop `--no-strict-exports`, and a function this module does not export is `internal` instead"
  )
}

/**
 * A `substring` bound the WP15 §2 analysis could not place in `[0, s.length]`,
 * on a call inside a loop.
 *
 * JavaScript's `substring` clamps each end, which is an `llvm.smin` /
 * `llvm.smax` pair per bound, and the compiler writes a bound straight through
 * wherever it can prove the clamp cannot move it (`src/analysis/bounds.ts`,
 * `program.nodeProvenClamp`). So a bound it could not prove is two intrinsic
 * calls every pass that a guard would take away — a slow path with a named
 * rewrite, which is the whole bar of this class.
 *
 * Two rewrites are named because they are not the same trade. The guard keeps
 * the semantics exactly: a clamped bound that was already in range clamps to
 * itself. `slice` changes them — it panics where `substring` would have clamped
 * — and it is the faster call whichever way the proof goes, measured 1.18x over
 * `substring` on a lexer-shaped scan (WP15 §4).
 *
 * Not reported outside a loop, where the clamp runs once; not reported unless
 * the receiver and the bound are both plain locals, which is the shape the
 * analysis can prove and therefore the shape a guard would help — the same bar
 * `checkSurvivingBoundsCheck` holds itself to.
 *
 * TODO(wp15): the named guard does not compile for an unsigned bound. On a
 * `u32` the message still says to write `if (k >= 0 && k <= s.length)`, and the
 * checker refuses the second half — ``Operator `<=` requires two numeric
 * operands, got u32 and i32``. `NL9007` has the identical defect and had it
 * before this rule existed, so the fix belongs to both: either the two messages
 * name a rewrite an unsigned bound can write, or the domain learns `atMost`
 * from an unsigned comparison. `slice`, the other rewrite here, does compile on
 * a `u32` today.
 *
 * That is the only shape here whose advice cannot be written, and it is weaker
 * than it looks: one of the two named rewrites still compiles. The audit that
 * says so was prompted by `NL9008`, which had the stronger version of the same
 * defect — it fired on a `declare function`, where *both* its rewrites were
 * impossible, and is now silent for one. This rule has no `declare function`
 * twin, and needs none: a **receiver** that comes from C is a `string` copied
 * into the arena at the call (WP27 S3.2), an ordinary local from then on that
 * the named guard silences and `slice` replaces like any other, and a
 * C-returned **bound** is an ordinary `i32` local likewise. Both were provoked
 * rather than argued.
 */
const checkUnfoldedClamp = (walk: PerfWalk, call: Node): void => {
  if (walk.loops.length === 0) {
    return
  }
  const ctx = walk.ctx
  const callee = unwrapPerfParens(call.children[0])
  if (callee.kind !== NodeKind.Member || callee.text !== "substring") {
    return
  }
  const count = call.children[1].children.length
  if (count < 1 || count > 2) {
    return
  }
  if (ctx.program.nodeTypes[callee.children[0].id] !== T_STRING) {
    return
  }
  const holder = perfLocalName(ctx, callee.children[0])
  if (holder.length === 0) {
    return
  }
  for (const bound of call.children[1].children) {
    if (ctx.program.nodeProvenClamp[bound.id]) {
      continue
    }
    const name = perfLocalName(ctx, bound)
    if (name.length === 0) {
      continue
    }
    ctx.performance(
      bound,
      `\`${name}\` is not provably within \`${holder}\`, so this \`substring\` bound keeps the clamp ` +
        "JavaScript specifies — an `llvm.smin` and an `llvm.smax` on every pass, which the optimiser folds " +
        `away only where it can hoist the receiver's length, and never where the receiver is a parameter, ` +
        "because the guard compares i32 and the clamp runs on its sext: prove it with a test that reaches the " +
        `call, as \`if (${name} >= 0 && ${name} <= ${holder}.length)\`, or use \`slice\`, which has no clamp ` +
        "at all and panics where this would have clamped"
    )
  }
}

/** The source name of the local a bare identifier binds, or `""` for anything else. */
const perfLocalName = (ctx: CheckContext, expr: Node): string => {
  const e = unwrapPerfParens(expr)
  if (e.kind !== NodeKind.Ident) {
    return ""
  }
  const local = ctx.program.nodeLocals[e.id]
  return local === null ? "" : local.name
}

/**
 * Walk one function body. The loop stack is pushed around the parts of a loop
 * that run once per iteration and *not* around a `for` initializer, which runs
 * once: `for (let s = ""; ...) { s = s + t; }` accumulates across the whole
 * loop and must warn, while `for (const x of xs) { ... }` gives `x` a fresh
 * binding every pass and must not.
 */
const walkPerformance = (walk: PerfWalk, node: Node): void => {
  // WP29: an arrow argument is a function of its own, whose body was walked
  // when it was lifted; walking it again here would report its warnings twice.
  if (node.kind === NodeKind.Arrow) {
    return
  }
  checkSimdHints(walk.ctx, node)
  if (node.kind === NodeKind.For) {
    walkPerformance(walk, node.children[0])
    walk.loops.push(node)
    walkPerformance(walk, node.children[1])
    walkPerformance(walk, node.children[2])
    walkLoopBody(walk, node.children[3], false)
    walk.loops.pop()
    return
  }
  if (node.kind === NodeKind.ForOf) {
    walkPerformance(walk, node.children[1])
    walk.loops.push(node)
    walkPerformance(walk, node.children[0])
    walkLoopBody(walk, node.children[2], false)
    walk.loops.pop()
    return
  }
  // `while` and `do` differ only in which of the two children comes first, and
  // both are walked in source order — which is the order the warnings come out
  // in, and stage0 walks the same tree in the same direction.
  if (node.kind === NodeKind.While) {
    walk.loops.push(node)
    walkPerformance(walk, node.children[0])
    walkLoopBody(walk, node.children[1], false)
    walk.loops.pop()
    return
  }
  if (node.kind === NodeKind.Do) {
    // `do { ... } while (false)` runs its body once, so nothing in it is
    // replaced by a later pass.
    walk.loops.push(node)
    walkLoopBody(walk, node.children[0], unwrapPerfParens(node.children[1]).kind === NodeKind.False)
    walkPerformance(walk, node.children[1])
    walk.loops.pop()
    return
  }
  if (node.kind === NodeKind.VarDecl) {
    const local = walk.ctx.program.nodeLocals[node.id]
    if (local !== null) {
      walk.declared.push(local)
      walk.declaredDepth.push(walk.loops.length)
      walk.declaredAllocates.push(perfAllocatesVisibly(walk.ctx, node.children[2], walk.loops.length > 0))
    }
    checkLoopAllocation(walk, node)
    checkLoopCollection(walk, node)
    checkLoopCopy(walk, node)
  } else if (node.kind === NodeKind.Binary) {
    if (node.text === "=") {
      checkStringAccumulation(walk, node)
      if (isArenaReassignment(walk, node)) {
        reportArenaReassignment(walk, node)
      } else {
        checkPassDrop(walk, node)
      }
    }
    checkConstantOverflow(walk, node)
    checkShiftCount(walk, node)
  } else if (node.kind === NodeKind.Call) {
    checkWideningConversion(walk, node)
    checkUnfoldedClamp(walk, node)
    checkNotInlinable(walk, node)
    checkArrayChain(walk, node)
    checkLoopSort(walk, node)
    checkLoopIncludes(walk, node)
    checkBuiltKey(walk, node)
  } else if (node.kind === NodeKind.Member) {
    checkCountByFilter(walk, node)
  } else if (node.kind === NodeKind.If) {
    checkHasThenGet(walk, node)
  }
  if (isUnprovenIndex(walk, node)) {
    checkSurvivingBoundsCheck(walk, node)
  }
  if (isUnprovenRange(walk, node)) {
    checkSurvivingRangeCheck(walk, node)
  }
  for (const child of node.children) {
    walkPerformance(walk, child)
  }
}

/** Whether `node` is one of the accesses the bounds analysis could not prove. */
const isUnprovenIndex = (walk: PerfWalk, node: Node): boolean => {
  for (const access of walk.unprovenIndices) {
    if (access === node) {
      return true
    }
  }
  return false
}

/** Whether `node` is one of the range entries the bounds analysis could not prove. */
const isUnprovenRange = (walk: PerfWalk, node: Node): boolean => {
  for (const value of walk.unprovenRanges) {
    if (value === node) {
      return true
    }
  }
  return false
}

/**
 * `s = <something built from s>` inside a loop that does not own `s`. Split
 * from the report below because the arena rule has to know whether this one is
 * already speaking about the same assignment: one line gets one warning.
 */
const isQuadraticAccumulation = (walk: PerfWalk, expr: Node): boolean => {
  if (walk.loops.length === 0) {
    return false
  }
  const left = expr.children[0]
  if (left.kind !== NodeKind.Ident) {
    return false
  }
  const target = walk.ctx.program.nodeLocals[left.id]
  if (target === null || target.type !== T_STRING) {
    return false
  }
  // Declared inside the loop it is assigned in: the string is rebuilt from
  // empty every pass, so it is bounded by one iteration, not by the loop.
  if (walk.depthOf(target) === walk.loops.length) {
    return false
  }
  return accumulates(walk.ctx, expr.children[1], target)
}

/** `s = <something built from s>` inside a loop that does not own `s`. */
const checkStringAccumulation = (walk: PerfWalk, expr: Node): void => {
  if (!isQuadraticAccumulation(walk, expr)) {
    return
  }
  const left = expr.children[0]
  const target = walk.ctx.program.nodeLocals[left.id]
  if (target === null) {
    return
  }
  walk.ctx.performance(
    left,
    `\`${target.name}\` is rebuilt from its own value on every iteration of this loop, so every pass copies all ` +
      "of it (quadratic in time and in arena bytes): collect the pieces in a `string[]` and `join` them after the loop"
  )
}

/** A dynamically sized array allocated per iteration and dead by the end of it. */
const checkLoopAllocation = (walk: PerfWalk, decl: Node): void => {
  if (walk.loops.length === 0) {
    return
  }
  const local = walk.ctx.program.nodeLocals[decl.id]
  const name = decl.children[0]
  if (local === null || name.kind !== NodeKind.Ident) {
    return
  }
  if (!isDynamicArrayAllocation(walk.ctx, decl.children[2])) {
    return
  }
  const loop = walk.loops[walk.loops.length - 1]
  if (!usedOnlyWithinIteration(walk.ctx, loop, local, decl)) {
    return
  }
  walk.ctx.performance(
    name,
    `\`${walk.ctx.program.localText(local)}\` allocates a dynamically sized array on every iteration of this loop and nothing keeps it ` +
      "past the iteration, so the arena grows once per pass: hoist the allocation above the loop and reuse it, " +
      "or open the loop body with `using a = arena()`"
  )
}

// ---- Library calls that repeat their work (diagnostics S2) ------------------------
//
// Each rule here finds a library call whose whole cost is paid again on every
// pass of a loop, or two calls that do one lookup twice, and names the rewrite
// that pays it once. A rule fires only where that rewrite keeps the program's
// meaning as written: the array or table is a local the innermost loop did not
// declare, so every pass sees the same one; a copy or a table the loop builds
// never leaves the pass; nothing between a `has` and its `get` writes the
// table or the key. Two patterns of the same family are not here, because
// the language refuses them before this walk runs: an array's `shift`,
// `unshift` and `splice`, and a spread copy (`[...xs]`).

/**
 * The method `call` names, or `""` when it is not `x.name(...)` or sits in a
 * `?.` chain. By the time this walk runs, the checker has rewritten an array's
 * `map`, `filter`, `slice` and `sort` into a call of their template with the
 * receiver as the first argument (`src/checker/arrays.ts`), so the template's local
 * name says which method was written.
 */
const perfMethodOf = (call: Node): string => {
  const callee = unwrapPerfParens(call.children[0])
  if (isOptionalChain(call)) {
    return ""
  }
  if (callee.kind === NodeKind.Ident) {
    return call.children[1].children.length > 0 ? rewrittenArrayMethod(callee.text) : ""
  }
  return callee.kind === NodeKind.Member ? callee.text : ""
}

/** The receiver of `x.name(...)`, through parentheses; only for a call `perfMethodOf` named. */
const perfReceiverOf = (call: Node): Node => {
  const callee = unwrapPerfParens(call.children[0])
  return unwrapPerfParens(callee.kind === NodeKind.Ident ? call.children[1].children[0] : callee.children[0])
}

/** The arguments of `x.name(...)` as written, without a rewritten call's receiver. */
const perfArgumentsOf = (call: Node): Node[] => {
  const args = call.children[1].children
  if (unwrapPerfParens(call.children[0]).kind !== NodeKind.Ident) {
    return args
  }
  const rest: Node[] = []
  for (let i = 1; i < args.length; i++) {
    rest.push(args[i])
  }
  return rest
}

/** Whether `call` is `xs.name(...)` on an array. */
const isArrayMethodCall = (ctx: CheckContext, call: Node, name: string): boolean => {
  if (call.kind !== NodeKind.Call || perfMethodOf(call) !== name) {
    return false
  }
  const type = ctx.program.nodeTypes[perfReceiverOf(call).id]
  return type >= 0 && ctx.table.isArray(type)
}

/**
 * The local `call`'s array receiver names when `call` is `xs.name(...)` inside
 * a loop and that loop's own pass did not declare `xs`, so every pass works on
 * the same array; `null` for anything else.
 */
const outerArrayLocal = (walk: PerfWalk, call: Node, name: string): Local | null => {
  if (walk.loops.length === 0 || !isArrayMethodCall(walk.ctx, call, name)) {
    return null
  }
  const receiver = perfReceiverOf(call)
  if (receiver.kind !== NodeKind.Ident) {
    return null
  }
  const local = walk.ctx.program.nodeLocals[receiver.id]
  if (local === null || walk.depthOf(local) >= walk.loops.length) {
    return null
  }
  return local
}

/** The global `Map` or `Set` a method call is made on, or `null`: the test `src/features/collections/fusion.ts` makes. */
const perfCollectionOwner = (ctx: CheckContext, call: Node): StructInfo | null => {
  if (perfMethodOf(call) === "" || ctx.program.isCollections()) {
    return null
  }
  const sig: FunctionSig | null = ctx.program.nodeCallees[call.id]
  if (sig === null) {
    return null
  }
  const owner = sig.owner
  if (owner === null || !isCollectionStruct(owner) || call.children[1].children.length === 0) {
    return null
  }
  return owner
}

/**
 * `xs.sort(...)` in a loop: the same array sorted again every pass. A loop
 * that assigns `xs` (`row = parse(line); row.sort()`) sorts a new array each
 * pass, which is not this pattern.
 */
const checkLoopSort = (walk: PerfWalk, call: Node): void => {
  const local = outerArrayLocal(walk, call, "sort")
  if (local === null || assignedIn(walk.ctx, walk.loops[walk.loops.length - 1], local)) {
    return
  }
  const name = walk.ctx.program.localText(local)
  walk.ctx.performance(
    call,
    `\`${name}.sort\` sorts all of \`${name}\` again on every pass of this loop: sort it once after the loop, ` +
      "or keep it in order as it grows by inserting each element where a binary search puts it"
  )
}

/**
 * `xs.includes(x)` in a loop: a search of the whole array every pass, where a
 * `Set` built once answers each with one probe. It fires for an element a
 * `Set` takes as its key, in a loop that does no more to `xs` than read it and
 * push to it. The loop is read for the name `xs` alone: a store through an
 * alias, or in a closure made before the loop, is not seen.
 */
const checkLoopIncludes = (walk: PerfWalk, call: Node): void => {
  const ctx = walk.ctx
  const local = outerArrayLocal(walk, call, "includes")
  if (
    local === null ||
    !isCollectionKey(ctx, ctx.table.refOf(ctx.program.nodeTypes[perfReceiverOf(call).id]))
  ) {
    return
  }
  if (!onlyReadOrPushed(ctx, walk.loops[walk.loops.length - 1], local)) {
    return
  }
  const name = ctx.program.localText(local)
  ctx.performance(
    call,
    `\`${name}.includes\` searches \`${name}\` from its first element on every pass of this loop: ` +
      "build a `Set` of its elements once before the loop and ask `has`, with an `add` beside each `push`"
  )
}

/**
 * Whether `expr` is a name for `local`. Both sides are followed to the local
 * they were captured from: inside an arrow, `local` may itself be a capture.
 */
const namesLocal = (ctx: CheckContext, expr: Node, local: Local): boolean => {
  const target = unwrapPerfParens(expr)
  if (target.kind !== NodeKind.Ident) {
    return false
  }
  const bound: Local | null = sourceLocal(ctx.program.nodeLocals[target.id])
  return bound !== null && bound === (local.captureOf ?? local)
}

/** The target `root` assigns, or steps with `++` or `--`; `null` when `root` itself writes nothing. */
const writtenTarget = (root: Node): Node | null => {
  const writes =
    (root.kind === NodeKind.Binary && isAssignmentOperator(root.text)) ||
    (root.kind === NodeKind.Unary && (root.text === "++" || root.text === "--"))
  return writes ? unwrapPerfParens(root.children[0]) : null
}

/**
 * Whether `root` only grows the array `local` or reads it: an element read, a
 * `.length`, or a method that takes no element out and stores over none. A
 * bare mention (an argument, an alias, an assignment) could do either
 * somewhere else, so it answers no.
 */
const onlyReadOrPushed = (ctx: CheckContext, root: Node, local: Local): boolean => {
  const target = writtenTarget(root)
  if (target !== null && target.kind === NodeKind.Index && namesLocal(ctx, target.children[0], local)) {
    return false
  }
  if (root.kind === NodeKind.Member && namesLocal(ctx, root.children[0], local)) {
    return root.text === "push" || !isArrayWriteMethod(root.text)
  }
  if (root.kind === NodeKind.Index && namesLocal(ctx, root.children[0], local)) {
    return onlyReadOrPushed(ctx, root.children[1], local)
  }
  if (namesLocal(ctx, root, local)) {
    return false
  }
  for (const child of root.children) {
    if (!onlyReadOrPushed(ctx, child, local)) {
      return false
    }
  }
  return true
}

/** `xs.map(f).filter(g)` and the other chains of the two: an array built only to be walked once. */
const checkArrayChain = (walk: PerfWalk, call: Node): void => {
  const ctx = walk.ctx
  const outer = perfMethodOf(call)
  if (outer !== "map" && outer !== "filter") {
    return
  }
  const inner = perfReceiverOf(call)
  if (!isArrayMethodCall(ctx, inner, "map") && !isArrayMethodCall(ctx, inner, "filter")) {
    return
  }
  ctx.performance(
    call,
    `\`${perfMethodOf(inner)}(...).${outer}(...)\` builds a whole array only for \`${outer}\` to walk it once ` +
      "and drop it: do both steps in one `for...of` loop that pushes each result"
  )
}

/** `xs.filter(f).length`: an array of the matches built only to be counted. */
const checkCountByFilter = (walk: PerfWalk, member: Node): void => {
  if (
    member.text !== "length" ||
    !isArrayMethodCall(walk.ctx, unwrapPerfParens(member.children[0]), "filter")
  ) {
    return
  }
  walk.ctx.performance(
    member,
    "`filter(...).length` builds an array of the matches only to count them: count them with an `i32` " +
      "in a `for...of` loop, which allocates nothing"
  )
}

/**
 * `m.get(a + "," + b)` in a loop: a key string allocated, hashed and compared
 * per lookup. A key built only from literals and locals the loop neither
 * declares nor assigns is the same string every pass, and hoisting it is the
 * rewrite, not a packed key, so it is not reported.
 */
const checkBuiltKey = (walk: PerfWalk, call: Node): void => {
  if (walk.loops.length === 0) {
    return
  }
  const ctx = walk.ctx
  const method = perfMethodOf(call)
  if (method !== "get" && method !== "has" && method !== "set" && method !== "add" && method !== "delete") {
    return
  }
  if (perfCollectionOwner(ctx, call) === null) {
    return
  }
  const key = unwrapPerfParens(call.children[1].children[0])
  if (!isBuiltString(ctx, key) || loopInvariantKey(walk, key)) {
    return
  }
  ctx.performance(
    key,
    `this \`${method}\` key is a string built on every pass of the loop, so each lookup allocates it and then ` +
      "hashes and compares every character: key the table by one number packed from the parts, " +
      "or nest a `Map` per part"
  )
}

/**
 * Whether `expr` is the same value on every pass of the innermost loop: only
 * literals, `+` and template holes over locals declared outside the loop that
 * the loop never assigns. A call, a field or an element read may change.
 */
const loopInvariantKey = (walk: PerfWalk, expr: Node): boolean => {
  const e = unwrapPerfParens(expr)
  if (e.kind === NodeKind.String || e.kind === NodeKind.Number || e.kind === NodeKind.TemplateText) {
    return true
  }
  if (e.kind === NodeKind.Ident) {
    const local = sourceLocal(walk.ctx.program.nodeLocals[e.id])
    return (
      local !== null &&
      walk.depthOf(local) < walk.loops.length &&
      !assignedIn(walk.ctx, walk.loops[walk.loops.length - 1], local)
    )
  }
  if ((e.kind === NodeKind.Binary && e.text === "+") || e.kind === NodeKind.Template) {
    for (const child of e.children) {
      if (!loopInvariantKey(walk, child)) {
        return false
      }
    }
    return true
  }
  return false
}

/** Whether anything inside `root` assigns `local`, or steps it with `++` or `--`. */
const assignedIn = (ctx: CheckContext, root: Node, local: Local): boolean => {
  const target = writtenTarget(root)
  if (target !== null && namesLocal(ctx, target, local)) {
    return true
  }
  for (const child of root.children) {
    if (assignedIn(ctx, child, local)) {
      return true
    }
  }
  return false
}

/** A string `+` or a template literal with a hole: an expression that builds a new string. */
const isBuiltString = (ctx: CheckContext, expr: Node): boolean => {
  if (expr.kind === NodeKind.Binary) {
    return expr.text === "+" && ctx.program.nodeTypes[expr.id] === T_STRING
  }
  if (expr.kind !== NodeKind.Template) {
    return false
  }
  for (const part of expr.children) {
    if (part.kind !== NodeKind.TemplateText) {
      return true
    }
  }
  return false
}

/**
 * `if (m.has(k)) { ... m.get(k) ... }`: two probes of the table for one key.
 * `src/features/collections/fusion.ts` folds a `has` into the `set` that follows it, and a `get`
 * into the `set` it is an argument of, but never a `has` into a `get`. A
 * `!m.has(k)` guard is followed into its `else` branch, the one where the key
 * is present.
 */
const checkHasThenGet = (walk: PerfWalk, stmt: Node): void => {
  const ctx = walk.ctx
  const condition = unwrapPerfParens(stmt.children[0])
  const guards: Node[] = []
  let branch = stmt.children[1]
  if (condition.kind === NodeKind.Unary && condition.text === "!") {
    if (stmt.children.length < 3) {
      return
    }
    guards.push(unwrapPerfParens(condition.children[0]))
    branch = stmt.children[2]
  } else {
    collectConjuncts(condition, guards)
  }
  // One list for every guard: a guard that finds nothing leaves it empty, and
  // the first that finds a `get` reports and returns.
  const found: Node[] = []
  for (let i = 0; i < guards.length; i++) {
    if (reportGuardGet(ctx, guards, i, branch, found)) {
      return
    }
  }
}

/**
 * Whether `guards[i]` is a `has` on a `Map` whose key a later guard or
 * `branch` reads again with `get`, reporting it when it is. A function of its
 * own so that what one guard allocates is released before the next.
 */
const reportGuardGet = (ctx: CheckContext, guards: Node[], i: i32, branch: Node, found: Node[]): boolean => {
  const has = guards[i]
  if (has.kind !== NodeKind.Call || perfMethodOf(has) !== "has") {
    return false
  }
  const owner = perfCollectionOwner(ctx, has)
  if (owner === null || !isMapOwner(owner)) {
    return false
  }
  const table = perfReceiverOf(has)
  const key = unwrapPerfParens(has.children[1].children[0])
  if (!isPerfPlace(ctx, table) || !isPerfPlace(ctx, key)) {
    return false
  }
  // Only what runs after the `has` can repeat its lookup: the operands to its
  // right, then the branch.
  let open = true
  for (let j = i + 1; j < guards.length && open; j++) {
    open = scanForGet(ctx, guards[j], table, key, found)
  }
  if (open) {
    scanForGet(ctx, branch, table, key, found)
  }
  if (found.length === 0) {
    return false
  }
  const tableText = perfPlaceText(ctx, table)
  const keyText = perfPlaceText(ctx, key)
  const get = `${tableText}.get(${keyText})`
  ctx.performance(
    found[0],
    `\`${tableText}.has(${keyText})\` and then \`${get}\` hash the key and search the table twice: ` +
      `call \`${get}\` once, bind it to a \`const\` and test that with \`!== undefined\`, ` +
      "which narrows it to the value"
  )
  return true
}

/** The operands of an `&&` chain, left to right, through parentheses. */
const collectConjuncts = (expr: Node, out: Node[]): void => {
  const e = unwrapPerfParens(expr)
  if (e.kind === NodeKind.Binary && e.text === "&&") {
    collectConjuncts(e.children[0], out)
    collectConjuncts(e.children[1], out)
    return
  }
  out.push(e)
}

/**
 * Walk `node` in evaluation order for a `get` of `key` on `table` and push the
 * first one to `found`. Answers false once the search is over: a `get` was
 * found, or the table or the key may have changed. Any call but a `has` or
 * `get` on a `Map` or `Set`, or a numeric conversion, may change either (a
 * `set` on the table, so a `get` inside the `set` it fuses with is never
 * reached; `this.touch(k)`; `bump(m, k)`, handed the table), and so may a
 * `new`, or a write of either place or of a place either is read through
 * (`node = node.next` for the key `node.key`). An arrow is a function of its
 * own and is not looked into.
 */
const scanForGet = (ctx: CheckContext, node: Node, table: Node, key: Node, found: Node[]): boolean => {
  if (node.kind === NodeKind.Arrow) {
    return true
  }
  if (node.kind === NodeKind.New) {
    return false
  }
  if (node.kind === NodeKind.Call) {
    const args = node.children[1].children
    if (
      perfMethodOf(node) === "get" &&
      args.length > 0 &&
      samePerfPlace(ctx, perfReceiverOf(node), table) &&
      samePerfPlace(ctx, unwrapPerfParens(args[0]), key)
    ) {
      found.push(node)
      return false
    }
    if (!changesNothing(ctx, node)) {
      return false
    }
  }
  const written =
    (node.kind === NodeKind.Binary && isAssignmentOperator(node.text)) ||
    (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--"))
  if (written) {
    const target = unwrapPerfParens(node.children[0])
    if (perfWritesThrough(ctx, target, table) || perfWritesThrough(ctx, target, key)) {
      return false
    }
  }
  for (const child of node.children) {
    if (!scanForGet(ctx, child, table, key, found)) {
      return false
    }
  }
  return true
}

/** A call that writes nothing: a `has` or `get` on a `Map` or `Set`, or a numeric conversion builtin. */
const changesNothing = (ctx: CheckContext, call: Node): boolean => {
  const method = perfMethodOf(call)
  if ((method === "has" || method === "get") && perfCollectionOwner(ctx, call) !== null) {
    return true
  }
  const program = ctx.program
  return (
    isBuiltinConversion(program, call, "toI32") ||
    isBuiltinConversion(program, call, "toI64") ||
    isBuiltinConversion(program, call, "toU32") ||
    isBuiltinConversion(program, call, "toU64") ||
    isBuiltinConversion(program, call, "toF64")
  )
}

/**
 * Whether writing `target` changes `place`: it is `place` itself, or a
 * receiver `place` is read through (`node` and `node.next` for `node.next.key`).
 */
const perfWritesThrough = (ctx: CheckContext, target: Node, place: Node): boolean => {
  let p = place
  while (p.kind === NodeKind.Member) {
    if (samePerfPlace(ctx, target, p)) {
      return true
    }
    p = unwrapPerfParens(p.children[0])
  }
  return samePerfPlace(ctx, target, p)
}

/** Whether `perfPlaceText` spells `node`, asked without building the spelling. */
const isPerfPlace = (ctx: CheckContext, node: Node): boolean => {
  if (node.kind === NodeKind.Ident) {
    return ctx.program.nodeLocals[node.id] !== null
  }
  if (node.kind === NodeKind.Member) {
    const receiver = unwrapPerfParens(node.children[0])
    return (
      receiver.kind !== NodeKind.String &&
      receiver.kind !== NodeKind.Number &&
      !isOptionalChain(node) &&
      isPerfPlace(ctx, receiver)
    )
  }
  return node.kind === NodeKind.This || node.kind === NodeKind.String || node.kind === NodeKind.Number
}

/**
 * How a table or key is spelled when it names the same value at both calls —
 * a local, a parameter, a `this.<field>` path, or a literal key — or `""` for
 * anything else, which a second call evaluates anew.
 */
const perfPlaceText = (ctx: CheckContext, node: Node): string => {
  if (node.kind === NodeKind.Ident) {
    const local = ctx.program.nodeLocals[node.id]
    return local === null ? "" : node.text
  }
  if (node.kind === NodeKind.This) {
    return "this"
  }
  if (node.kind === NodeKind.Member) {
    const receiver = unwrapPerfParens(node.children[0])
    if (receiver.kind === NodeKind.String || receiver.kind === NodeKind.Number || isOptionalChain(node)) {
      return ""
    }
    const base = perfPlaceText(ctx, receiver)
    return base.length === 0 ? "" : `${base}.${node.text}`
  }
  if (node.kind === NodeKind.String) {
    return `"${node.text}"`
  }
  return node.kind === NodeKind.Number ? node.text : ""
}

/** Whether `a` and `b` are spelled the same way and name the same place (`src/features/collections/fusion.ts`'s `samePlace`). */
const samePerfPlace = (ctx: CheckContext, a: Node, b: Node): boolean => {
  if (a.kind !== b.kind) {
    return false
  }
  if (a.kind === NodeKind.Ident) {
    const local = ctx.program.nodeLocals[a.id]
    const other = ctx.program.nodeLocals[b.id]
    return local !== null && other !== null && local === other
  }
  if (a.kind === NodeKind.This) {
    return true
  }
  if (a.kind === NodeKind.Member) {
    return (
      a.text === b.text &&
      samePerfPlace(ctx, unwrapPerfParens(a.children[0]), unwrapPerfParens(b.children[0]))
    )
  }
  return (a.kind === NodeKind.String || a.kind === NodeKind.Number) && a.text === b.text
}

/**
 * A `Map` or `Set` built per pass and dropped at its end. The rewrite's
 * `clear()` zeroes the bucket array in place and keeps its size
 * (`std/collections.ts`), so the next pass does not grow it again.
 */
const checkLoopCollection = (walk: PerfWalk, decl: Node): void => {
  const ctx = walk.ctx
  if (walk.loops.length === 0 || ctx.program.isCollections()) {
    return
  }
  const local = ctx.program.nodeLocals[decl.id]
  const name = decl.children[0]
  const init = unwrapPerfParens(decl.children[2])
  if (local === null || name.kind !== NodeKind.Ident || init.kind !== NodeKind.New) {
    return
  }
  // `new Map(entries)` fills the table, which a `clear` would not.
  if (init.children[2].children.length > 0) {
    return
  }
  const type = ctx.program.nodeTypes[init.id]
  const info: StructInfo | null =
    type >= 0 && ctx.table.isStruct(type) ? ctx.program.structByType(type) : null
  if (info === null || !isCollectionStruct(info)) {
    return
  }
  if (!usedOnlyInPass(ctx, walk.loops[walk.loops.length - 1], local, decl)) {
    return
  }
  const text = ctx.program.localText(local)
  walk.ctx.performance(
    name,
    `\`${text}\` is a new \`${isMapOwner(info) ? "Map" : "Set"}\` on every pass of this loop and nothing keeps it ` +
      "past the pass, so each pass allocates a table and grows it again from empty: create it once above " +
      `the loop and call \`${text}.clear()\` at the start of each pass, which keeps the slots it grew`
  )
}

/**
 * Every reference to the table `local` inside `root` is used where it stands:
 * the receiver of a method call, or a `.size`. Anything else — an argument, a
 * store, a `return`, a reassignment — may keep it past the pass, and then one
 * table shared by every pass would be wrong. `own` is its declaration.
 */
const usedOnlyInPass = (ctx: CheckContext, root: Node, local: Local, own: Node): boolean => {
  if (root === own) {
    return usedOnlyInPass(ctx, own.children[2], local, own)
  }
  if (root.kind === NodeKind.Call) {
    const callee = unwrapPerfParens(root.children[0])
    if (callee.kind === NodeKind.Member && isLocalRef(ctx, callee.children[0], local)) {
      return usedOnlyInPass(ctx, root.children[1], local, own)
    }
  }
  if (root.kind === NodeKind.Member && root.text === "size" && isLocalRef(ctx, root.children[0], local)) {
    return true
  }
  if (root.kind === NodeKind.Ident) {
    const bound = sourceLocal(ctx.program.nodeLocals[root.id])
    return bound === null || bound !== local
  }
  for (const child of root.children) {
    if (!usedOnlyInPass(ctx, child, local, own)) {
      return false
    }
  }
  return true
}

/** `const c = xs.slice()` per pass, where the pass only reads `c` and `xs`. */
const checkLoopCopy = (walk: PerfWalk, decl: Node): void => {
  const ctx = walk.ctx
  const local = ctx.program.nodeLocals[decl.id]
  const name = decl.children[0]
  const init = unwrapPerfParens(decl.children[2])
  if (local === null || name.kind !== NodeKind.Ident) {
    return
  }
  const source = outerArrayLocal(walk, init, "slice")
  if (source === null) {
    return
  }
  const args = perfArgumentsOf(init)
  const whole =
    args.length === 0 ||
    (args.length === 1 &&
      unwrapPerfParens(args[0]).kind === NodeKind.Number &&
      unwrapPerfParens(args[0]).text === "0")
  const loop = walk.loops[walk.loops.length - 1]
  if (!whole || !readOnlyIn(ctx, loop, local, name) || !readOnlyIn(ctx, loop, source, init)) {
    return
  }
  const copy = ctx.program.localText(local)
  const original = ctx.program.localText(source)
  ctx.performance(
    name,
    `\`${copy}\` copies all of \`${original}\` on every pass of this loop, and the pass changes neither of them: ` +
      `read \`${original}\` where it stands, or copy it once above the loop`
  )
}

/**
 * Every reference to the array `local` inside `root` only reads it: an element
 * read, a `.length`, or a `for...of` source. An element write, a method call,
 * an argument, a store or a reassignment may change it or keep it. `skip` is
 * a node not to look into (the copy's own name, or the copying call). Only
 * `local`'s own name is followed: a write through another local that holds the
 * same array, set above the loop (`ys = xs` there, `ys.push(1)` in it), is
 * not seen here.
 */
const readOnlyIn = (ctx: CheckContext, root: Node, local: Local, skip: Node): boolean => {
  if (root === skip) {
    return true
  }
  const written =
    (root.kind === NodeKind.Binary && isAssignmentOperator(root.text)) ||
    (root.kind === NodeKind.Unary && (root.text === "++" || root.text === "--"))
  if (written) {
    const target = unwrapPerfParens(root.children[0])
    if (target.kind === NodeKind.Index && isLocalRef(ctx, target.children[0], local)) {
      return false
    }
  }
  if (root.kind === NodeKind.Index && isLocalRef(ctx, root.children[0], local)) {
    return readOnlyIn(ctx, root.children[1], local, skip)
  }
  if (root.kind === NodeKind.Member && root.text === "length" && isLocalRef(ctx, root.children[0], local)) {
    return true
  }
  if (root.kind === NodeKind.ForOf && isLocalRef(ctx, root.children[1], local)) {
    return readOnlyIn(ctx, root.children[0], local, skip) && readOnlyIn(ctx, root.children[2], local, skip)
  }
  if (root.kind === NodeKind.Ident) {
    return !namesLocal(ctx, root, local)
  }
  for (const child of root.children) {
    if (!readOnlyIn(ctx, child, local, skip)) {
      return false
    }
  }
  return true
}

/** Strip parentheses; every shape test here is about the expression inside them. */
const unwrapPerfParens = (expr: Node): Node => {
  let inner = expr
  while (inner.kind === NodeKind.Paren) {
    inner = inner.children[0]
  }
  return inner
}

/**
 * The value of `expr` is `target`'s own contents plus something. Only `+`
 * chains and template holes are followed, because those are the two forms
 * that copy the accumulator; `s = f(s)` or `s = cond ? s : t` may do anything
 * or nothing, and guessing would break the "name a concrete rewrite" bar.
 */
const accumulates = (ctx: CheckContext, expr: Node, target: Local): boolean => {
  const e = unwrapPerfParens(expr)
  if (e.kind === NodeKind.Ident) {
    const bound = ctx.program.nodeLocals[e.id]
    return bound !== null && bound === target
  }
  if (e.kind === NodeKind.Binary && e.text === "+") {
    return accumulates(ctx, e.children[0], target) || accumulates(ctx, e.children[1], target)
  }
  if (e.kind === NodeKind.Template) {
    for (const part of e.children) {
      if (part.kind !== NodeKind.TemplateText && accumulates(ctx, part, target)) {
        return true
      }
    }
  }
  return false
}

/**
 * `expr` allocates an array whose size is not a compile-time constant, so WP6
 * cannot turn it into an entry-block alloca and it comes out of the arena
 * every time it runs. `new Array<T>(4)`, `[a, b]` and `new C(...)` are all
 * stackable and therefore not this.
 *
 * The literal test is deliberately the syntactic one `src/analysis/escape.ts` uses to
 * decide the stack slot, because the warning must fire exactly where that
 * decision goes the other way: a `const n = 8` is a local, not a literal, and
 * both sides agree it is dynamic.
 */
const isDynamicArrayAllocation = (ctx: CheckContext, expr: Node): boolean => {
  const e = unwrapPerfParens(expr)
  if (e.kind !== NodeKind.New || !ctx.table.isArray(ctx.program.nodeTypes[e.id])) {
    return false
  }
  const args = e.children[2]
  // The checker already requires exactly one argument; anything else is a
  // rejected program the walk never reaches.
  if (args.children.length !== 1) {
    return false
  }
  const length = unwrapPerfParens(args.children[0])
  return length.kind !== NodeKind.Number || !isNonNegativeInteger(length.text)
}

/** The literal is a non-negative integer as written: no sign, no dot, no exponent. */
const isNonNegativeInteger = (text: string): boolean => {
  if (text.length === 0) {
    return false
  }
  let i = 0
  while (i < text.length) {
    const c = text.charCodeAt(i)
    if (c < 48 || c > 57) {
      return false
    }
    i = i + 1
  }
  return true
}

/**
 * Every reference to `local` inside `root` is consumed where it stands: an
 * element read or write, a `.length`, or a `for...of` source. Anything else —
 * a `push`, an argument, a store, a `return`, a reassignment, a bare mention —
 * may keep the value past the iteration, and then the allocation is not
 * redundant and hoisting it would be wrong.
 *
 * `own` is the declaration that introduced `local`; its own name is not a use.
 */
const usedOnlyWithinIteration = (ctx: CheckContext, root: Node, local: Local, own: Node): boolean => {
  if (root === own) {
    return usedOnlyWithinIteration(ctx, own.children[2], local, own)
  }
  if (root.kind === NodeKind.Index && isLocalRef(ctx, root.children[0], local)) {
    return usedOnlyWithinIteration(ctx, root.children[1], local, own)
  }
  if (root.kind === NodeKind.Member && root.text === "length" && isLocalRef(ctx, root.children[0], local)) {
    return true
  }
  if (root.kind === NodeKind.ForOf && isLocalRef(ctx, root.children[1], local)) {
    return (
      usedOnlyWithinIteration(ctx, root.children[0], local, own) &&
      usedOnlyWithinIteration(ctx, root.children[2], local, own)
    )
  }
  if (root.kind === NodeKind.Ident) {
    // A data-parallel arrow's capture is the local it was made from (WP29).
    const bound = sourceLocal(ctx.program.nodeLocals[root.id])
    return bound === null || bound !== local
  }
  for (const child of root.children) {
    if (!usedOnlyWithinIteration(ctx, child, local, own)) {
      return false
    }
  }
  return true
}

/** `expr` is a direct reference to `local` (through parentheses only). */
const isLocalRef = (ctx: CheckContext, expr: Node, local: Local): boolean => {
  const e = unwrapPerfParens(expr)
  if (e.kind !== NodeKind.Ident) {
    return false
  }
  const bound = ctx.program.nodeLocals[e.id]
  return bound !== null && bound === local
}

// ---- Memory that is allocated and then never released ----------------------------
//
// The stage1 half of the same rule in stage0's `src/checker/performance.ts`, where the
// measurement and the reasoning are written out. In short: WP6 releases a
// function's arena temporaries on the way out only when it can prove they all
// die with the frame, and assigning an allocation to a local takes that proof
// away for the whole body — the stack rule needs a fixed binding, so the value
// classifies as `leaks`, `allocLeaks` goes on, and the `nish_arena_mark` /
// `nish_arena_release` bracket is not emitted at all.
//
// The rule fires only where an allocation is *dropped*: the local was declared
// holding one, so the value it held is unreachable after the assignment and
// nothing will ever free it. A local given its one value in a branch (`let
// what = "unbound"` and three arms that assign a template) retains memory too,
// but there is no rewrite worth naming there, and §8 is explicit that a
// warning nobody can act on is worse than no warning.

/** The builtins that hand back freshly allocated memory by plain identifier. */
const perfIsReadBuiltin = (name: string): boolean => name === "readFileSync" || name === "readBytesSync"

/**
 * `expr` allocates from the arena in a way the checker can see for itself: a
 * `new`, an object or array literal, a template with a hole, a string
 * concatenation, a `readFileSync`, or, inside a loop, an `Ok(..)`/`Err(..)`
 * whose `Result` is boxed. Outside a loop a boxed `Result` site that stays in
 * the function gets its own stack slot, so it drops nothing in the arena; one
 * that leaves goes where the local goes, which the rules below already ask.
 *
 * A call to a user function is deliberately not counted even though it may
 * allocate: whether it does is a whole-program fact the attribute fixpoint
 * owns, and a guess that fires on a call that allocates nothing is the
 * un-actionable kind of warning. A string literal is not counted either — it
 * is constant data, not an allocation.
 */
const perfAllocatesVisibly = (ctx: CheckContext, expr: Node, inLoop: boolean): boolean => {
  const e = unwrapPerfParens(expr)
  if (e.kind === NodeKind.New || e.kind === NodeKind.Object || e.kind === NodeKind.Array) {
    return true
  }
  // A template *with a hole* builds a new string; one without is a literal and
  // allocates nothing. The parser gives both `NodeKind.Template`, where stage0's
  // `ts.isTemplateExpression` already excludes the hole-less form, so the test
  // has to be made here or the two compilers disagree.
  if (e.kind === NodeKind.Template) {
    for (const part of e.children) {
      if (part.kind !== NodeKind.TemplateText) {
        return true
      }
    }
    return false
  }
  if (e.kind === NodeKind.Call) {
    if (isResultConstructorCall(ctx.program, ctx.table, e)) {
      return inLoop && !ctx.table.resultByValue(ctx.program.nodeTypes[e.id])
    }
    const callee = unwrapPerfParens(e.children[0])
    return callee.kind === NodeKind.Ident && perfIsReadBuiltin(callee.text) && !ctx.sigs.has(callee.text)
  }
  return e.kind === NodeKind.Binary && e.text === "+" && ctx.program.nodeTypes[e.id] === T_STRING
}

/**
 * A type that is a pointer at run time, and so names memory somebody has to
 * own. A `Result` is counted with them even though a small one travels in a
 * register: the rule uses this to decide when to stay quiet, and counting a
 * borderline type as a pointer only ever means one warning fewer.
 */
const perfIsPointerType = (ctx: CheckContext, type: i32): boolean =>
  ctx.table.isPointer(type) || ctx.table.isNullable(type) || ctx.table.isResult(type)

/**
 * A use of `local` that can let the value it holds outlive the statement it
 * appears in: an argument (a `push` is one), a `return`, an element of an
 * array or object literal, the right-hand side of an assignment, or the
 * initializer of another binding. Everything else — an operand, a field or
 * element read or write through it, `.length`, a `for...of` source — consumes
 * the value where it stands and cannot keep it.
 */
const perfCapturesLocal = (ctx: CheckContext, node: Node, local: Local): boolean => {
  if (node.kind === NodeKind.Call) {
    for (const arg of node.children[1].children) {
      if (perfMayYieldLocal(ctx, arg, local)) {
        return true
      }
    }
    return perfReceiverMayBeKept(ctx, node.children[0], local)
  }
  // A constructor keeps what it is handed as readily as a call does: `head =
  // new Node(i, head)` stores the old list in the new node.
  if (node.kind === NodeKind.New) {
    for (const arg of node.children[2].children) {
      if (perfMayYieldLocal(ctx, arg, local)) {
        return true
      }
    }
    return false
  }
  if (node.kind === NodeKind.Array) {
    for (const element of node.children) {
      if (perfMayYieldLocal(ctx, element, local)) {
        return true
      }
    }
    return false
  }
  if (node.kind === NodeKind.Return || node.kind === NodeKind.Property) {
    return perfMayYieldLocal(ctx, node.children[0], local)
  }
  if (node.kind === NodeKind.VarDecl) {
    return perfMayYieldLocal(ctx, node.children[2], local)
  }
  return node.kind === NodeKind.Binary && node.text === "=" && perfMayYieldLocal(ctx, node.children[1], local)
}

/**
 * Whether `expr` may evaluate to the value `local` holds: the local itself, or
 * a conditional with it in either arm, so that `ks.push(i > 1 ? s : "z")`
 * counts as keeping `s`.
 */
const perfMayYieldLocal = (ctx: CheckContext, expr: Node, local: Local): boolean => {
  const e = unwrapPerfParens(expr)
  if (e.kind === NodeKind.Conditional) {
    return perfMayYieldLocal(ctx, e.children[1], local) || perfMayYieldLocal(ctx, e.children[2], local)
  }
  return isLocalRef(ctx, e, local)
}

/**
 * A method called on `local` may keep its receiver, as `cur.attach(reg)` does
 * when `attach` pushes `this`, and this walk cannot see into the method. A
 * string's and an array's methods are the language's own and keep neither:
 * they copy what they return, and so are a `Result`'s (`isOk`, `isErr`,
 * `unwrapOr`, `expect`, `orReturn`): each hands back a flag or the payload,
 * never the `Result` itself.
 */
const perfReceiverMayBeKept = (ctx: CheckContext, callee: Node, local: Local): boolean => {
  const c = unwrapPerfParens(callee)
  if (c.kind !== NodeKind.Member || !isLocalRef(ctx, c.children[0], local)) {
    return false
  }
  return local.type !== T_STRING && !ctx.table.isArray(local.type) && !ctx.table.isResult(local.type)
}

/**
 * Whether the value `local` holds *when `expr` runs* may already be reachable
 * from somewhere else, which is what decides whether the assignment really
 * drops it.
 *
 * The question is about order, not about existence, and this compiler's own
 * `astLines` is why. It builds a line, replaces it in a branch, and only then
 * pushes it: the replaced value is dead and the warning is right. Turn the two
 * around — push, then reassign, in a loop — and every pushed value is still
 * reachable through the array and the warning would be wrong.
 *
 * So: inside a loop, any capture anywhere in the outermost enclosing loop
 * counts, because control comes back around to the assignment with the capture
 * behind it. Outside one, only a capture that finishes before the assignment
 * starts can have taken a value the assignment is about to drop.
 */
const perfHeldValueMayBeReachable = (walk: PerfWalk, expr: Node, local: Local): boolean => {
  // The assignment's own right-hand side runs before the store, so a capture
  // there keeps the old value wherever the assignment stands: `head = new
  // Node(1, head)` hands it to the node that replaces it.
  if (perfScanForCapture(walk.ctx, expr.children[1], local, true, 0)) {
    return true
  }
  const inLoop = walk.loops.length > 0
  const root = inLoop ? walk.loops[0] : walk.body
  return perfScanForCapture(walk.ctx, root, local, inLoop, expr.start)
}

const perfScanForCapture = (
  ctx: CheckContext,
  node: Node,
  local: Local,
  inLoop: boolean,
  before: i32
): boolean => {
  if ((inLoop || node.end <= before) && perfCapturesLocal(ctx, node, local)) {
    return true
  }
  for (const child of node.children) {
    if (perfScanForCapture(ctx, child, local, inLoop, before)) {
      return true
    }
  }
  return false
}

/**
 * The local `expr` assigns, when it is one the two dropped-allocation rules
 * ask about: a local that is not a parameter, of a type that names memory,
 * given a value the checker can see allocating. `null` for anything else.
 */
const perfDroppingTarget = (walk: PerfWalk, expr: Node): Local | null => {
  const left = expr.children[0]
  if (left.kind !== NodeKind.Ident) {
    return null
  }
  const ctx = walk.ctx
  const target = ctx.program.nodeLocals[left.id]
  if (target === null || target.storage === STORAGE_PARAM || !perfIsPointerType(ctx, target.type)) {
    return null
  }
  return perfAllocatesVisibly(ctx, expr.children[1], walk.loops.length > 0) ? target : null
}

/**
 * `s = <an allocation>` where `s` is a local that was declared holding one
 * (NL9003). Split from the report because the per-pass rule runs only when
 * this one does not speak about the same assignment: one line gets one
 * warning. The guards are stage0's, in the same order.
 */
const isArenaReassignment = (walk: PerfWalk, expr: Node): boolean => {
  const target = perfDroppingTarget(walk, expr)
  if (target === null || perfIsPointerType(walk.ctx, walk.sig.returnType)) {
    return false
  }
  if (isQuadraticAccumulation(walk, expr) || !walk.declaredHoldingAllocation(target)) {
    return false
  }
  return !perfHeldValueMayBeReachable(walk, expr, target)
}

/**
 * Walk a loop's body with `walk.passAssignments` set to the assignments that
 * run on every one of its passes: each `x = ...` that is a statement of its own
 * at the body's top level. A body whose top level ends the loop (`break`,
 * `return`, `throw`, a labelled `continue`) runs at most once, and so does one
 * `once` says runs once, so it has none: whatever it assigns is never replaced by a later pass. The
 * list is the innermost loop's alone, and the enclosing loop's comes back when
 * the body is done.
 */
const walkLoopBody = (walk: PerfWalk, body: Node, once: boolean): void => {
  const enclosing = walk.passAssignments
  const assignments: Node[] = []
  let loops = !once
  const statements: Node[] = []
  if (body.kind === NodeKind.Block) {
    for (const statement of body.children) {
      if (
        statement.kind === NodeKind.Break ||
        statement.kind === NodeKind.Return ||
        statement.kind === NodeKind.Throw ||
        (statement.kind === NodeKind.Continue && statement.text !== "")
      ) {
        loops = false
      }
      statements.push(statement)
    }
  } else {
    statements.push(body)
  }
  for (const statement of statements) {
    if (!loops || statement.kind !== NodeKind.ExprStmt) {
      continue
    }
    const expr = unwrapPerfParens(statement.children[0])
    if (expr.kind === NodeKind.Binary && expr.text === "=") {
      assignments.push(expr)
    }
  }
  walk.passAssignments = assignments
  walkPerformance(walk, body)
  walk.passAssignments = enclosing
}

/**
 * `x = <an allocation>` on every pass of a loop, where `x` is a local declared
 * outside it (NL9016). Each pass drops the value the pass before gave `x`, and
 * nothing frees it while the loop runs: the pass cannot take a scope, because a
 * fresh value outlives it in `x`, and a `using a = arena()` block refuses the
 * same assignment (NL2418). So memory grows with the number of passes, however
 * little of it the program can still reach.
 *
 * This is the case NL9003 leaves silent, because `x` was declared holding a
 * literal (`let last = ""`). Here the declaration does not matter: the value
 * dropped from the second pass on is this assignment's own allocation. Silent
 * when NL9002 or NL9003 already reports the line, and when any capture in the
 * loop may have kept the old value reachable (`perfHeldValueMayBeReachable`),
 * in which case nothing is dropped.
 */
const checkPassDrop = (walk: PerfWalk, expr: Node): void => {
  if (walk.loops.length === 0 || !walk.isPassAssignment(expr)) {
    return
  }
  const target = perfDroppingTarget(walk, expr)
  if (target === null || walk.depthOf(target) >= walk.loops.length) {
    return
  }
  if (isQuadraticAccumulation(walk, expr) || perfHeldValueMayBeReachable(walk, expr, target)) {
    return
  }
  const ctx = walk.ctx
  const left = expr.children[0]
  ctx.performance(
    left,
    `\`${target.name}\` is given a new allocation on every pass of this loop and drops the one the pass before ` +
      "gave it: nothing can reach that value again and nothing frees it while the loop runs, so memory grows with " +
      `every pass. Declare \`${target.name}\` with \`const\` inside the loop when only its pass reads it, or keep ` +
      "what the last pass needs as numbers and build the value once after the loop"
  )
}

/**
 * The NL9003 report for an assignment `isArenaReassignment` found. Reported on
 * the target, because the assignment is the thing to change.
 */
const reportArenaReassignment = (walk: PerfWalk, expr: Node): void => {
  const left = expr.children[0]
  const target = walk.ctx.program.nodeLocals[left.id]
  if (target === null) {
    return
  }
  walk.ctx.performance(
    left,
    `\`${target.name}\` already holds an allocation and this one drops it: nothing can reach the old value from ` +
      "here and nothing frees it, and assigning a local is also what stops this function from releasing its arena " +
      "memory at all, so both allocations live until the program exits. Give each value its own `const`, or " +
      "bracket the body in a block that opens with `using a = arena()`"
  )
}

// ---- Arithmetic that provably goes wrong (the overflow rules) --------------------
//
// The stage1 half of the same three rules in stage0's `src/checker/performance.ts`. The
// reasoning for each one is written out there; what matters here is that every
// guard and every word of every message is that file's, because the oracles
// compare the two compilers byte for byte.
//
// Signed overflow is undefined behaviour by default, so warning wherever it is
// *possible* would mean warning on every `+` and every `*` in the program,
// which is the un-actionable class §8 forbids. These fire only where the
// compiler can point at the value or at a shape whose rewrite is mechanical: a
// constant that does not fit, `i32` arithmetic widened after it has already
// wrapped, and a shift by a count at or beyond the operand width. The unsigned
// widths are silent, because they are *defined* to wrap and a warning there
// would argue with the type the program chose on purpose.

/**
 * Bounds on what the fold carries. Every intermediate stays inside them, so
 * the fold itself can never overflow the `i64` it folds in -- which would be
 * undefined behaviour inside the very check that reports it. A product needs
 * both operands under 2^31 to stay inside an `i64`, and a sum needs both under
 * 2^52, which is also the largest power of two either compiler can *write*: a
 * literal past 2^53 cannot be spelled exactly.
 */
const FOLD_LIMIT: i64 = 2147483648
const FOLD_SUM_LIMIT: i64 = 4503599627370496

/**
 * The range the rule reports against. Only `i32` is ever reported: the fold
 * bounds above keep every value it carries well inside `i64`, so an `i64`
 * constant it can evaluate is an `i64` constant that fits.
 */
const I32_MIN: i64 = -2147483648
const I32_MAX: i64 = 2147483647

/**
 * A folded constant, or the absence of one. Stage0 answers `bigint |
 * undefined`; Nish has no `undefined`, so the two halves of that answer travel
 * together.
 */
class PerfConst {
  ok: boolean
  value: i64

  constructor(ok: boolean, value: i64) {
    this.ok = ok
    this.value = value
  }
}

const perfNoConst = (): PerfConst => new PerfConst(false, 0)

const perfMagnitude = (value: i64): i64 => (value < 0 ? -value : value)

/**
 * The exact value of a constant integer expression, or "not a constant". Only
 * decimal literals joined by `+`, `-`, `*` and unary minus fold: stage0 has
 * `Number` and this compiler does not, so a hexadecimal or exponent literal is
 * left alone rather than folded differently on each side.
 *
 * A `const n = 8` is deliberately not followed even though the checker knows
 * its value, and a module-level `const` needs nothing from here: `src/
 * constants.ts` folds those eagerly and makes an overflow a hard error, so
 * what is left for a warning is the arithmetic inside a function body.
 */
const perfConstantInt = (expr: Node): PerfConst => {
  const e = unwrapPerfParens(expr)
  if (e.kind === NodeKind.Number) {
    if (!isNonNegativeInteger(e.text)) {
      return perfNoConst()
    }
    // A literal at or past 2^63 reads below zero, and is no constant here.
    const value = parseIntegerLiteral(e.text)
    return value < 0 || value > FOLD_LIMIT ? perfNoConst() : new PerfConst(true, value)
  }
  if (e.kind === NodeKind.Unary && e.text === "-" && e.flags === FLAG_PREFIX) {
    const operand = perfConstantInt(e.children[0])
    return operand.ok ? new PerfConst(true, -operand.value) : perfNoConst()
  }
  if (e.kind !== NodeKind.Binary) {
    return perfNoConst()
  }
  const left = perfConstantInt(e.children[0])
  const right = perfConstantInt(e.children[1])
  if (!left.ok || !right.ok) {
    return perfNoConst()
  }
  if (e.text === "*") {
    if (perfMagnitude(left.value) > FOLD_LIMIT || perfMagnitude(right.value) > FOLD_LIMIT) {
      return perfNoConst()
    }
    return new PerfConst(true, left.value * right.value)
  }
  if (perfMagnitude(left.value) > FOLD_SUM_LIMIT || perfMagnitude(right.value) > FOLD_SUM_LIMIT) {
    return perfNoConst()
  }
  if (e.text === "+") {
    return new PerfConst(true, left.value + right.value)
  }
  if (e.text === "-") {
    return new PerfConst(true, left.value - right.value)
  }
  return perfNoConst()
}

/** `expr` is a constant of a signed type whose value does not fit that type. */
const perfOverflowsItsType = (ctx: CheckContext, expr: Node): boolean => {
  const e = unwrapPerfParens(expr)
  if (ctx.program.nodeTypes[e.id] !== T_I32) {
    return false
  }
  const folded = perfConstantInt(e)
  return folded.ok && (folded.value < I32_MIN || folded.value > I32_MAX)
}

/**
 * A constant `+`, `-` or `*` whose value does not fit the signed type it is
 * computed in. Reported on the *innermost* expression that overflows, because
 * that is the operation that actually goes wrong: in `(a * b) + 1` where the
 * product already overflows, the `+` is a consequence and saying so twice
 * would not tell the reader anything new.
 */
const checkConstantOverflow = (walk: PerfWalk, expr: Node): void => {
  if (expr.text !== "+" && expr.text !== "-" && expr.text !== "*") {
    return
  }
  const ctx = walk.ctx
  if (ctx.program.nodeTypes[expr.id] !== T_I32) {
    return
  }
  const folded = perfConstantInt(expr)
  if (!folded.ok || (folded.value >= I32_MIN && folded.value <= I32_MAX)) {
    return
  }
  if (perfOverflowsItsType(ctx, expr.children[0]) || perfOverflowsItsType(ctx, expr.children[1])) {
    return
  }
  ctx.performance(
    expr,
    `this computes with overflow: the result ${folded.value} does not fit in i32 (the range is ${I32_MIN} to ` +
      `${I32_MAX}), and signed overflow panics when it runs rather than wrapping: widen the operands with ` +
      `\`toI64\` first, or call \`wrappingAdd\`, \`wrappingSub\` or \`wrappingMul\` from \`nish:unsafe\` for two's-complement arithmetic`
  )
}

/**
 * `toI64(a * b)` and `toF64(a * b)` on `i32` operands: the multiplication is
 * done in `i32`, where a product past its range panics before the conversion
 * widens it, so the wider type never sees
 * the value the reader expects. The
 * rewrite is mechanical, which is what earns this one its place under the §8
 * bar.
 *
 * Multiplication only, though `+` and `-` can overflow too: this compiler's
 * own `toI64(intBits(type) - 1)` is the shape with nothing wrong with it, and
 * a warning that fires there is the un-actionable kind §8 forbids.
 *
 * A user function of the same name shadows the builtin, so a program that
 * declares one is left alone: the call is not a conversion at all there.
 */
const checkWideningConversion = (walk: PerfWalk, call: Node): void => {
  const callee = unwrapPerfParens(call.children[0])
  if (callee.kind !== NodeKind.Ident || (callee.text !== "toI64" && callee.text !== "toF64")) {
    return
  }
  const args = call.children[1]
  if (args.children.length !== 1) {
    return
  }
  const ctx = walk.ctx
  if (ctx.sigs.has(callee.text)) {
    return
  }
  const arg = unwrapPerfParens(args.children[0])
  if (arg.kind !== NodeKind.Binary || arg.text !== "*") {
    return
  }
  if (ctx.program.nodeTypes[arg.id] !== T_I32) {
    return
  }
  ctx.performance(
    arg,
    `this \`${arg.text}\` is computed in i32 and can overflow it before \`${callee.text}\` widens the result, ` +
      "so the conversion never sees the product the line was written for: convert the operands first, as " +
      `\`${callee.text}(a) ${arg.text} ${callee.text}(b)\``
  )
}

/**
 * A shift by a literal count at or beyond the operand's width. The count is
 * masked to the width rather than left undefined, which matches JavaScript but
 * means `x << 32` on an `i32` shifts by nothing at all -- never what the line
 * was written to do.
 */
const checkShiftCount = (walk: PerfWalk, expr: Node): void => {
  if (expr.text !== "<<" && expr.text !== ">>" && expr.text !== ">>>") {
    return
  }
  const ctx = walk.ctx
  const bits = intBits(ctx.program.nodeTypes[expr.id])
  if (bits === 0) {
    return
  }
  const width = toI64(bits)
  const wide = wideU64Count(expr.children[1])
  const count = wide.ok ? wide : perfConstantInt(expr.children[1])
  if (!count.ok || (!wide.ok && (count.value < 0 || count.value < width))) {
    return
  }
  // The count is masked to its low bits; the width is a power of two.
  const spelled = wide.ok ? `${toU64(count.value)}` : `${count.value}`
  ctx.performance(
    expr.children[1],
    `the shift count ${spelled} is at or beyond the ${bits} bits of the operand, so it is masked to ` +
      `${count.value & (width - 1)} and this shifts by that instead: mask the count yourself if that is intended, or ` +
      `shift a wider value — \`${expr.text}\` never shifts a value out of existence here`
  )
}

/**
 * A literal shift count at or above 2^63, which only a `u64` count can hold:
 * its bits read below zero as an `i64`, so `perfConstantInt` refuses it, yet
 * it is past every operand's width. Its value is those bits.
 */
const wideU64Count = (count: Node): PerfConst => {
  const e = unwrapPerfParens(count)
  if (e.kind !== NodeKind.Number || !isNonNegativeInteger(e.text)) {
    return perfNoConst()
  }
  const value = parseIntegerLiteral(e.text)
  return value < 0 ? new PerfConst(true, value) : perfNoConst()
}

/** The first place a module names `Map` and `Set`, in a type or after `new` (WP32). */
class CollectionNames {
  map: Node | null
  set: Node | null

  constructor() {
    this.map = null
    this.set = null
  }

  note(name: string, at: Node): void {
    if (name === "Map" && this.map === null) {
      this.map = at
    } else if (name === "Set" && this.set === null) {
      this.set = at
    }
  }
}

/** Whether a `.sort(...)` call is under `node` (`importSort`). */
const hasSortCall = (node: Node): boolean => {
  if (
    node.kind === NodeKind.Call &&
    node.children[0].kind === NodeKind.Member &&
    node.children[0].text === "sort"
  ) {
    return true
  }
  for (const child of node.children) {
    if (hasSortCall(child)) {
      return true
    }
  }
  return false
}

/** Whether `text` holds the name of any `nish/array` method, the cheap test before `scanMethodCalls`. */
const mentionsArrayMethod = (text: string): boolean =>
  text.indexOf("map") >= 0 ||
  text.indexOf("filter") >= 0 ||
  text.indexOf("some") >= 0 ||
  text.indexOf("every") >= 0 ||
  text.indexOf("find") >= 0 ||
  text.indexOf("forEach") >= 0 ||
  text.indexOf("reduce") >= 0 ||
  text.indexOf("slice") >= 0

/** Whether `nish/array` has a template for a method of this name. */
const isArrayTemplateMethod = (name: string): boolean => arrayMethodTemplateCount(name) > 0

/** The names of the method calls under `node` that `wanted` accepts (`importArrayMethods`, `importCaseMethods`). */
const scanMethodCalls = (node: Node, wanted: (name: string) => boolean, names: StringSet): void => {
  if (node.kind === NodeKind.Call && node.children[0].kind === NodeKind.Member) {
    const name = node.children[0].text
    if (wanted(name)) {
      names.add(name)
    }
  }
  for (const child of node.children) {
    scanMethodCalls(child, wanted, names)
  }
}

/**
 * The `Math` calls under `node` that `std/math.ts` answers, in source order
 * (`importMath`): `atan2`, `tan` and `hypot`. On a page module or under
 * `--deterministic`, where `rems` is not `null`, `sin`, `cos`, `exp`, `log`
 * and `pow` too, and every `%` and `%=` goes to `rems`. Under
 * `--deterministic`, where `bits` is not `null`, every `f64ToBits` and
 * `f32ToBits` call goes to `bits`, and every `Number` and `parseFloat` call
 * to `parses`.
 */
const scanMathCalls = (
  node: Node,
  calls: Node[],
  rems: Node[] | null,
  bits: Node[] | null,
  parses: Node[] | null
): void => {
  if (rems !== null && node.kind === NodeKind.Binary && (node.text === "%" || node.text === "%=")) {
    rems.push(node)
  }
  if (
    bits !== null &&
    node.kind === NodeKind.Call &&
    node.children[0].kind === NodeKind.Ident &&
    (node.children[0].text === "f64ToBits" || node.children[0].text === "f32ToBits")
  ) {
    bits.push(node)
  }
  if (
    parses !== null &&
    node.kind === NodeKind.Call &&
    node.children[0].kind === NodeKind.Ident &&
    (node.children[0].text === "Number" || node.children[0].text === "parseFloat")
  ) {
    parses.push(node)
  }
  if (node.kind === NodeKind.Call && node.children[0].kind === NodeKind.Member) {
    const callee = node.children[0]
    const name = callee.text
    if (
      callee.children[0].kind === NodeKind.Ident &&
      callee.children[0].text === "Math" &&
      (name === "atan2" ||
        name === "tan" ||
        name === "hypot" ||
        (rems !== null &&
          (name === "sin" || name === "cos" || name === "exp" || name === "log" || name === "pow")))
    ) {
      calls.push(node)
    }
  }
  for (const child of node.children) {
    scanMathCalls(child, calls, rems, bits, parses)
  }
}

/**
 * Bare `Failure` is `Failure<FailureCode>` (WP67 P8): each `Failure` written
 * with no type arguments gets `FailureCode` as its one, in place, so every
 * position a type is resolved in reads the default with no case of its own.
 */
const defaultFailureCode = (program: CheckedProgram, node: Node): void => {
  const code = program.failureCodeLocal
  if (
    node.kind === NodeKind.TypeRef &&
    node.text === "Failure" &&
    node.children.length > 0 &&
    node.children[0].children.length === 0
  ) {
    const empty: Node[] = []
    const args = program.newNode(NodeKind.List, node.end, node.end, "", empty)
    node.children[0].children.push(program.newNode(NodeKind.TypeRef, node.start, node.end, code, [args]))
    return
  }
  for (const child of node.children) {
    defaultFailureCode(program, child)
  }
}

/** Whether `name` is one of the types `importFailure` binds from `nish/failure`. */
const isFailureTypeName = (name: string): boolean =>
  name === "Error" ||
  name === "Failure" ||
  name === "FailureCode" ||
  name === "FailureField" ||
  name === "PublicFailure"

/**
 * Whether `node` names a WP67 type or `FailureCode`'s value, writes
 * `new Error` or a `Failure.*` call, or calls a method named `wrap` or
 * `wrapPublic` with two arguments, `context` with one or two, `withContext`
 * with two, `withTime`, `toLogJson`, `toPublic` or `toPublicJson` with none
 * or `hasCode` with one, the counts those methods take, or calls `findCause`,
 * `errorChain` or `errorText` with one argument. An enum member's own name is not a use: an `Error`
 * member, as `NodeKind.Error` is, names no type. Neither is a call of a
 * user's one-argument `wrap`, so a program that names no WP67 type and calls
 * `e.wrap(code)` gets an unknown-method error rather than NL2837.
 */
const usesFailure = (node: Node): boolean => {
  if (node.kind === NodeKind.EnumMember) {
    return usesFailure(node.children[1])
  }
  if ((node.kind === NodeKind.TypeRef || node.kind === NodeKind.Ident) && isFailureTypeName(node.text)) {
    return true
  }
  if (node.kind === NodeKind.Call && node.children[0].kind === NodeKind.Member) {
    const name = node.children[0].text
    const count = node.children[1].children.length
    if ((name === "wrap" || name === "wrapPublic") && count === 2) {
      return true
    }
    if (name === "context" && (count === 1 || count === 2)) {
      return true
    }
    if ((name === "withContext" && count === 2) || (name === "withTime" && count === 0)) {
      return true
    }
    if (name === "hasCode" && count === 1) {
      return true
    }
    if ((name === "toLogJson" || name === "toPublic" || name === "toPublicJson") && count === 0) {
      return true
    }
  }
  if (
    node.kind === NodeKind.Call &&
    node.children[0].kind === NodeKind.Ident &&
    (node.children[0].text === "findCause" ||
      node.children[0].text === "errorChain" ||
      node.children[0].text === "errorText") &&
    node.children[1].children.length === 1
  ) {
    return true
  }
  for (const child of node.children) {
    if (usesFailure(child)) {
      return true
    }
  }
  return false
}

/**
 * Walk `node` for the names of the global collections, and record every
 * `const m: Map<K, V> = new Map()` whose `new` takes its type arguments from
 * the annotation (docs/wp32-map.md §7). One walk, because both are syntax: the
 * import has to exist before pass 1 resolves the first annotation.
 *
 * A type parameter called `Map` or `Set` shadows the global inside the
 * declaration that binds it, as it does under `tsc`, so the walk carries which
 * of the two names an enclosing function, class, interface or method has
 * bound, and a name it has bound is not a use of the global.
 */
const scanCollectionNames = (
  node: Node,
  names: CollectionNames,
  program: CheckedProgram,
  hideMap: boolean,
  hideSet: boolean
): void => {
  const bound = boundTypeParameters(node)
  let mapHidden = hideMap
  let setHidden = hideSet
  if (bound !== null) {
    for (const param of bound.children) {
      if (param.kind === NodeKind.Ident && param.text === "Map") {
        mapHidden = true
      } else if (param.kind === NodeKind.Ident && param.text === "Set") {
        setHidden = true
      }
    }
  }
  let name = ""
  let at: Node | null = null
  if (node.kind === NodeKind.TypeRef) {
    name = node.text
    at = node
  } else if (node.kind === NodeKind.New && node.children[0].kind === NodeKind.Ident) {
    name = node.children[0].text
    at = node.children[0]
  }
  const hidden = (name === "Map" && mapHidden) || (name === "Set" && setHidden)
  if (at !== null && !hidden) {
    names.note(name, at)
  }
  if (node.kind === NodeKind.VarDecl) {
    noteAnnotatedNew(node, program, mapHidden, setHidden)
  }
  for (const child of node.children) {
    scanCollectionNames(child, names, program, mapHidden, setHidden)
  }
}

/**
 * The type-parameter list a declaration binds for its own extent — a function
 * in either spelling, a method, a class or an interface — or `null`.
 */
export const boundTypeParameters = (node: Node): Node | null => {
  let at = -1
  if (node.kind === NodeKind.FunctionDecl || node.kind === NodeKind.Method || node.kind === NodeKind.Class) {
    at = 4
  } else if (node.kind === NodeKind.Interface) {
    at = 2
  }
  if (at < 0 || node.children.length <= at || node.children[at].kind !== NodeKind.List) {
    return null
  }
  return node.children[at]
}

/** `const m: Map<K, V> = new Map()`: the `new` names the annotation's class and writes no type arguments. */
const noteAnnotatedNew = (decl: Node, program: CheckedProgram, hideMap: boolean, hideSet: boolean): void => {
  const annotation = decl.children[1]
  const init = decl.children[2]
  if (
    annotation.kind !== NodeKind.TypeRef ||
    init.kind !== NodeKind.New ||
    init.children[0].kind !== NodeKind.Ident
  ) {
    return
  }
  const name = init.children[0].text
  const global = (name === "Map" && !hideMap) || (name === "Set" && !hideSet)
  if (!global || annotation.text !== name || init.children[1].children.length > 0) {
    return
  }
  program.newTypeArgumentIds.set(`${init.id}`, program.newTypeArguments.length)
  program.newTypeArguments.push(annotation.children[0])
}

/**
 * WP33 R1: what the parser read where a declaration was expected, refused
 * whatever it holds — an export that is not a modifier on a declaration
 * (NL2128, NL2129), an `export` on an import (NL2226), and otherwise a
 * statement, `import x = require(...)` or `export as namespace`, which a
 * module has no top-level code for (NL2230). The kind is named the way
 * stage0 named it, by TypeScript's `SyntaxKind`.
 */
export const refuseTopLevelForm = (ctx: CheckContext, stmt: Node): void => {
  if (stmt.kind === NodeKind.ExportDeclaration) {
    ctx.errorFix(
      stmt,
      "`export { ... }` / `export * from` are not supported; put `export` on the function declaration itself",
      exportListFix(ctx, stmt)
    )
  } else if (stmt.kind === NodeKind.ExportAssignment) {
    ctx.errorFix(
      stmt,
      "`export default` / `export =` are not supported; use a named `export function`",
      exportDefaultFix(ctx, stmt)
    )
  } else if (isExported(stmt)) {
    ctx.error(
      stmt,
      `Only functions can be exported for now, plus classes and interfaces (found \`export\` on ${syntaxKindName(stmt.kind)})`
    )
  } else {
    ctx.error(
      stmt,
      `Only top-level function declarations are supported in Phase 1 (found ${syntaxKindName(stmt.kind)})`
    )
  }
}

/**
 * The fix for `export default f` (NL2129): delete the statement and write
 * `export ` before the declaration of `f`. The module then exports `f` by its
 * own name, which is the only way an importer here can name it anyway, since
 * a default import is refused too. Empty, so no fix, for `export =`, for a
 * value that is not a bare name, and for a name `exportableDeclaration` does
 * not find.
 */
const exportDefaultFix = (ctx: CheckContext, stmt: Node): Edit[] => {
  const edits: Edit[] = []
  const value = stmt.children[0]
  if (stmt.text !== "default" || value.kind !== NodeKind.Ident) {
    return edits
  }
  const decl = exportableDeclaration(ctx, value.text)
  if (decl === null) {
    return edits
  }
  edits.push(statementDeletion(ctx, stmt))
  edits.push(ctx.edit(decl.start, decl.start, "export "))
  return edits
}

/**
 * The fix for `export { f, g }` (NL2128): delete the list and write `export `
 * before each declaration it names. All or nothing, so empty when any entry is
 * not a plain local name this module declares once and does not yet export —
 * a re-export (`from`), an `export *`, a type-only list or entry, and a
 * renamed one (`f as g`), which no `export` on a declaration can spell. A name
 * listed twice is not caught here: its two insertions land on one offset, and
 * `nish --fix` refuses a fix whose own edits overlap (`src/diagnostics/fix.ts`).
 */
const exportListFix = (ctx: CheckContext, stmt: Node): Edit[] => {
  const none: Edit[] = []
  const list = stmt.children[0]
  if (
    stmt.text.length > 0 ||
    (stmt.flags & (FLAG_TYPE_ONLY | FLAG_COMPUTED)) !== 0 ||
    list.kind !== NodeKind.List ||
    list.children.length === 0
  ) {
    return none
  }
  const edits: Edit[] = []
  for (const spec of list.children) {
    const local = spec.children[0]
    if (local.kind !== NodeKind.Ident || spec.text !== local.text || (spec.flags & FLAG_TYPE_ONLY) !== 0) {
      return none
    }
    const decl = exportableDeclaration(ctx, local.text)
    if (decl === null) {
      return none
    }
    edits.push(ctx.edit(decl.start, decl.start, "export "))
  }
  edits.push(statementDeletion(ctx, stmt))
  return edits
}

/**
 * The one top-level declaration of `name` in this module that `export ` can be
 * written in front of, or null. Null when there is none (an import, or a name
 * declared nowhere), when there is more than one, and when it is already
 * exported, `export default` included. A constant must be a `const`
 * declaring nothing else, because `export` on `const f = 1, g = 2` would
 * export `g` too.
 */
const exportableDeclaration = (ctx: CheckContext, name: string): Node | null => {
  let found: Node | null = null
  let count = 0
  for (const stmt of ctx.program.file.children) {
    if (declaredName(stmt) === name) {
      found = stmt
      count = count + 1
    }
  }
  if (found === null || count !== 1 || isExported(found)) {
    return null
  }
  return found
}

/**
 * The name a top-level declaration binds, or "" for one `exportableDeclaration`
 * does not move `export` onto. A `const` bound to an arrow is a NodeKind.FunctionDecl,
 * and one that goes on to bind a second name has it as a sixth child (NL2274).
 */
const declaredName = (stmt: Node): string => {
  if (stmt.kind === NodeKind.FunctionDecl && stmt.children.length > 5) {
    return ""
  }
  if (
    stmt.kind === NodeKind.FunctionDecl ||
    stmt.kind === NodeKind.Class ||
    stmt.kind === NodeKind.Interface ||
    stmt.kind === NodeKind.TypeAlias ||
    stmt.kind === NodeKind.Enum
  ) {
    return stmt.children[0].kind === NodeKind.Ident ? stmt.children[0].text : ""
  }
  if (stmt.kind !== NodeKind.ModuleConst || (stmt.flags & FLAG_CONST) === 0) {
    return ""
  }
  const decls = stmt.children[0].children
  if (decls.length !== 1 || decls[0].children[0].kind !== NodeKind.Ident) {
    return ""
  }
  return decls[0].children[0].text
}

/**
 * The edit that deletes a top-level statement, with the `;` after it. When the
 * statement is alone on its line, the whole line goes, so the file is left
 * without a blank line where it stood.
 */
const statementDeletion = (ctx: CheckContext, stmt: Node): Edit => {
  const text = ctx.source.text
  const after = skipBlanks(text, stmt.end)
  const end = after < text.length && text.charCodeAt(after) === 59 ? skipBlanks(text, after + 1) : stmt.end
  let start = stmt.start
  while (start > 0 && start <= text.length && isBlank(text.charCodeAt(start - 1))) {
    start = start - 1
  }
  const lineStart = start === 0 || (start <= text.length && text.charCodeAt(start - 1) === 10)
  const lineEnd = skipBlanks(text, end)
  if (lineStart && lineEnd >= text.length) {
    return ctx.edit(start, text.length, "")
  }
  if (lineStart && text.charCodeAt(lineEnd) === 10) {
    return ctx.edit(start, lineEnd + 1, "")
  }
  return ctx.edit(stmt.start, end, "")
}

/** The offset of the first byte at or after `at` that is not a space, a tab or a carriage return. */
export const skipBlanks = (text: string, at: i32): i32 => {
  let end = at
  while (end >= 0 && end < text.length && isBlank(text.charCodeAt(end))) {
    end = end + 1
  }
  return end
}

/** A space, a tab or a carriage return: what may stand beside a deleted statement on its line. */
const isBlank = (byte: i32): boolean => byte === 32 || byte === 9 || byte === 13

/**
 * The `SyntaxKind` TypeScript gives a statement found at the top level, which
 * is the word NL2230's message has always ended with. Every statement the
 * parser reads there has one (`Parser.startsTopLevelStatement`), and so does
 * every import form NL2226 and NL2230 name, every declaration NL2260
 * finds where a statement stands, and the empty statement `;` NL2260 refuses
 * in a body.
 */
export const syntaxKindName = (kind: NodeKind): string => {
  switch (kind) {
    case NodeKind.ExprStmt:
      return "ExpressionStatement"
    case NodeKind.If:
      return "IfStatement"
    case NodeKind.While:
      return "WhileStatement"
    case NodeKind.Do:
      return "DoStatement"
    case NodeKind.For:
      return "ForStatement"
    case NodeKind.ForOf:
      return "ForOfStatement"
    case NodeKind.Switch:
      return "SwitchStatement"
    case NodeKind.Return:
      return "ReturnStatement"
    case NodeKind.Throw:
      return "ThrowStatement"
    case NodeKind.Break:
      return "BreakStatement"
    case NodeKind.Continue:
      return "ContinueStatement"
    case NodeKind.Try:
      return "TryStatement"
    case NodeKind.With:
      return "WithStatement"
    case NodeKind.Labeled:
      return "LabeledStatement"
    case NodeKind.FunctionDecl:
      return "FunctionDeclaration"
    case NodeKind.Import:
      return "ImportDeclaration"
    case NodeKind.ImportEquals:
      return "ImportEqualsDeclaration"
    case NodeKind.NamespaceExport:
      return "NamespaceExportDeclaration"
    case NodeKind.Empty:
      return "EmptyStatement"
    default:
      return "Statement"
  }
}
