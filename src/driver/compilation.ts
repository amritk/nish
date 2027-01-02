// Whole-program compilation for stage1 (stage0's `src/compilation.ts`,
// docs/wp14-selfhost.md milestone S5).
//
// A `Compilation` owns every module of one program:
//
//   1. **Load.** Parse the entry file and, transitively, everything it
//      imports. Each file is parsed exactly once, keyed by its resolved path,
//      so an import cycle simply terminates. Every module declares its names
//      as it is parsed (pass 1a); once the whole graph is read, each binds the
//      enums and aliases it imports and then collects its signatures (pass 1).
//      That is what makes cycles legal: no body is checked until every
//      module's exports are known, and no signature until every module's enums
//      and aliases are.
//   2. **Check.** Bind each import to the exporter's signature (pass 1b),
//      close the reachable-struct set once every module is bound, reject the
//      symbol clashes that would fail at link time, then check bodies (pass 2).
//   3. **Emit.** Run the attribute analysis over *all* modules, so the purity,
//      escape and pointer facts are program-wide, then emit one module of IR
//      per source module. An imported function appears as a `declare` carrying
//      exactly the attributes its exporter's `define` does.
//
// **Module identity is the real path; the name is the first spelling.**
// `byPath` keys a module on `identityOf` its path: the file the operating
// system opens under that spelling, with every symbolic link resolved, as
// Node's resolver and `tsc` (`preserveSymlinks: false`) both answer it. So
// `./types.ts`, `types.ts`, `/abs/types.ts` and `link/types.ts` are one file
// and load once, while `far/../types.ts` is whatever file `far/..` really
// leads to. A module's *name* — its IR header, its output stem, the file its
// diagnostics cite — is the path it was first loaded under, and an import's
// name is its specifier resolved against the *name the importer was given*,
// so no emitted byte moves with the directory the compiler was run from.
// That is what D4 still means here: the driver asks the platform one question
// it needs to tell two spellings apart, and its output depends only on the
// command line. For an entry named relatively, which is how every caller
// names it, the names are the cwd-relative ones stage0 printed, which is what
// lets the IR headers match.
//
// **The name is a second string, and it is the one in the IR.** For a module
// reached by a path the name is that path as it was first spelled. A module
// reached by a *package* specifier is found through the compiler's own
// package root — `<dir of argv[0]>/..` — so its path depends on how the
// compiler was invoked rather than on anything about the program (WP19 §A7's
// third bullet). Its identity is still built from that path, because a file
// still has to be opened; its name is its path inside the package, which is
// what stage0 has always written.
//
// The one thing this driver does not do is decide where the output goes: it
// answers with the IR text per module and the stem each module's file should
// use, and `src/compile.ts` writes them. There is no `mkdir` here (D4).

import { recordOverloads } from "../features/compat/overloads"
import { REGION_STD_SPECIFIER } from "../features/region/region"
import { explainLayout, LayoutModule, LayoutReport } from "../analysis/compact-rule"
import { computeLayout } from "../checker/structs"
import { handleDisposes, handleFindings } from "../features/handles/handles"
import { handleTies } from "../features/handles/ties"
import { realPath } from "./files"
import { RefModule, resolveReferences } from "../features/fnrefs/places"
import {
  closureCompareMessage,
  escapeJoinMessage,
  keepText,
  refuseHostReferences,
  WIDE_SET,
  wideSetMessage,
} from "../features/fnrefs/fnrefs"
import { dynEscapeJoin, dynWideSet } from "../features/dyn/messages"
import {
  analyzeFunctions,
  AnalysisUnit,
  FactsTable,
  FunctionFacts,
  PointerParamFacts,
} from "../analysis/attributes"
import {
  arenaBlockFindings,
  arenaLoopFindings,
  explainMemory,
  keptMemoryFindings,
  loopReachedFunctions,
  mayKeepMemory,
  MemoryReport,
} from "../analysis/escape"
import { portabilityFindings } from "../portability/portability"
import { liftScript } from "../checker/script"
import { liftDefaults } from "../features/compat/defaults"
import { boundTypeParameters, Checker } from "../checker/checker"
import { Diagnostic, DiagnosticSink, Edit, SourceFile } from "../diagnostics/diagnostics"
import { codeFor } from "../diagnostics/codes"
import { isCLibrarySymbol, isCReservedSymbol } from "../capabilities/c-symbols"
import { AsyncRegistry, finalizeAsync } from "../features/async/emit"
import { emitProgram } from "../codegen/emit"
import {
  implementsDeclaration,
  sharedFunctionNames,
  spellCSymbolsApart,
  templateSymbol,
} from "../checker/generics"
import { StringMap, StringSet } from "../support/map"
import {
  isBuiltinSpecifier,
  isNishSourceModule,
  nishModuleExports,
  REGION_SPECIFIER,
  SECRET_SPECIFIER,
  STRING_SPECIFIER,
  unsafeMemoryHazard,
  unsafeModule,
} from "../checker/nish-modules"
import { Node, NodeKind } from "../syntax/nodes"
import { builtinNameOf, dottedName, isTemporalStaticCall, receiverIsValue } from "../codegen/util"
import { isAndroidTriple, resolveTarget, WINDOWS_TRIPLE } from "../codegen/target"
import { Options } from "./options"
import { layoutInlineArrays } from "../analysis/inline-arrays"
import { proveCallSiteRanges } from "../analysis/ranges"
import { forgetProofs } from "../analysis/bounds"
import { noteWindowContracts } from "../contracts/window"
import { noteCallerContracts } from "../contracts/caller"
import { noteFaultContracts } from "../contracts/fault"
import { PanicSite, panicsJson, reportDeniedPanics, resolvePanicSites } from "../analysis/panics"
import { CalleeDrops, arenaJson, unboundedPassFindings } from "../analysis/arena-report"
import {
  allCapabilities,
  argumentCapabilities,
  CAPABILITY_COUNT,
  capabilityIndex,
  capabilityName,
  capabilityNames,
  deterministicReason,
  deterministicRefusals,
  freestandingWasmRefusal,
  hostlessOnFreestandingWasm,
  everyCapabilityName,
  optInCapabilities,
  targetRefusal,
  targetRefusesBuiltins,
  targetRefusedModule,
} from "../capabilities/capabilities"
import {
  DependencyReach,
  dependencyMasks,
  dependencyPackages,
  dependencyWitness,
  findProgram,
  FunctionIndex,
  functionIndex,
  gatedCapabilities,
  LiteralReach,
  literalReaches,
  numericHost,
  programInterpreter,
  rootReach,
  witnessChain,
  WitnessHop,
} from "../capabilities/report"
import {
  CapabilityLock,
  capabilityLockName,
  capabilityLockText,
  readCapabilityLock,
} from "../capabilities/lock"
import {
  PACKAGE_ROOT_SEGMENT,
  packageDirOf,
  packageNameOf,
  packageSymbolPrefix,
  parseBareSpecifier,
  ROOT_PACKAGE,
} from "./packages"
import { ParentTable } from "../syntax/parents"
import { Parser } from "../syntax/parser"
import {
  CheckedProgram,
  EnumInfo,
  FunctionSig,
  ImportBinding,
  ParallelCall,
  SpreadCopy,
  STRUCT_CLASS,
  StructInfo,
  StructRegistry,
  StructTemplateInfo,
  TemplateInfo,
} from "../checker/program"
import {
  basename,
  basenameWithout,
  dirname,
  joinPath,
  normalizePath,
  relativePath,
  resolveModule,
  resolvePath,
} from "../support/paths"
import {
  BUILTIN_SCHEME,
  C_SCHEME,
  CLI,
  LANGUAGE,
  PACKAGE_CONDITION,
  packageConditionFor,
  WASM_PACKAGE_CONDITION,
  STD_PREFIX,
  VERSION,
} from "./branding"
import { CImportSite, CImportUse, cModuleDir, CModulePlace, writeCModule } from "./c-modules"
import { sha256Hex } from "./run-cache"
import {
  CImportEntry,
  C_IMPORT_FAILED,
  C_IMPORT_SHAPE,
  C_IMPORT_UNNAMED,
  grantPlace,
  EngineFloor,
  MANIFEST_FOUND,
  MANIFEST_NOT_NISH,
  MANIFEST_OTHER_MODE,
  manifestEngineCheck,
  manifestEngineRange,
  manifestMalformedAt,
  manifestCapabilities,
  manifestCImports,
  manifestHost,
  manifestLink,
  manifestNish,
  manifestNoPanic,
  manifestVersion,
  ManifestList,
  NishManifest,
  nishExportEntry,
  ManifestCompat,
  manifestCompat,
} from "./manifest"
import { compatFeatureNames, compatHasFeature, compatKnownText } from "../features/compat/compat"
import { liftDateNow } from "../features/compat/date"
import {
  ARRAY_SPECIFIER,
  COLLECTIONS_SPECIFIER,
  isArrayMethodLocal,
  isArrayModule,
  isCaseModule,
  isCollectionForEachLocal,
  isCollectionsModule,
  isStdModule,
  isStdModuleName,
  STD_DIR,
  SECRET_STD_SPECIFIER,
  darwinTwinOf,
  stdModuleName,
  stdModuleNames,
  stdModulePath,
  stringMethodOfLocal,
  wasmTwinOf,
  windowsTwinOf,
} from "../checker/std-modules"
import { STRING_STD_SPECIFIER } from "../features/builder/builder"
import { BUILDER_WASM_MESSAGE, builderFindings, threadMakerMessage } from "../features/builder/check"
import { BUILDER_TEXT } from "../features/builder/module"
import { recheckStores, STORE_IMPORT_PREFIX, StoreRecogniser, storeModuleText } from "../interop/store-class"
import { isLoaderMember } from "../interop/store-loader"
import { refuseCGlobals } from "../features/module-storage/c-global-rules"
import { twinMismatch } from "../features/module-storage/twins"
import {
  HOST_IMPORT_MODULE,
  PAGE_GFX_IMPORT_MODULE,
  PAGE_GFX_SPECIFIER,
  PAGE_GFX_TEXT,
  PAGE_MODULE_REFUSAL,
} from "../features/module-storage/page"
import {
  TZDATA_EMBEDDED_MODULE,
  TZDATA_EMBEDDED_SPECIFIER,
  TZDATA_HOST_MODULE,
  TZDATA_SPECIFIER,
  TZDATA_ZONES_MODULE,
  tzdataTablesText,
} from "../features/temporal/tzdata"
import {
  allocationWarning,
  arenaMessage,
  intrinsicName,
  escapeMessage,
  captureReachesDstMessage,
  parallelBodyOf,
  reachesDstMessage,
  reduceMessage,
  resultMessage,
  taskResultMessage,
  scopeFindings,
  sharedWriteMessage,
  bodyLockMessageFor,
  channelSummaries,
  taskMutexMessageFor,
  taskArgumentHoldsClosure,
  taskArgumentMessage,
  isVoidSpawn,
  voidTaskResultMessage,
  destinationEdits,
  threadsModuleName,
  isThreadsModule,
  scopeSymbol,
} from "../features/parallel/parallel"
import { rejectAwaitCycles, waitForSpawned, writesAddonShim } from "../features/async/check"
import {
  ChildSites,
  crossingMessage,
  holdsRegion,
  regionCallFindings,
  taskFindings,
} from "../features/region/rules"
import { isChildMaker, regionRoleOf } from "../features/region/check"
import { RuntimeTable } from "../codegen/runtime"
import { exposeMessages, FreshResults, secretNeedMessage } from "../features/secret/secret"
import { compareStrings, jsonQuote, splitByte, StringBuilder } from "../support/strings"
import { TypeTable } from "../checker/types"
import { columnOf, lineOf } from "../syntax/lexer"
import { validate } from "../checker/validator"
import {
  HostRefusal,
  HostText,
  dropRefused,
  hostModuleText,
  hostSignatureProblems,
  markHostFunctions,
} from "../features/module-storage/host"
import {
  buildModeOf,
  buildsPageModule,
  buildsWasmModule,
  hostDescribesExports,
  hostVisible,
  isFreestandingWasmBuild,
  isWasmBuild,
} from "../checker/visibility"
import { dataModelRefusal } from "../tools/c-import/model"
import { CheckContext, NUMBER_MODE_F64 } from "../checker/context"

const SLASH: i32 = 47

/**
 * Every `number` written as a type under `node`, into `sites` in tree order,
 * which is not source order in a script: its statements become `main`, at the
 * place of the first of them. A declaration with a type parameter named
 * `number`, which `tsc` refuses, is left out: writing `i32` for its uses would
 * leave a generic function's parameter with nothing to infer it from.
 */
const collectBareNumbers = (node: Node, sites: Node[]): void => {
  if (node.kind === NodeKind.TypeRef && node.text === "number") {
    sites.push(node)
    return
  }
  const bound = boundTypeParameters(node)
  if (bound !== null) {
    for (const param of bound.children) {
      if (param.kind === NodeKind.Ident && param.text === "number") {
        return
      }
    }
  }
  for (const child of node.children) {
    collectBareNumbers(child, sites)
  }
}

/**
 * How many directories the `node_modules` walk visits before it gives up
 * (`Compilation.findPackageDir`).
 *
 * Something has to end a relative walk, because it cannot recognise the
 * filesystem root: `/..` is `/`, so each step past the root re-asks what the
 * root already answered and the loop would never stop. 256 levels above the
 * importing directory is two orders of magnitude past any working directory a
 * compiler is run in, and it keeps a failed resolution instant — the spelled
 * paths get longer as the walk climbs, and probing to PATH_MAX's worth of them
 * costs about 1.8 s of kernel time where this costs a few milliseconds. What is
 * left outside it is a package above a directory 256 deep, which needs the
 * `cwd` builtin WP19 §A3 keeps out rather than a bigger number.
 */
const PACKAGE_WALK_LIMIT: i32 = 256

/**
 * What resolving one specifier answers: the file, the name that file carries,
 * the package it is in when the specifier says, and the diagnostic when it says
 * nothing that resolves (WP21 S2).
 *
 * `name` differs from `path` only for a package specifier, where the path is
 * the compiler's own install and the name is the module's place inside the
 * package (WP19 §A7). `packageName` is `""` when the specifier does not state a
 * package — a relative import stays wherever its path puts it — and
 * `packages.ts` reads it off the path for those. `error` is `""` when the
 * resolution worked; an error value rather than a throw, because the language
 * has no exceptions and the caller has a sink to report into either way.
 */
export interface ResolvedModule {
  path: string
  name: string
  packageName: string
  error: string
}

/**
 * Where one package of the program is: the directory its manifest was read
 * from, as the resolver spelled it, the real directory that is its identity,
 * and the manifest's version, which is what a reader tells two copies apart by.
 */
export class PackageCopy {
  name: string
  dir: string
  realDir: string
  version: string

  constructor(name: string, dir: string, realDir: string, version: string) {
    this.name = name
    this.dir = dir
    this.realDir = realDir
    this.version = version
  }
}

/** The library's own table of C imports, in `std/`. */
const C_IMPORTS_FILE: string = "c-imports.json"

/** Why a `c:` import is refused when the manifest that names it was, which is reported where it is written. */
const refusedManifest = (path: string): string => `${path} is refused${C_IMPORT_FAILED}`

/** The package a module is in: its name, and its real directory, which is `""` for the root package. */
class PackageOwner {
  name: string
  dir: string

  constructor(name: string, dir: string) {
    this.name = name
    this.dir = dir
  }
}

/** One root `loadAll` has discovered: the modules it brought in, and what reading them reported. */
class RootLoad {
  /** The modules it brought in are `[first, end)` of `Compilation.modules`. */
  first: i32
  end: i32
  /** What `discover` answered. */
  discovered: boolean
  items: Diagnostic[]
  /** The path of the root, when it could not be opened. */
  unreadableRoot: string

  constructor(first: i32) {
    this.first = first
    this.end = first
    this.discovered = false
    this.items = []
    this.unreadableRoot = ""
  }
}

/** One source module: its identity, its tree, and the checker that owns it. */
export class ModuleUnit {
  /**
   * The resolved path, as the first import or root to reach the file spelled
   * it: the file that was opened, and what `byPath` is keyed on through
   * `identityOf`. It is the name as well for every module
   * reached by a path — which is all of them but a package's.
   */
  path: string
  /**
   * The name in the IR header, the `DIFile`, the diagnostics and the output
   * path when there is no `-o`: `path` for an ordinary module, and the module's
   * place inside its package for one reached by a package specifier
   * (`std/text.ts`). `source.path` is this string, which is how it reaches
   * every one of those (WP19 §A7).
   */
  name: string
  source: SourceFile
  file: Node
  /**
   * The package this module belongs to (WP21 S1, `src/driver/packages.ts`); `""` for
   * the root package, which is where every module of a single-package program
   * lives. Derived from `name`, which is the same string stage0 derives it
   * from, so the two compilers put a module in the same package (WP19 §A3) —
   * and a package specifier states it outright anyway, which is every module
   * whose name is not its path.
   */
  packageName: string
  /**
   * The real directory of the package this module's file is in
   * (`Compilation.settleOwner`), or `""` for a module of the root package
   * or the standard library. A grant follows this and not `packageName`, which
   * any directory under some `node_modules` can carry.
   */
  packageDir: string
  /**
   * Every absolute path an import or a root reached this module by, and every
   * package name one stated for it, so who owns it does not depend on which of
   * them loaded it.
   */
  spellings: string[]
  stated: string[]
  checker: Checker
  parents: ParentTable
  /** Specifier text -> index into `Compilation.modules`, for this importer. */
  resolved: StringMap
  /**
   * The identity and the name of every module this one asked `discover` for,
   * in import order, whether or not it parsed: the edges `settleLoad` walks.
   */
  importedIdentities: string[]
  importedNames: string[]
  /**
   * A host module's exports no wasm import can carry, dropped from `file`:
   * `check` reports the ones a Nish module imports, and only those.
   */
  hostRefusals: HostRefusal[]
  nodeCount: i32
  /** The entry module; the only one allowed to declare `export const main`. */
  isEntry: boolean
  /** Phase 0 refused it: nothing after that ran on it, and nothing it imports was loaded. */
  refused: boolean
  /** Pass 1a or pass 1 reported something here, so what it imports goes unreported (`settleLoad`). */
  signaturesFailed: boolean
  /**
   * Whether the module is in no package's directory at all, neither the root's
   * nor a dependency's (`Compilation.settleOwner`): it is compiled as the root
   * package's, and a dependency that uses it is charged for what it uses
   * (`OutsideReach`).
   */
  outside: boolean

  constructor(
    path: string,
    name: string,
    source: SourceFile,
    file: Node,
    nodeCount: i32,
    isEntry: boolean,
    checker: Checker,
    packageName: string
  ) {
    this.path = path
    this.name = name
    this.source = source
    this.file = file
    this.nodeCount = nodeCount
    this.isEntry = isEntry
    this.packageName = packageName
    this.packageDir = ""
    this.outside = false
    this.spellings = []
    this.stated = []
    this.checker = checker
    this.parents = new ParentTable(file, nodeCount)
    this.resolved = new StringMap()
    this.refused = false
    this.signaturesFailed = false
    this.importedIdentities = []
    this.importedNames = []
    this.hostRefusals = []
  }
}

/** One module's IR, with the stem its `.ll` file should be named after and the module's name. */
export class EmittedModule {
  stem: string
  ir: string
  /** `ModuleUnit.name`: what `-o <file.ll>` lists when there is more than one. */
  name: string
  /** Whether the compiler wrote the module (`addStoreBridge`), so no message names it. */
  generated: boolean

  constructor(stem: string, ir: string, name: string, generated: boolean) {
    this.stem = stem
    this.ir = ir
    this.name = name
    this.generated = generated
  }
}

/** Whether a build runs on macOS: the target's own triple is asked, and with no `--target` the machine's. */
const isDarwinBuild = (opts: Options): boolean => {
  if (isWasmBuild(opts)) {
    return false
  }
  const resolved = resolveTarget(opts.target.length === 0 ? "host" : opts.target)
  return resolved !== null && resolved.triple.endsWith("-apple-darwin")
}

/** Whether a file is there to read; its text is dropped with the arena that read it. */
const hasFile = (path: string): boolean => {
  using _a = arena()
  return readFileSync(path).isOk()
}

/** The performance warnings whose finding is memory that stays allocated after nothing can reach it (`--deny-retention`). */
const isRetentionCode = (code: string): boolean =>
  code === "NL9002" ||
  code === "NL9003" ||
  code === "NL9011" ||
  code === "NL9016" ||
  code === "NL9018" ||
  code === "NL9019"

/**
 * Whether an import emits nothing and names nothing the program wrote: one of
 * the `nish/array` templates the checker gives a module for each array-method
 * name it calls (`importArrayMethods`), or of the `nish/collections` ones it
 * gives for `forEach` (`importCollectionForEach`), each under a dotted local,
 * that no call instantiated or that bound no template. The `--emit-checked` dump leaves it
 * out, and `std/array.ts` is unused when every `nish/array` import is one. An
 * import the program wrote is never unused, called or not, because the
 * emitted TypeScript still names it.
 *
 * @param specifier The import's module specifier.
 * @param local The import's local name.
 * @param template The template it bound, or `null` for none.
 * @returns `true` when the import is a synthesised, uninstantiated template one.
 */
export const isUnusedArrayImport = (
  specifier: string,
  local: string,
  template: TemplateInfo | null
): boolean =>
  ((specifier === ARRAY_SPECIFIER && isArrayMethodLocal(local)) ||
    (specifier === COLLECTIONS_SPECIFIER && isCollectionForEachLocal(local))) &&
  (template === null || template.count === 0)

/** `indexes` for a list of modules that lost the one at `gone`, which no entry names a file by any more. */
const withoutIndex = (indexes: StringMap, gone: i32): StringMap => {
  const kept = new StringMap()
  let i = 0
  while (i < indexes.size()) {
    const at = indexes.valueAt(i)
    if (at !== gone) {
      kept.set(indexes.keyAt(i), at > gone ? at - 1 : at)
    }
    i = i + 1
  }
  return kept
}

/**
 * WP63 S3: the most restricted rings `"nish".netRings` may ask `--sandbox`
 * for, the most a listener's ring set opens (`NR_RINGS` in
 * runtime/runtime-net.c).
 */
const NET_RINGS_MAX: i32 = 64

export class Compilation {
  opts: Options
  /** Shared by every module, so a type id means one thing across the program. */
  table: TypeTable
  sink: DiagnosticSink
  runtime: RuntimeTable
  /** Load order: entry first, then imports depth-first. */
  modules: ModuleUnit[]
  /** `identityOf` a module's resolved path -> index into `modules`. */
  byPath: StringMap
  /**
   * Package name -> index into `packageCopies`: the one directory each package
   * of the program is compiled from, so a second directory for a name already
   * seen is refused rather than compiled as a second copy (#198).
   */
  packageIndex: StringMap
  packageCopies: PackageCopy[]
  /** The `node_modules/<name>` directories a path reached, imported by name or not (`noteReached`). */
  packagePlaces: PackageOwner[]
  /**
   * The pairs of a module and its twin this build has met: its wasm32 twin
   * (WP89 S6) or its Windows one (WP79 S4). Entry `k` is the file this build
   * picked, the module's native file, its twin, and the target the twin is
   * for, so the import that reaches the picked file can compare each pair's
   * exports once. One picked file can be in two pairs (a native build of a
   * module with both twins).
   */
  twinPicked: string[]
  twinNatives: string[]
  twinOthers: string[]
  twinTargets: string[]
  /** The picked paths whose pairs have been compared already. */
  twinsCompared: StringSet
  /**
   * The working directory as an absolute path, or `""` when it cannot be
   * resolved. It is read for two things: `identityOf`'s fallback, and
   * spelling a linked package's real directory the way the walk that found
   * it was spelled — relative, when the program was named relatively
   * (`resolveBareSpecifier`). No other name reads it, so no output path,
   * header or diagnostic of a program without links moves with the directory
   * the compiler was run from (WP19 §A3).
   *
   * The fallback is for a path `realpathSync` cannot answer, which is a file
   * that is not there — and loading one fails whatever it is keyed on. When
   * this is `""` as well the key is the spelling normalised, which still
   * makes `./types.ts` and `types.ts` meet.
   */
  workingDir: string
  /**
   * The root file `loadAll` could not read, or `""`. A root has no importer to
   * point at, so the failure is not a diagnostic with a span; the driver owns
   * the wording and the stream, which is how it can answer `--json` with the
   * object stage0 answers with (`src/compile.ts`).
   */
  unreadableRoot: string
  /**
   * The identities of the host modules (WP50 §3): `--host` and the root
   * manifest's `"nish".host`, filled once the entry is known, since the
   * manifest is the one above it. An import that reaches one reads it with
   * `hostModuleText` rather than as Nish.
   */
  hostIdentities: StringSet
  /** The identity `nish/gfx/page` resolves to once a library module imports it, and empty before. */
  pageIdentity: string
  /** The identity `nish:string`'s source resolves to once a module imports it, and empty before. */
  builderIdentity: string
  /** The identity and the text of the module `addStoreBridge` writes, or `""` in a build without a store class. */
  bridgeIdentity: string
  bridgeText: string
  /** That module, once it is read. */
  storeBridge: ModuleUnit | null
  /** The store classes the entry exports to a page, or null when it exports none. */
  stores: StoreRecogniser | null
  /** The library's `std/` identity with a trailing `/`, once `isLibraryFile` first asks, and empty before. */
  stdPrefix: string
  /**
   * The whole-program attribute fixpoint, once it has been computed.
   * `analyze()` memoises it here for the reason stage0's `src/compilation.ts` memoises
   * its own: the emitter needs it and so does the `--emit-checked` dump, and
   * the fixpoint is the most expensive thing either of them asks for.
   */
  facts: FactsTable | null
  /** WP48: every module's compact class names, shared (`CheckContext.compactNames`). */
  compactNames: StringSet
  /**
   * `--embed-tzdata=named`: the modules whose import of the embedded time
   * zone database waits until the load has read every other module, since
   * its tables hold only the zones their text names (`tzdataSettle`), and
   * the specifier each waits on.
   */
  tzdataWaiting: ModuleUnit[]
  tzdataWaitingSpecifiers: string[]
  /** How many diagnostics Phase 0 reported, over every module loaded so far. */
  validationErrors: i32
  /**
   * `--emit-ast` is answered from the parsed and validated modules, and stage0
   * reaches its dump before it looks at anything pass 1 recorded — so a pass 1
   * refusal must not stop the load here either. Phase 0 still does: stage0's
   * validator throws, and a program it refuses prints no tree on either side.
   */
  dumpOnly: boolean
  /** Whether the root manifest's `nish.host` was refused (NL2694-NL2696), which ends the load at the entry. */
  hostRefused: boolean
  /** Whether a refusal has already named `--embed-tzdata`, which one build names once (`refuseHostTzdata`). */
  tzdataRefused: boolean
  /**
   * The check got as far as the whole-program facts, so `explainMemoryText`
   * can read them even when a later refusal (`--deny-retention`) fails it.
   */
  factsSettled: boolean
  /**
   * WP48 stage 3: the compact-class rule's answer once
   * `settleCompactClasses` has run, the one `--explain-layout` prints, so the
   * report and the layout are one decision; null before.
   */
  layoutDecision: LayoutReport | null
  /** The analysis units the fixpoint ran over, in `modules` order. */
  analysisUnits: AnalysisUnit[]
  /**
   * The real directories that *are* the root package (WP21 S1): `siteRoot`,
   * and the `node_modules/<name>` the entry lives in when it lives in one. A
   * module whose nearest package directory is one of them is the program's own
   * code and carries no symbol prefix (`settleOwner`).
   */
  rootDirs: string[]
  /**
   * The directory a failure's `location` names a program module from: the
   * root package's, the `package.json` nearest above the entry, or the
   * entry's own when there is none (`CheckContext.sitePath`).
   */
  siteRoot: string
  /**
   * Where the record of each generated `c:` module is kept, outside the
   * package: a private directory the driver names, or "" when it has none,
   * and then every build generates again.
   */
  cRecordRoot: string
  /** The packages whose `nish.cImports` an import has asked for, each read once. */
  cSites: CImportSite[]
  /** The `c:` modules this load generated, one per import of a package. */
  cUses: CImportUse[]
  /**
   * Per module, in `modules` order: whether it is in the no-panic scope, by
   * default (every module of the root package, unless `--allow-panics`) or
   * by the root package's `"nish".noPanic` (`readNoPanic`).
   */
  panicScope: boolean[]
  /**
   * Per module, in `modules` order: whether the root package's
   * `"nish".noPanic` names it, which keeps it in the scope under
   * `--allow-panics`. The refusals word the way out from it (`src/analysis/panics.ts`).
   */
  panicListed: boolean[]
  /**
   * WP36: the root package's `"nish".capabilities` policy as masks, read by
   * `readCapabilityPolicy`: what its `allow` grants (every bit when it has no
   * `allow`, so the command line's allowlist intersects with it by `&`) and
   * what its `deny` refuses.
   */
  manifestAllow: i32
  manifestDeny: i32
  /** WP63 S3: the root package's `"nish".netRings`, 1 when it is unset (`readNetRings`). */
  netRings: i32
  /**
   * WP40: the root package's `"nish".capabilities.dependencies` grants, read
   * by `readCapabilityPolicy`: each named dependency and the gated
   * capabilities granted it, as a mask, side by side.
   */
  grantNames: string[]
  grantMasks: i32[]
  /** Beside `grantNames`: the one directory each grant is for (`rootPackageDirFor`), `""` when it is for none. */
  grantDirs: string[]
  /**
   * WP40 §2a: the part of each grant (beside `grantNames`) given only with
   * arguments, and every argument, flat: its grant's place in `grantNames`,
   * its capability, what it resolved to when the program was built (a
   * directory's or a program's real path, or a host) and how the lockfile
   * spells it (`fs.read=data`). A bit granted whole as well is not in
   * `grantScoped`, and its arguments are not read.
   */
  grantScoped: i32[]
  grantArgOwners: i32[]
  grantArgCaps: i32[]
  grantArgValues: string[]
  grantArgTexts: string[]
  /**
   * WP40: the capability lockfile's path and, under `--update-capability-lock`,
   * the text `checkCapabilityLock` computed for it, which the driver writes
   * once the build has passed (`src/capabilities/lock.ts`).
   */
  capabilityLockPath: string
  capabilityLockText: string

  constructor(opts: Options) {
    this.opts = opts
    this.table = new TypeTable()
    this.table.json = opts.json
    this.table.hostCallsAll = !opts.strictExports
    this.table.hostCallsExports = hostDescribesExports(opts)
    this.sink = new DiagnosticSink()
    this.runtime = new RuntimeTable()
    this.modules = []
    this.byPath = new StringMap()
    this.packageIndex = new StringMap()
    this.twinPicked = []
    this.twinNatives = []
    this.twinOthers = []
    this.twinTargets = []
    this.twinsCompared = new StringSet()
    this.packageCopies = []
    this.packagePlaces = []
    const cwd = realPath(".")
    this.workingDir = cwd ?? ""
    this.unreadableRoot = ""
    this.hostIdentities = new StringSet()
    this.pageIdentity = ""
    this.builderIdentity = ""
    this.bridgeIdentity = ""
    this.bridgeText = ""
    this.storeBridge = null
    this.stores = null
    this.stdPrefix = ""
    this.hostRefused = false
    this.tzdataWaiting = []
    this.tzdataWaitingSpecifiers = []
    this.tzdataRefused = false
    this.compactNames = new StringSet()
    this.facts = null
    this.analysisUnits = []
    this.rootDirs = []
    this.siteRoot = ""
    this.cRecordRoot = ""
    this.cSites = []
    this.cUses = []
    this.panicScope = []
    this.panicListed = []
    this.manifestAllow = -1
    this.manifestDeny = 0
    this.netRings = 1
    this.grantNames = []
    this.grantMasks = []
    this.grantDirs = []
    this.grantScoped = []
    this.grantArgOwners = []
    this.grantArgCaps = []
    this.grantArgValues = []
    this.grantArgTexts = []
    this.capabilityLockPath = ""
    this.capabilityLockText = ""
    this.factsSettled = false
    this.layoutDecision = null
    this.validationErrors = 0
    this.dumpOnly = false
  }

  entry(): ModuleUnit {
    return this.modules[0]
  }

  /**
   * Mark `source` as dependency `packageName`'s file, with the version its
   * `package.json` gives, when it is one: not the root package's and not the
   * standard library's. Where the module was resolved decides the second, as
   * it does for the capability checks: a dependency that calls itself `nish`
   * is still a dependency.
   */
  markDependency(source: SourceFile, packageName: string, path: string): void {
    if (packageName === ROOT_PACKAGE || isStdModule(this.libraryRoot(), source.path, path)) {
      return
    }
    source.dependency = packageName
    const at = this.packageIndex.get(packageName, -1)
    if (at >= 0 && at < this.packageCopies.length) {
      source.dependencyVersion = this.packageCopies[at].version
    }
  }

  /**
   * Whose file a module is as far as its own path says (WP21 S1): everything
   * under some `node_modules/<name>` but the entry's own is that package's,
   * and the rest is the root's. It is what a syntax error is reported with;
   * `settleOwner` has the last word once every module is loaded.
   *
   * Comparing directories rather than names is what stops a compiler invoked
   * on a file that is itself inside `node_modules/<pkg>` from treating its own
   * entry as one of its dependencies.
   */
  packageOwner(modulePath: string): string {
    const spelled = resolvePath(this.workingDir, modulePath)
    const installed = packageDirOf(spelled)
    return installed.length === 0 || this.rootDirs.indexOf(this.identityOf(installed)) >= 0
      ? ROOT_PACKAGE
      : packageNameOf(spelled)
  }

  /**
   * Record one way module `unit` was reached: the path as spelled, the
   * `node_modules/<name>` that path is under, which is a package of the
   * program whether or not anything imports it by name, and the package name
   * the specifier stated, if it did.
   */
  noteReached(unit: ModuleUnit, name: string, stated: string): void {
    const spelled = resolvePath(this.workingDir, name)
    if (unit.spellings.indexOf(spelled) < 0) {
      unit.spellings.push(spelled)
      const installed = packageDirOf(spelled)
      if (installed.length > 0) {
        this.packagePlaces.push(new PackageOwner(packageNameOf(spelled), this.identityOf(installed)))
      }
    }
    if (stated.length > 0 && unit.stated.indexOf(stated) < 0) {
      unit.stated.push(stated)
    }
  }

  /**
   * The dependency whose real directory is `real`, or null. A directory linked
   * under two names answers the first of them in name order, so the answer is
   * the same whichever is imported first.
   */
  dependencyAt(real: string): PackageOwner | null {
    let name = ""
    for (const place of this.packagePlaces) {
      if (place.dir === real && (name.length === 0 || compareStrings(place.name, name) < 0)) {
        name = place.name
      }
    }
    for (const copy of this.packageCopies) {
      if (copy.realDir === real && (name.length === 0 || compareStrings(copy.name, name) < 0)) {
        name = copy.name
      }
    }
    return name.length === 0 ? null : new PackageOwner(name, real)
  }

  /**
   * The dependency a file at the absolute path `path` is in: the nearest
   * directory above it that is a dependency's, each taken by its real path.
   * Null when there is none, or when the root package's directory is nearer.
   */
  dependencyAbove(path: string): PackageOwner | null {
    let dir = dirname(path)
    let above = dirname(dir)
    while (dir !== above) {
      const real = this.identityOf(dir)
      if (this.rootDirs.indexOf(real) >= 0) {
        return null
      }
      const owner = this.dependencyAt(real)
      if (owner !== null) {
        return owner
      }
      dir = above
      above = dirname(dir)
    }
    return null
  }

  /**
   * Whether the file at the real path `real`, in no dependency's directory, is
   * the root package's: the nearest `package.json` above it is the root's, or
   * there is none and it is below the root's directory.
   */
  underRoot(real: string): boolean {
    const manifest = this.manifestDirAbove(real)
    if (manifest !== null) {
      return this.rootDirs.indexOf(this.identityOf(manifest)) >= 0
    }
    return this.rootDirs.some((dir) => real.startsWith(`${dir}/`))
  }

  /**
   * Put every module in the package it belongs to, once the whole program is
   * loaded and every package directory is known: the answer is read off where
   * the files are, so it is the same for every order of the imports. A private
   * struct's own symbol starts with its module's prefix, so this runs before
   * `qualifyClashingStructs`.
   */
  settleOwners(): void {
    if (this.packagePlaces.length === 0 && this.packageCopies.length === 0) {
      return
    }
    for (const unit of this.modules) {
      if (!isStdModule(this.libraryRoot(), unit.name, unit.path)) {
        this.settleOwner(unit)
        unit.checker.program.symbolPrefix = packageSymbolPrefix(unit.packageName)
      }
    }
  }

  /**
   * `settleOwners` for one module. In order: the entry is the root package's;
   * a file inside a dependency's real directory is that dependency's, whoever
   * imports it; a file that is itself a link belongs to the dependency it is
   * spelled under; and a file whose nearest `package.json` is the root's is
   * the root's. A file in none of them is `outside`.
   *
   * What cannot be placed is given no grant: a file spelled under two
   * dependencies, or named by a package specifier and in no package's
   * directory, is a dependency's at a directory no grant is for, unless what
   * the specifier names is a link to the root package itself.
   */
  settleOwner(unit: ModuleUnit): void {
    const real = this.identityOf(unit.path)
    let owner = unit.isEntry ? new PackageOwner(ROOT_PACKAGE, "") : this.ownerAt(unit.path, real)
    if (owner === null) {
      for (const spelled of unit.spellings) {
        const found = this.dependencyAbove(spelled)
        if (found !== null && owner === null) {
          owner = found
        } else if (found !== null && owner !== null && found.dir !== owner.dir) {
          const name: string = compareStrings(found.name, owner.name) < 0 ? found.name : owner.name
          owner = new PackageOwner(name, dirname(real))
        }
      }
    }
    if (owner === null) {
      for (const name of unit.stated) {
        if (owner === null || compareStrings(name, owner.name) < 0) {
          owner = new PackageOwner(name, this.linkedRootDir(real))
        }
      }
    }
    unit.outside = owner === null && !this.underRoot(real)
    const settled = owner ?? new PackageOwner(ROOT_PACKAGE, "")
    unit.packageName = settled.name
    unit.packageDir = settled.dir
    unit.checker.program.packageName = settled.name
    unit.source.dependency = ""
    unit.source.dependencyVersion = ""
    this.markDependency(unit.source, settled.name, unit.path)
  }

  /**
   * The package the module at `path` is in by where it is: a `c:` module is
   * its importer's, though every one is written below the root package.
   */
  ownerAt(path: string, real: string): PackageOwner | null {
    for (const use of this.cUses) {
      if (use.path === path) {
        return new PackageOwner(use.site.ownerName, use.site.ownerDir)
      }
    }
    return this.dependencyAbove(real)
  }

  /** The root package's real directory when a bare import links to it and `real` is inside, else the file's own. */
  linkedRootDir(real: string): string {
    for (const copy of this.packageCopies) {
      if (this.rootDirs.indexOf(copy.realDir) >= 0 && real.startsWith(`${copy.realDir}/`)) {
        return copy.realDir
      }
    }
    return dirname(real)
  }

  /**
   * The real directory of the package `name` is to the root package: what a
   * bare import of it beside the root's `package.json` reaches, or `""` when
   * nothing does. A directory with no `package.json` is no package to a bare
   * import, though a relative one can load it, so for that the root's own
   * `node_modules/<name>` is taken as it is. A grant the root writes for `name`
   * is for this directory alone, so a name the root cannot resolve is granted
   * nothing.
   */
  rootPackageDirFor(name: string): string {
    const dir = this.findPackageDir(this.siteRoot, name)
    if (dir !== null) {
      return this.identityOf(dir)
    }
    return realPath(joinPath([this.siteRoot, PACKAGE_ROOT_SEGMENT, name])) ?? ""
  }

  /** Whether the package at the real directory `dir` is the one the root's grants for `name` are for. */
  isRootsPackage(name: string, dir: string): boolean {
    return this.rootPackageDirFor(name) === dir
  }

  /**
   * Dependency `name`, found at the real directory `dir`, as a refusal names
   * it: the name alone when it is the root's own, and otherwise with the
   * directory it is at and the one the root's grants are for.
   */
  dependencyLabel(name: string, dir: string): string {
    const own = this.rootPackageDirFor(name)
    if (own === dir) {
      return `\`${name}\``
    }
    const at = `\`${name}\` at \`${this.shownDir(dir)}\``
    return own.length === 0
      ? `${at} (the root package resolves no \`${name}\`)`
      : `${at} (the root package's \`${name}\` is \`${this.shownDir(own)}\`)`
  }

  /** A real directory as a message shows it: from the root package's, which is `.`, as the hops of a chain are. */
  shownDir(dir: string): string {
    const shown = relativePath(this.identityOf(this.siteRoot), dir)
    return shown.length === 0 ? "." : shown
  }

  /**
   * Which file `path` is, as the key `byPath` files a module under: its real
   * path, every symbolic link on the way resolved, exactly as Node and `tsc`
   * (`preserveSymlinks: false`) identify a module. A command line may name a
   * file `./types.ts`, by its absolute path, or through a linked directory,
   * while an import of it resolves to `types.ts`; keyed on the spelling those
   * were two modules of one file, which then clashed with themselves (NL3028)
   * or emitted one `.ll` twice (#198). The first spelling to load stays the
   * module's path and name.
   *
   * `path` is handed over as spelled rather than normalised first, because
   * normalising is lexical and a link is not: with `far` a link to
   * `elsewhere/inner`, `far/../types.ts` opens `elsewhere/types.ts`, and
   * collapsing it to `types.ts` would make a second file the first one and
   * skip it. A path `realpathSync` cannot answer is a file that is not there,
   * whose load fails whatever it is keyed on, so it keeps the lexical key.
   */
  identityOf(path: string): string {
    const real = realPath(path)
    return real ?? resolvePath(this.workingDir, path)
  }

  /**
   * Whether the module whose identity is `identity` lies under the library's
   * `std/`, taken through `identityOf` too, so a compiler run by its absolute
   * path (whose library root is absolute) and an entry spelled relative still
   * agree. The prefix is built once and kept, so a call allocates nothing.
   */
  isLibraryFile(identity: string): boolean {
    if (this.stdPrefix.length === 0) {
      this.stdPrefix = `${this.identityOf(joinPath([this.libraryRoot(), STD_DIR]))}/`
    }
    return identity.startsWith(this.stdPrefix)
  }

  /**
   * Pass 1 of `std/failure.ts`, when this load brought it in: it declares the
   * `Error` every implementer's `implements Error` reads (`bindTypeImports`
   * binds that interface before pass 1, the one import that may be
   * implemented).
   */
  collectFailureSignatures(first: i32, end: i32): void {
    for (let i = first; i < end && i < this.modules.length; i++) {
      const unit = this.modules[i]
      if (!unit.refused && unit.checker.program.isFailure()) {
        this.collectUnitSignatures(unit)
      }
    }
  }

  /** Pass 1 of one module, noting whether it reported against itself. */
  collectUnitSignatures(unit: ModuleUnit): void {
    const before = this.sink.count()
    this.table.viewer = unit.source.path
    unit.checker.collectSignatures()
    this.table.viewer = ""
    // Only what it reported against itself: an imported alias is resolved
    // in its own module, so a broken one is that module's diagnostic, and
    // the walk has to reach that module to keep it.
    let k = before
    while (k < this.sink.count() && !unit.signaturesFailed) {
      unit.signaturesFailed = this.sink.items[k].source === unit.source
      k = k + 1
    }
  }

  /**
   * Load each of `roots` and everything it imports, in order. Answers false
   * when a file could not be read or a module failed to parse or Phase 0. A
   * module's own errors are in the sink; a *root* that could not be opened is
   * in `unreadableRoot`, because it has no span and no importer to report it
   * against. `keepGoing` false is the plain run, which stops at the first root
   * that fails, so its report says nothing about the roots after it. `--fix`
   * collects with `keepGoing` true, because a Phase 0 refusal is exactly what a
   * fix answers, and reports from a plain load.
   *
   * Call it once, with every root: the second and later ones are modules
   * nothing imports, and a root an earlier one imports is not read again.
   *
   * `discover` parses each root's import graph, sweeps each module with Phase
   * 0 and declares its names (pass 1a), for every root before any goes
   * further: which private classes need a symbol of their own (WP57 S3d) is a
   * question about the whole program, and a type id has to be settled before
   * an annotation is resolved to it. `settleOwners` puts each module in its
   * package first, since that symbol carries the package's. Then, root by
   * root, `collectRoot` binds the imported types and collects the signatures.
   * What discovering a root reported is held aside until its turn, so the
   * report is the one a load of the roots one after another makes.
   */
  loadAll(roots: string[], keepGoing: boolean): boolean {
    if (roots.length > 0 && this.modules.length === 0) {
      this.settleDialect(roots[0])
    }
    const self = this
    const loads = roots.map((root) => self.discoverRoot(root))
    this.settleOwners()
    this.qualifyClashingStructs()
    let loaded = true
    for (const load of loads) {
      if (!this.collectRoot(load)) {
        loaded = false
        if (!keepGoing) {
          return false
        }
      }
    }
    return loaded && this.addStoreBridge()
  }

  /** Is `unit` the module `addStoreBridge` wrote? No diagnostic points into it. */
  isStoreBridge(unit: ModuleUnit): boolean {
    const bridge = this.storeBridge
    return bridge !== null && unit === bridge
  }

  /**
   * WP97 S12: the module through which a page reaches the store classes the
   * entry exports. It is written once every signature is known, because what a
   * class may export is read from its types, and it is compiled like a module
   * of the program, so the checker, the root rules and the panic prover hold it
   * to what they hold any module to. A class it cannot carry is refused here,
   * on the class, and then no module is written. Nothing imports it: its path
   * has no `.ts`, and it names the classes it uses by module number, so they
   * need no `export`. A build that writes a native shim can keep no root, so it
   * gets no module and the class is refused as any export of an `Rt` is.
   */
  addStoreBridge(): boolean {
    if (
      !isFreestandingWasmBuild(this.opts) ||
      !this.opts.strictExports ||
      this.opts.emitTs.length > 0 ||
      this.opts.emitHeader.length > 0 ||
      this.opts.emitNapi.length > 0 ||
      this.opts.emitNapiAsync.length > 0 ||
      this.dumpOnly ||
      this.stores !== null ||
      this.modules.length === 0 ||
      this.modules.some((unit) => unit.refused || unit.signaturesFailed)
    ) {
      return true
    }
    const entry = this.modules[0]
    const program = entry.checker.program
    const programs = this.modules.map((unit) => unit.checker.program)
    const resolved = this.modules.map((unit) => unit.resolved)
    const reader = new StoreRecogniser(this.table, this.sink, programs, resolved, entry.source)
    const before = this.sink.count()
    for (const info of program.structList) {
      if (info.origin === entry.source && reader.isStoreClass(info)) {
        if (this.loadsArenas()) {
          reader.reportArenas(info)
          continue
        }
        reader.read(info)
        this.refuseLoaderName(reader, info)
      }
    }
    if (this.sink.count() > before) {
      return false
    }
    if (reader.plan.classes.length === 0) {
      return true
    }
    this.stores = reader
    const name = entry.name.endsWith(".ts") ? entry.name.slice(0, entry.name.length - 3) : entry.name
    const path = `${name}.store`
    this.bridgeIdentity = this.identityOf(path)
    this.bridgeText = storeModuleText(reader)
    const load = new RootLoad(this.modules.length)
    load.discovered = this.discover(path, path, "")
    load.end = this.modules.length
    if (load.first < this.modules.length) {
      const unit = this.modules[load.first]
      this.storeBridge = unit
      const bridge = unit.checker.program
      for (const imp of bridge.imports) {
        const struct = reader.plan.structOf(imp.localName)
        if (struct !== null) {
          imp.struct = struct
          bridge.addStruct(imp.localName, struct)
          bridge.typeNames.add(imp.localName)
        }
      }
    }
    return this.collectRoot(load)
  }

  /**
   * The loader answers a store class under the class's own name, beside what it
   * answers for every module and the functions the program exports. A second
   * member of that name would replace the first, so the class is refused.
   */
  refuseLoaderName(reader: StoreRecogniser, info: StructInfo): void {
    const name = info.name
    if (isLoaderMember(name, this.opts.threads)) {
      reader.reportName(info, "a member the wasm loader has of its own")
      return
    }
    for (const unit of this.modules) {
      if (unit.packageName !== ROOT_PACKAGE) {
        continue
      }
      for (const sig of unit.checker.program.functions) {
        if (sig.exported && sig.owner === null && sig.sourceName === name) {
          reader.reportName(info, `a function \`${unit.source.path}\` exports`)
          return
        }
      }
    }
  }

  /**
   * Nothing outside the program reaches a store class but through the bridge,
   * so the class and its methods are exported no longer: `hostVisible` reads
   * these flags. Called once every import is bound, because another module of
   * the program may import the class, and that is refused of a class with no
   * `export`.
   */
  hideStores(reader: StoreRecogniser): void {
    for (const store of reader.plan.classes) {
      store.info.exported = false
      for (const sig of store.info.methodSigs) {
        sig.exported = false
      }
      const ctor = store.info.ctor
      if (ctor !== null) {
        ctor.exported = false
        ctor.hidden = true
      }
    }
  }

  /** Read one root's import graph, and take what that reported out of the sink. */
  discoverRoot(path: string): RootLoad {
    const load = new RootLoad(this.modules.length)
    const read = this.discover(path, path, "")
    load.discovered = this.tzdataSettle() && read
    load.end = this.modules.length
    load.items = this.sink.items
    load.unreadableRoot = this.unreadableRoot
    this.sink.items = []
    this.sink.fileOrder = new StringMap()
    this.unreadableRoot = ""
    return load
  }

  /**
   * WP57 S3d: every private class and interface another module also declares
   * gets its own symbol and type id (`Checker.qualifyClashingStructs`).
   */
  qualifyClashingStructs(): void {
    if (this.modules.length < 2) {
      return
    }
    const parties = new StringMap()
    for (const unit of this.modules) {
      unit.checker.countStructNames(parties)
    }
    const entryName = this.modules[0].name
    for (const unit of this.modules) {
      unit.checker.qualifyClashingStructs(parties, entryName)
    }
    for (const unit of this.modules) {
      unit.checker.markClashingStructs(parties)
    }
  }

  /**
   * Bind the imported types of the modules one root brought in and collect
   * their signatures, each step over all of them before the next starts. A
   * module an earlier root loaded is already through both, so these may bind
   * to it. Answers whether the root loaded.
   */
  collectRoot(load: RootLoad): boolean {
    const first = load.first
    const firstDiagnostic = this.sink.count()
    const filesBefore = this.sink.fileOrder.size()
    for (const item of load.items) {
      this.sink.add(item)
    }
    if (load.unreadableRoot.length > 0) {
      this.unreadableRoot = load.unreadableRoot
    }
    // A refused `nish.host` is reported against `package.json`, which no
    // import edge reaches, so `settleLoad` would drop it; there is nothing past
    // the entry to settle.
    if (load.end === first || this.hostRefused) {
      return load.discovered // already loaded, unreadable, or it did not parse
    }
    let i = first
    while (i < load.end && i < this.modules.length) {
      const unit = this.modules[i]
      if (!unit.refused) {
        // Beside `imports`, as `check` builds them for pass 1b, with `null`
        // for a builtin and for a specifier that did not reach a loaded module.
        const targets: (CheckedProgram | null)[] = []
        for (const imp of unit.checker.program.imports) {
          const index = isBuiltinSpecifier(imp.specifier) ? -1 : unit.resolved.get(imp.specifier, -1)
          targets.push(index < 0 ? null : this.modules[index].checker.program)
        }
        unit.checker.bindTypeImports(targets)
      }
      i = i + 1
    }
    // WP48: every module's compact classes are marked before any module lays
    // out a field: the entry module runs pass 1 first and may hold a link to
    // a class one of its imports declares.
    i = first
    while (i < load.end && i < this.modules.length) {
      if (!this.modules[i].refused) {
        this.modules[i].checker.markCompact()
      }
      i = i + 1
    }
    // WP67: `std/failure.ts` first, so `Error`'s fields are collected before
    // a class in any other module checks its `implements Error` against them.
    this.collectFailureSignatures(first, load.end)
    i = first
    while (i < load.end && i < this.modules.length) {
      const unit = this.modules[i]
      if (!unit.refused && !unit.checker.program.isFailure()) {
        this.collectUnitSignatures(unit)
      }
      i = i + 1
    }
    // A load that reported nothing has nothing to drop or reorder, and every
    // parse or Phase 0 failure reports, so `discovered` is already the answer.
    if (this.sink.count() === firstDiagnostic) {
      return load.discovered
    }
    return this.settleLoad(first, firstDiagnostic, filesBefore)
  }

  /**
   * Make the report the one a load that ran pass 1 module by module made.
   *
   * That load did not read what a module imports once the module's own
   * signatures had failed: a duplicate function in the entry hid an imported
   * module's refusals (`tests/link/main_in_import`). `discover` has to read
   * them before any signature exists, so the modules that load would never
   * have reached are found again by walking the import edges from the root in
   * the order it did, and their diagnostics are dropped. The walk also gives
   * the order that load mentioned files in, which is the report's order
   * (`DiagnosticSink.compare`), so the files first mentioned during this call
   * are ranked by it rather than by when each was mentioned here. Answers
   * whether a module it would have loaded failed to parse or Phase 0.
   */
  settleLoad(first: i32, firstDiagnostic: i32, filesBefore: i32): boolean {
    const seen: boolean[] = []
    let i = 0
    while (i < this.modules.length) {
      seen.push(i < first)
      i = i + 1
    }
    const reached: string[] = []
    const loaded = this.reach(first, seen, reached)
    const reachedNames = new StringSet()
    for (const reachedName of reached) {
      reachedNames.add(reachedName)
    }
    // No import edge reaches a manifest: what is wrong in a `nish.cImports` table is kept too.
    for (const site of this.cSites) {
      reachedNames.add(site.source.path)
    }
    const kept: Diagnostic[] = []
    i = 0
    while (i < this.sink.items.length) {
      const item = this.sink.items[i]
      if (i < firstDiagnostic || reachedNames.has(item.source.path)) {
        kept.push(item)
      }
      i = i + 1
    }
    this.sink.items = kept
    const order = new StringMap()
    i = 0
    while (i < filesBefore) {
      order.set(this.sink.fileOrder.keyAt(i), i)
      i = i + 1
    }
    for (const reachedName of reached) {
      if (this.sink.fileOrder.has(reachedName) && !order.has(reachedName)) {
        order.set(reachedName, order.size())
      }
    }
    this.sink.fileOrder = order
    return loaded
  }

  /**
   * One module of `settleLoad`'s walk, and then what it imports, depth first:
   * `false` when a module the walk reaches did not parse or was refused by
   * Phase 0. A module whose signatures failed is reached, and the walk stops
   * there, as the load it reproduces did (`dumpOnly` excepted, which read on).
   */
  reach(index: i32, seen: boolean[], reached: string[]): boolean {
    const unit = this.modules[index]
    seen[index] = true
    reached.push(unit.name)
    if (unit.refused) {
      return false
    }
    if (unit.signaturesFailed && !this.dumpOnly) {
      return true
    }
    let loaded = true
    let k = 0
    while (k < unit.importedIdentities.length) {
      const target = this.byPath.get(unit.importedIdentities[k], -1)
      if (target < 0) {
        reached.push(unit.importedNames[k]) // it did not parse, and its errors are the report
        loaded = false
      } else if (target < seen.length && !seen[target] && !this.reach(target, seen, reached)) {
        loaded = false
      }
      k = k + 1
    }
    return loaded
  }

  /**
   * Read, parse and register one module. `name` is what the module is called
   * in its IR header, its diagnostics and its output path — the path itself
   * for everything but a package module, whose path is this compiler's install
   * and whose name is its place inside the package (WP19 §A7).
   * `packageOverride` is the package it belongs to when the specifier that
   * reached it already says, and `""` when the path is what decides. Only a
   * `nish/` import says: the standard library is package `nish` wherever the
   * compiler was installed, and reading it off the path would answer `nish`
   * from `node_modules/nish/std/` and the *root* package from a checkout — so
   * one program would compile installed and collide in a checkout, which is
   * the clash `packages.ts` exists to prevent.
   */
  discover(path: string, name: string, packageOverride: string): boolean {
    const identity = this.identityOf(path)
    const at = this.byPath.get(identity, -1)
    if (at >= 0 && at < this.modules.length) {
      this.noteReached(this.modules[at], name, packageOverride)
      return true
    }
    const own = identity === this.builderIdentity
    const page = identity === this.pageIdentity
    const bridge = identity === this.bridgeIdentity
    let text = ""
    if (own) {
      text = BUILDER_TEXT
    } else if (page) {
      text = PAGE_GFX_TEXT
    } else if (bridge) {
      text = this.bridgeText
    } else {
      const loaded = readFileSync(path)
      if (loaded.isErr()) {
        // A root has no importer to point at, so this is not a diagnostic with a
        // span. Record it and let the driver report it in whichever shape was
        // asked for; an *import* that cannot be read is reported below, against
        // the specifier that named it.
        this.unreadableRoot = path
        return false
      }
      text = loaded.value
    }
    const host = this.hostIdentities.has(identity)
    const read: HostText | null = host ? hostModuleText(text) : null
    const source = new SourceFile(name, read === null ? this.tzdataText(name, path, text) : read.text)
    const isEntry = this.modules.length === 0
    if (isEntry) {
      const manifest = this.manifestDirAbove(path)
      this.siteRoot = manifest ?? dirname(normalizePath(path))
      this.rootDirs.push(this.identityOf(this.siteRoot))
      const installed = packageDirOf(resolvePath(this.workingDir, name))
      if (installed.length > 0) {
        this.rootDirs.push(this.identityOf(installed))
      }
    }
    // Whose file this is, settled before anything can report against it, so a
    // dependency's syntax error says it is the dependency's too (WP21 S3).
    const packageName = packageOverride.length > 0 ? packageOverride : this.packageOwner(name)
    this.markDependency(source, packageName, path)
    if (read !== null && read.problem.length > 0) {
      this.sink.report(source, read.start, read.end, read.problem)
      return false
    }
    // A module `nish c-import` wrote for another data model (WP66 D3).
    const modelRefusal = dataModelRefusal(source.text, buildsWasmModule(this.opts))
    if (modelRefusal !== null) {
      this.sink.report(source, modelRefusal.start, modelRefusal.end, modelRefusal.message)
      return false
    }
    const parser = new Parser(source)
    const file = parser.parseSourceFile()
    if (host) {
      // The page's text again, so a diagnostic, a parser's included, quotes
      // what it wrote; the blanked text kept every offset and line break, so
      // nothing moves.
      source.text = text
    }
    // Recorded rather than printed, because the stream and the shape are the
    // driver's to choose. Printed here, a parser refusal was the human report
    // whatever the command line said, so `--json` answered a program stage1's
    // grammar cannot read with an exit status, an empty stdout and text on a
    // stream the contract says is empty — the one thing `docs/LANGUAGE.md`
    // promises `--json` never does.
    for (const diagnostic of parser.diagnostics) {
      this.sink.add(diagnostic)
    }
    if (parser.diagnostics.length > 0) {
      return false
    }
    let refusals: HostRefusal[] = []
    if (read !== null) {
      source.host = true
      source.importModule = page ? PAGE_GFX_IMPORT_MODULE : HOST_IMPORT_MODULE
      refusals = read.refusals
      for (const refusal of hostSignatureProblems(file, parser)) {
        refusals.push(refusal)
      }
      dropRefused(file, refusals)
      markHostFunctions(file)
    }
    if (isEntry) {
      // Before anything numbers the tree by its size: the `main` it builds
      // takes its ids from the same parser.
      liftScript(parser, file)
    }
    // WP28 `date`: `new Date()` reads the clock, before the checker too.
    liftDateNow(parser, file, read === null && this.opts.compatFeatures.indexOf("date") >= 0)
    // WP28 `optional-params`: before the checker too, for the same reason.
    const lifted = liftDefaults(
      parser,
      file,
      read === null && this.opts.compatFeatures.indexOf("optional-params") >= 0
    )
    const checker = new Checker(
      this.table,
      source,
      file,
      isEntry,
      parser.nodeCount,
      this.sink,
      this.opts.numberMode,
      this.opts.strictExports,
      packageName
    )
    checker.ctx.wasm = isWasmBuild(this.opts)
    checker.ctx.wasmFreestanding = isFreestandingWasmBuild(this.opts)
    checker.ctx.pageModule = buildsPageModule(this.opts)
    checker.ctx.sitePath = isStdModule(this.libraryRoot(), name, path)
      ? name
      : relativePath(this.siteRoot, path)
    // WP48: a page module runs on the wasm runtime, whose root traces read
    // each link as a pointer and which reserves no range, so its links stay
    // full pointers, as on wasm32. `NISH_ASAN` is read from the environment,
    // so setting it switches compression off for every compile in the process,
    // matching the uncompressed runtime ASAN builds link.
    // `--compact off` lays every link out as a pointer, `implements Compact`
    // classes' included (`Options.compact`).
    checker.ctx.compressLinks =
      this.opts.compact && !checker.ctx.wasm && !checker.ctx.pageModule && getenv("NISH_ASAN") === null
    checker.ctx.compactNames = this.compactNames
    checker.ctx.deterministic = this.opts.deterministic
    checker.ctx.compat = this.opts.compat
    checker.ctx.compatFeatures = this.opts.compatFeatures
    checker.ctx.defaultImpls = lifted.impls
    checker.ctx.defaultArities = lifted.arities
    checker.ctx.defaultWrappers = lifted.wrappers
    checker.ctx.defaultLifted = lifted.lifted
    recordOverloads(checker.ctx, file)
    const unit = new ModuleUnit(path, name, source, file, parser.nodeCount, isEntry, checker, packageName)
    unit.hostRefusals = refusals
    this.noteReached(unit, name, packageOverride)
    // WP29 P1 (wp20 §8c.3): a program that imports `nish/threads` is compiled
    // with `--threads`, because every worker a region starts bumps an arena of
    // its own. It is a soundness requirement rather than a default: the rules
    // in `src/features/parallel/parallel.ts` leave arena allocation out of a shared write only
    // because the arena is thread-local. A program that does not import it is
    // compiled exactly as it was.
    if (packageName === CLI && name === threadsModuleName()) {
      this.opts.threads = true
    }
    this.byPath.set(identity, this.modules.length)
    this.modules.push(unit)
    if (isEntry) {
      this.hostIdentities = this.hostModules()
      if (this.hostRefused) {
        unit.refused = true
        return false
      }
    }

    // Phase 0 before pass 1a, so what is forbidden by design is refused before
    // the checker can report it as merely unsupported. The count around it is
    // what `--emit-ast` reads: stage0 answers that flag from the parsed and
    // *validated* modules and never checks anything, so a Phase 0 refusal
    // stops the dump there and a pass 1 diagnostic — which stage0 has not
    // reached — does not (`src/compile.ts`, WP19 §A3).
    const beforeValidation = this.sink.count()
    validate(checker.ctx, file)
    const failedValidation = this.sink.count() > beforeValidation
    this.validationErrors = this.validationErrors + (this.sink.count() - beforeValidation)
    if (failedValidation) {
      // Phase 0 refused the file, and that ends the compilation rather than
      // going on to pass 1: stage0's validator `throw`s out of its load and the
      // driver reports the one diagnostic (stage0's `src/validator.ts`, `fail`). Going
      // on meant the checker refused `any` a second time, from the annotation
      // resolver, for one `any` in the source (WP19 §A3).
      unit.refused = true
      return false
    }
    const beforeNames = this.sink.count()
    checker.declareNames() // pass 1a, which also validates the import syntax
    // Pass 1a refused something in this module. Its specifiers are still
    // *resolved* — a missing module is reported either way — but the modules
    // that do exist are not loaded, so nothing they would have said is
    // reported: stage0 stops at what this module got wrong, and a duplicate
    // function in the entry hides an imported module's own refusals
    // (`tests/link/main_in_import` in f64 mode, `tests/link/missing_module`
    // for the half that still reports). A refusal in pass 1 proper is found
    // only once everything is loaded, and `settleLoad` drops what this would
    // have hidden. `--emit-ast` is exempt: it prints the tree of every module
    // it managed to read, and stage0 reaches that dump before it looks at
    // anything pass 1 recorded.
    unit.signaturesFailed = this.sink.count() > beforeNames
    const signaturesFailed = unit.signaturesFailed && !this.dumpOnly
    const dir = isEntry ? dirname(path) : this.importDir(path)
    let ok = true
    // There is one binding per imported name, and `unit.resolved` only learns a
    // specifier that resolved, so `import { x, y } from "dep"` used to report a
    // package or module that is not there once per name (#434). The bindings
    // of one statement are pushed together (`src/checker/declarations.ts`), so the
    // statement that last failed is the only one whose siblings can follow.
    let failedDecl: Node | null = null
    if (bridge) {
      for (let i = 0; i < this.modules.length; i++) {
        unit.resolved.set(`${STORE_IMPORT_PREFIX}${i}`, i)
      }
    }
    for (const imp of checker.program.imports) {
      // A builtin module has no file behind it; pass 1b binds it instead.
      if (isBuiltinSpecifier(imp.specifier)) {
        continue
      }
      if (unit.resolved.has(imp.specifier)) {
        continue
      }
      // A one-slot memo, sound only while `collectImports` pushes a statement's bindings contiguously.
      if (failedDecl !== null && failedDecl === imp.decl) {
        continue
      }
      // WP101 S1b: the gfx page's own module is the library's to import, and
      // it has no file: `discover` reads its text from `src/features/module-storage/page.ts`.
      // A library file is the library's wherever the compile starts, so one
      // compiled as the entry (the performance gate's) keeps the import.
      const pageImport = imp.specifier === PAGE_GFX_SPECIFIER
      if (pageImport && unit.packageName !== CLI && !this.isLibraryFile(identity)) {
        checker.ctx.errorAtSpecifier(imp.decl, PAGE_MODULE_REFUSAL)
        checker.ctx.errored = false
        failedDecl = imp.decl
        continue
      }
      const stringImport = imp.specifier === STRING_SPECIFIER
      if (stringImport && isWasmBuild(this.opts)) {
        checker.ctx.errorAtSpecifier(imp.decl, BUILDER_WASM_MESSAGE)
        checker.ctx.errored = false
        failedDecl = imp.decl
        continue
      }
      const fileless = pageImport || stringImport
      const found = fileless
        ? this.filelessModule(imp.specifier)
        : this.resolveImport(unit, identity, dir, imp.specifier)
      if (found.error.length > 0) {
        // At the module specifier, where stage0 points
        // (`imp.node.moduleSpecifier` in stage0's `src/compilation.ts`).
        const fix: Edit[] = checker.ctx.errored
          ? []
          : fsSpecifierFix(checker.ctx, checker.program.imports, imp)
        if (fix.length > 0) {
          // The span `errorAtSpecifier` reports: the literal, quotes and all.
          checker.ctx.sink.reportFix(checker.ctx.source, fix[0].start - 1, fix[0].end + 1, found.error, fix)
        } else {
          checker.ctx.errorAtSpecifier(imp.decl, found.error)
        }
        checker.ctx.errored = false
        failedDecl = imp.decl
        continue
      }
      const target = found.path
      let missing = false
      if (!fileless) {
        // The file's text is read only to see that it is there; the pass drops it.
        using _a = arena()
        missing = readFileSync(target).isErr()
      }
      if (missing) {
        checker.ctx.errorAtSpecifier(
          imp.decl,
          imp.specifier.startsWith(STD_PREFIX)
            ? `Module \`${imp.specifier}\` is not part of the standard library (it has: ${stdModuleNames()})`
            : `Cannot find module \`${imp.specifier}\` (looked for ${target})`
        )
        checker.ctx.errored = false
        failedDecl = imp.decl
        continue
      }
      if (
        !buildsPageModule(this.opts) &&
        this.opts.emitTs.length === 0 &&
        !pageImport &&
        this.hostIdentities.has(this.identityOf(target))
      ) {
        checker.ctx.errorAtSpecifier(
          imp.decl,
          `\`${imp.specifier}\` is a host module, and only a freestanding wasm build imports one: build with \`--target wasm32\`, or with \`--emit-dts\` and no \`--target\``
        )
        checker.ctx.errored = false
        failedDecl = imp.decl
        continue
      }
      if (signaturesFailed) {
        continue // resolved, and deliberately not loaded: see above
      }
      // A module that fails to load is reported and the others still load;
      // `check` stops before binding anything.
      const targetIdentity = this.identityOf(target)
      unit.importedIdentities.push(targetIdentity)
      unit.importedNames.push(found.name)
      if (this.tzdataWaits(found, targetIdentity)) {
        this.tzdataWaiting.push(unit)
        this.tzdataWaitingSpecifiers.push(imp.specifier)
        continue
      }
      if (!this.discover(target, found.name, found.packageName)) {
        // Its errors are reported; the statement's other names would read and report it again.
        ok = false
        failedDecl = imp.decl
      } else {
        unit.resolved.set(imp.specifier, this.byPath.get(targetIdentity, -1))
        const mismatch = this.twinMismatchOf(target)
        if (mismatch.length > 0) {
          checker.ctx.errorAtSpecifier(imp.decl, mismatch)
          checker.ctx.errored = false
          ok = false
        }
      }
    }
    return ok
  }

  /**
   * The file `specifier`, imported by `unit` at `identity`, names: what
   * `resolveSpecifier` answers, except that a relative import from a library
   * module that lands inside the library's `std/` is answered as its
   * `nish/` spelling (#3331). A relative specifier names no package, and a
   * checkout's `std/` path has no `node_modules`, so `settleOwner` puts such a
   * module in the root package: its symbols lost their `nish.` prefix, so its
   * exports collided with the program's own, and the package rules a `nish`
   * module is held to did not hold it (std/ now spells frame.wasm32.ts's
   * `./buffer.wasm32` as `nish/gpu/buffer`; the tests/run.js check
   * "std_relative_import: a std/ module's relative import of a sibling twin
   * stays in package nish" puts it back in a copied package). As its `nish/`
   * spelling it is package `nish` with its `std/...` name, the twin a wasm or
   * Windows build picks, and one module with that import whichever the
   * program reads first. Every other importer's relative import, and one that
   * leaves `std/`, is as before.
   */
  resolveImport(unit: ModuleUnit, identity: string, dir: string, specifier: string): ResolvedModule {
    if (specifier.startsWith(C_SCHEME)) {
      return this.cModule(unit, identity, specifier)
    }
    const found = this.resolveSpecifier(dir, specifier)
    if (
      found.error.length > 0 ||
      found.packageName.length > 0 ||
      unit.packageName !== CLI ||
      !this.isLibraryFile(identity)
    ) {
      return found
    }
    const target = this.identityOf(found.path)
    if (!this.isLibraryFile(target) || !target.endsWith(".ts")) {
      return found
    }
    const name = target.substring(this.stdPrefix.length, target.length - 3)
    // A twin (`./buffer.wasm32`) is asked for as its pair's name
    // (`nish/gpu/buffer`) when this build picks it from that name, so the
    // pair is recorded and its exports compared (NL3063) as for a `nish/`
    // import; a twin this build would not pick keeps its own name.
    for (const suffix of [".wasm32", ".windows", ".darwin"]) {
      if (name.endsWith(suffix)) {
        const paired = this.resolveSpecifier(
          dir,
          `${STD_PREFIX}${name.substring(0, name.length - suffix.length)}`
        )
        if (paired.error.length === 0 && this.identityOf(paired.path) === target) {
          return paired
        }
      }
    }
    return this.resolveSpecifier(dir, `${STD_PREFIX}${name}`)
  }

  /**
   * `nish/gfx/page` (WP101 S1b): a library module with no file, which the
   * import loop's host-module refusal holds to a page build like any other.
   */
  pageModule(): ResolvedModule {
    const path = stdModulePath(this.libraryRoot(), PAGE_GFX_SPECIFIER)
    this.pageIdentity = this.identityOf(path)
    this.hostIdentities.add(this.pageIdentity)
    return { path, name: stdModuleName(PAGE_GFX_SPECIFIER), packageName: CLI, error: "" }
  }

  /**
   * `nish:string`'s source: a library module with no file, whose text
   * `discover` reads from `src/features/builder/module.ts`.
   */
  stringModule(): ResolvedModule {
    const path = stdModulePath(this.libraryRoot(), STRING_STD_SPECIFIER)
    this.builderIdentity = this.identityOf(path)
    return { path, name: stdModuleName(STRING_STD_SPECIFIER), packageName: CLI, error: "" }
  }

  /** The library module with no file that `specifier` names: the gfx page's, or `nish:string`'s. */
  filelessModule(specifier: string): ResolvedModule {
    return specifier === PAGE_GFX_SPECIFIER ? this.pageModule() : this.stringModule()
  }

  /**
   * The module `c:<name>` stands for in `unit` (WP99 S12): the importing
   * package's `nish.cImports` names the header, and `writeCModule` writes the
   * module from it for this target. Each package's names are its own, so two
   * that both import `c:zlib` get a module each, in the importer's package.
   */
  cModule(unit: ModuleUnit, identity: string, specifier: string): ResolvedModule {
    const out: ResolvedModule = { path: "", name: "", packageName: "", error: "" }
    const site = this.cImportSiteOf(unit, identity)
    const name = specifier.slice(C_SCHEME.length)
    if (site !== null && site.refused.length > 0) {
      out.error = site.refused
      return out
    }
    const entry: CImportEntry | null = site?.table.entry(name) ?? null
    if (site === null || entry === null) {
      out.error = `no package.json names \`${specifier}\` for this module${C_IMPORT_UNNAMED}`
      return out
    }
    const path = this.cModulePath(site, name)
    out.path = path
    out.name = path
    out.packageName = site.ownerName
    for (const made of this.cUses) {
      if (made.path === path) {
        return out
      }
    }
    out.error = this.makeCModule(site, entry, path)
    return out
  }

  /** Writes `entry`'s module to `path`, keeps what it links, and answers why it could not. */
  makeCModule(site: CImportSite, entry: CImportEntry, path: string): string {
    const spec = this.cTarget()
    const target = resolveTarget(spec)
    if (target === null) {
      return `\`${spec}\` is no target${C_IMPORT_FAILED}`
    }
    const use = new CImportUse(site, entry, path)
    const why = writeCModule(new CModulePlace(this.cRootDir(), spec, target.triple, this.cRecordRoot), use)
    if (why.length === 0) {
      this.cUses.push(use)
    }
    return why
  }

  /**
   * `nish c-import --sync`: writes the module of every import that the
   * `package.json` in `dir` names, with no program loaded. A refusal is
   * reported at its entry. Answers how many modules were written.
   */
  syncCImports(dir: string): i32 {
    this.siteRoot = dir
    this.rootDirs.push(this.identityOf(dir))
    const site = this.rootCImports(dir)
    if (site === null) {
      return 0
    }
    if (site.refused.length > 0) {
      // What is wrong in the table is reported already; what is wrong in the
      // `link` beside it would be by the build, which reads it again.
      if (!this.sink.hasErrors()) {
        this.sink.report(site.source, 0, 1, site.refused)
      }
      return 0
    }
    let written = 0
    for (const entry of site.table.entries) {
      const why = this.makeCModule(site, entry, this.cModulePath(site, entry.name))
      if (why.length > 0) {
        this.sink.report(site.source, entry.start, entry.end, why)
      } else {
        written = written + 1
      }
    }
    return written
  }

  /** The path of the module `c:<name>` of `site`. */
  cModulePath(site: CImportSite, name: string): string {
    return joinPath([this.cRootDir(), site.cacheDir, `${name}.ts`])
  }

  /** The directory `.nish/` is made in: the root package's, or the entry's own when it has no `package.json`. */
  cRootDir(): string {
    if (this.modules.length === 0) {
      return this.siteRoot
    }
    return this.manifestDirAbove(this.entry().path) ?? this.siteRoot
  }

  /** The `nish.cImports` table that holds for `unit`, or null when no package the build knows holds the module. */
  cImportSiteOf(unit: ModuleUnit, identity: string): CImportSite | null {
    if (this.isLibraryFile(identity)) {
      return this.libraryCImports()
    }
    const dir = this.manifestDirAbove(unit.path)
    const owner = this.dependencyAbove(identity)
    if (owner !== null) {
      // Spelled as the import reached it, so a diagnostic in the manifest names the path a reader knows.
      const spelled = dir !== null && this.identityOf(dir) === owner.dir ? dir : owner.dir
      return this.dependencyCImports(owner.name, spelled, owner.dir)
    }
    return dir !== null && this.rootDirs.indexOf(this.identityOf(dir)) >= 0 ? this.rootCImports(dir) : null
  }

  /** The library's own table, `std/c-imports.json`, which is a `nish.cImports` object by itself. */
  libraryCImports(): CImportSite | null {
    const dir = joinPath([this.libraryRoot(), STD_DIR])
    const path = joinPath([dir, C_IMPORTS_FILE])
    const kept = this.keptCImports(path)
    if (kept !== null) {
      return kept
    }
    const read = readFileSync(path)
    if (read.isErr()) {
      return null
    }
    const source = new SourceFile(path, read.value)
    const site = new CImportSite(source, dir, this.identityOf(dir), CLI, "")
    site.cacheDir = cModuleDir(this.cTarget(), STD_DIR)
    this.cSites.push(site)
    this.readCImportTable(site, source.text.indexOf("{"), source.text.length)
    return site
  }

  /** The table of the root package, whose manifest is in `dir`. */
  rootCImports(dir: string): CImportSite | null {
    const path = joinPath([dir, "package.json"])
    const kept = this.keptCImports(path)
    if (kept !== null) {
      return kept
    }
    const site = this.packageCImports(path, dir, this.identityOf(dir), ROOT_PACKAGE, "")
    if (site !== null) {
      site.cacheDir = cModuleDir(this.cTarget(), "")
    }
    return site
  }

  /**
   * The table of the dependency `name` at the real directory `realDir`, with
   * what the root package grants it. Two copies of one package have a cache
   * directory each: its name ends in a hash of where the copy is.
   */
  dependencyCImports(name: string, dir: string, realDir: string): CImportSite | null {
    const path = joinPath([dir, "package.json"])
    const kept = this.keptCImports(path)
    if (kept !== null) {
      return kept
    }
    const site = this.packageCImports(path, dir, realDir, name, realDir)
    if (site === null) {
      return null
    }
    const prefix = packageSymbolPrefix(name)
    const spelled = prefix.length > 0 ? prefix.slice(0, prefix.length - 1) : "package"
    const place = sha256Hex(this.shownDir(realDir)).slice(0, 8)
    site.cacheDir = cModuleDir(this.cTarget(), `${spelled}-${place}`)
    site.label = this.dependencyLabel(name, realDir)
    this.grantCImports(site, name)
    return site
  }

  /** The `<target>` of a cache directory: `--target` as given, or `host`. */
  cTarget(): string {
    return this.opts.target.length > 0 ? this.opts.target : "host"
  }

  /** The table already read from the manifest at `path`, or null. */
  keptCImports(path: string): CImportSite | null {
    for (const site of this.cSites) {
      if (site.source.path === path) {
        return site
      }
    }
    return null
  }

  /**
   * Reads one package's `nish.cImports`, and the `nish.link` beside it, whose
   * include directories its headers are read with. What is wrong in the
   * manifest is reported there, once, and refuses every import of the table.
   */
  packageCImports(
    path: string,
    dir: string,
    realDir: string,
    ownerName: string,
    ownerDir: string
  ): CImportSite | null {
    const read = readFileSync(path)
    if (read.isErr()) {
      return null
    }
    const source = new SourceFile(path, read.value)
    const site = new CImportSite(source, dir, realDir, ownerName, ownerDir)
    this.cSites.push(site)
    const nish = manifestNish(source.text, PACKAGE_CONDITION)
    if (nish.problem.length > 0) {
      this.sink.report(source, nish.problemStart, nish.problemEnd, `${nish.problem}${C_IMPORT_SHAPE}`)
      site.refused = refusedManifest(path)
      return site
    }
    const link = manifestLink(source.text, nish.linkAt, nish.linkEnd, ownerDir.length === 0)
    site.link = link.own
    if (link.problems.length > 0) {
      site.refused = `\`link\` in ${path} is refused (${link.problems[0].message})${C_IMPORT_FAILED}`
    }
    this.readCImportTable(site, nish.cImportsAt, nish.cImportsEnd)
    return site
  }

  /** Reads the table at `[at, end)` of `site`'s manifest into it, and reports what is wrong with it. */
  readCImportTable(site: CImportSite, at: i32, end: i32): void {
    site.table = manifestCImports(site.source.text, at, end)
    for (const problem of site.table.problems) {
      this.sink.report(site.source, problem.start, problem.end, problem.message)
      site.refused = refusedManifest(site.source.path)
    }
  }

  /**
   * What the root package grants `site`, a dependency found as `name`. A root
   * manifest that cannot be read grants nothing, and neither does one whose
   * `nish.link` is refused anywhere.
   */
  grantCImports(site: CImportSite, name: string): void {
    const root = this.rootManifest()
    if (root === null) {
      return
    }
    const nish = manifestNish(root.text, PACKAGE_CONDITION)
    if (nish.problem.length > 0) {
      return
    }
    const granted = manifestLink(root.text, nish.linkAt, nish.linkEnd, true)
    if (granted.problems.length > 0) {
      site.refused = `\`link\` in ${root.path} is refused (${granted.problems[0].message})${C_IMPORT_FAILED}`
      return
    }
    const self = this
    granted.granteeDirs = granted.grantees.map((grantee) => self.rootPackageDirFor(grantee))
    site.grant = granted.grantFor(name, site.realDir)
  }

  /**
   * The library module `specifier` names in this build: under
   * `--embed-tzdata` the time zone database `std/temporal.ts` imports is the
   * embedded one (`src/features/temporal/tzdata.ts`), and otherwise it is what it says.
   */
  tzdataSpecifier(specifier: string): string {
    return this.opts.embedTzdata > 0 && specifier === TZDATA_SPECIFIER ? TZDATA_EMBEDDED_SPECIFIER : specifier
  }

  /** Whether `found` is the library's embedded time zone database. */
  isTzdataModule(found: ResolvedModule): boolean {
    return found.name === TZDATA_EMBEDDED_MODULE && found.packageName === CLI
  }

  /**
   * Whether an import of `found` waits for `tzdataSettle`: under
   * `--embed-tzdata=named`, the embedded database, until it is loaded.
   */
  tzdataWaits(found: ResolvedModule, identity: string): boolean {
    return this.opts.embedTzdata === 2 && this.isTzdataModule(found) && this.byPath.get(identity, -1) < 0
  }

  /**
   * The text the module at `path` is compiled from: its own, but for the
   * embedded time zone database under `--embed-tzdata`, whose tables are
   * written from `std/temporal-tzdata.zones` in place of the template's empty
   * ones. With `=named` they keep only the zones the program's own modules
   * (every module but the library's) quote. A template or data file that is
   * missing or broken leaves the tables empty, so every zone misses.
   */
  tzdataText(name: string, path: string, text: string): string {
    if (
      this.opts.embedTzdata === 0 ||
      name !== TZDATA_EMBEDDED_MODULE ||
      !isStdModule(this.libraryRoot(), name, path)
    ) {
      return text
    }
    const zonesRead = readFileSync(normalizePath(`${this.libraryRoot()}/${TZDATA_ZONES_MODULE}`))
    if (zonesRead.isErr()) {
      return text
    }
    const zones = zonesRead.value
    const sources: string[] = []
    for (const unit of this.modules) {
      if (!isStdModule(this.libraryRoot(), unit.name, unit.path)) {
        sources.push(unit.source.text)
      }
    }
    const tables = tzdataTablesText(text, zones, this.opts.embedTzdata === 2, sources)
    return tables ?? text
  }

  /**
   * Load the embedded time zone database the imports `tzdataWaits` held
   * back, now that every other module of this load has been read, and bind
   * each waiting import to it. Answers whether it loaded.
   */
  tzdataSettle(): boolean {
    if (this.tzdataWaiting.length === 0) {
      return true
    }
    const found = this.resolveSpecifier(this.workingDir, TZDATA_SPECIFIER)
    const ok = found.error.length === 0 && this.discover(found.path, found.name, found.packageName)
    const at = ok ? this.byPath.get(this.identityOf(found.path), -1) : -1
    let k = 0
    while (k < this.tzdataWaiting.length && k < this.tzdataWaitingSpecifiers.length) {
      if (at >= 0) {
        this.tzdataWaiting[k].resolved.set(this.tzdataWaitingSpecifiers[k], at)
      }
      k = k + 1
    }
    this.tzdataWaiting = []
    this.tzdataWaitingSpecifiers = []
    return ok && at >= 0
  }

  /**
   * Records that `native` and its twin `twin`, for the target `twinTarget`
   * (`wasm32`, `x86_64-w64-windows-gnu` or `macOS`), are a pair, of which this build
   * picked `picked`.
   */
  recordTwin(picked: string, native: string, twin: string, twinTarget: string): void {
    let k = 0
    while (k < this.twinPicked.length) {
      if (this.twinPicked[k] === picked && this.twinOthers[k] === twin) {
        return
      }
      k = k + 1
    }
    this.twinPicked.push(picked)
    this.twinNatives.push(native)
    this.twinOthers.push(twin)
    this.twinTargets.push(twinTarget)
  }

  /**
   * NL3063's sentence for the module at `picked` when it has a twin whose
   * exports differ, else `""`. Asked once per module, by the first import that
   * reaches it, so a pair is reported once however many modules import it. A
   * file that cannot be read is not compared: the build that picks it reports
   * that it is missing.
   */
  twinMismatchOf(picked: string): string {
    if (this.twinsCompared.has(picked)) {
      return ""
    }
    this.twinsCompared.add(picked)
    let k = 0
    while (
      k < this.twinPicked.length &&
      k < this.twinNatives.length &&
      k < this.twinOthers.length &&
      k < this.twinTargets.length
    ) {
      if (this.twinPicked[k] === picked) {
        const nativePath = this.twinNatives[k]
        const twinPath = this.twinOthers[k]
        const nativeRead = readFileSync(nativePath)
        const twinRead = readFileSync(twinPath)
        if (nativeRead.isOk() && twinRead.isOk()) {
          const detail = twinMismatch(nativePath, nativeRead.value, twinPath, twinRead.value)
          if (detail.length > 0) {
            const target = this.twinTargets[k]
            return `\`${twinPath}\` is the ${target} twin of \`${nativePath}\` and must export the same names with the same signatures, because a ${target} build compiles it in its place: ${detail}`
          }
        }
      }
      k = k + 1
    }
    return ""
  }

  /**
   * `real`, the real directory of `dir`, when a link is in the way of `dir`,
   * spelled as `dir` was: relative to the working directory when it was
   * relative. Null when `dir` is reached through no link.
   */
  linkedDir(dir: string, real: string): string | null {
    if (this.workingDir.length === 0 || real === resolvePath(this.workingDir, dir)) {
      return null
    }
    return dir.startsWith("/") ? real : relativePath(this.workingDir, real)
  }

  /**
   * The directory the imports of the module at `path` are resolved from: the
   * one it is spelled in, except that a package reached through a link is its
   * real directory, as `resolveBareSpecifier` has it. So one package's imports
   * find the same files whether it was reached by name or by a path first. A
   * link inside a package, to a file or to a directory that is no package,
   * stays as it is spelled.
   */
  importDir(path: string): string {
    const dir = dirname(normalizePath(path))
    if (this.linkedDir(dir, this.identityOf(dir)) === null) {
      return dirname(path)
    }
    for (const found of [this.manifestDirAbove(path) ?? "", packageDirOf(dir)]) {
      if (found.length > 0 && found !== this.siteRoot && (dir === found || dir.startsWith(`${found}/`))) {
        const real = this.linkedDir(found, this.identityOf(found))
        if (real !== null) {
          return normalizePath(`${real}${dir.substring(found.length)}`)
        }
      }
    }
    return dirname(path)
  }

  /**
   * The file one import specifier names, and the package it puts that file in.
   *
   * Four forms, in the order they are recognised: `nish:x` is a builtin and
   * never reaches here; `nish/x` is the standard library beside this compiler
   * and is package `nish` wherever it was installed; `./x` and `../x` are
   * files, and say nothing about a package; anything else is a bare specifier
   * and is a package (WP21 S2).
   */
  resolveSpecifier(dir: string, specifier: string): ResolvedModule {
    if (isNishSourceModule(specifier)) {
      // `nish:secret` and `nish:region` are builtin modules with source behind
      // them (`src/checker/nish-modules.ts`): the library's `std/secret.ts` or
      // `std/region.ts`, in package `nish`, which is what their rules
      // (`src/features/secret/secret.ts`, `src/features/region/check.ts`) recognise them by.
      const root = this.opts.packageRoot.length > 0 ? this.opts.packageRoot : "."
      const std = specifier === REGION_SPECIFIER ? REGION_STD_SPECIFIER : SECRET_STD_SPECIFIER
      const sourceModule: ResolvedModule = {
        path: stdModulePath(root, std),
        name: stdModuleName(std),
        packageName: CLI,
        error: "",
      }
      return sourceModule
    }
    if (specifier === REGION_STD_SPECIFIER) {
      const spelled: ResolvedModule = {
        path: "",
        name: "",
        packageName: "",
        error: `\`${REGION_STD_SPECIFIER}\` is the builtin module \`${REGION_SPECIFIER}\`: import \`Region\`, \`region\`, \`regionWith\`, \`child\`, \`childWith\`, \`enter\`, \`enterWith\` and \`free\` from \`${REGION_SPECIFIER}\``,
      }
      return spelled
    }
    if (specifier === STRING_STD_SPECIFIER) {
      const spelled: ResolvedModule = {
        path: "",
        name: "",
        packageName: "",
        error: `\`${STRING_STD_SPECIFIER}\` is the builtin module \`${STRING_SPECIFIER}\`: import \`Builder\` and \`builder\` from \`${STRING_SPECIFIER}\``,
      }
      return spelled
    }
    if (specifier === SECRET_STD_SPECIFIER) {
      // One spelling for one module: the rules are the builtin module's, so it
      // is imported by the builtin module's name.
      const spelled: ResolvedModule = {
        path: "",
        name: "",
        packageName: "",
        error: `\`${SECRET_STD_SPECIFIER}\` is the builtin module \`${SECRET_SPECIFIER}\`: import \`Secret\`, \`secret\`, \`expose\`, \`exposeWith\` and \`wipe\` from \`${SECRET_SPECIFIER}\``,
      }
      return spelled
    }
    if (specifier.startsWith(STD_PREFIX)) {
      const name = specifier.substring(STD_PREFIX.length)
      if (name.length > 0 && !isStdModuleName(name)) {
        // Refused before it is resolved, because what is wrong with it is the
        // name rather than the file: a specifier that climbs out of the package
        // is named by where that package happens to sit, so the same program
        // would carry a different `; ModuleID` under every install (§A7).
        const escaped: ResolvedModule = {
          path: "",
          name: "",
          packageName: "",
          error: `Module \`${specifier}\` climbs out of the standard library; a \`${STD_PREFIX}\` specifier names a module inside it, so no segment may be empty or begin with a \`.\``,
        }
        return escaped
      }
      // Two strings, deliberately: the path says where the file is on *this*
      // install and the name says where the module is in the package, and only
      // the second one reaches the IR (§A7's third bullet).
      //
      // A driver that never looked for its package — the `--emit-checked`
      // dump entries the stage1 oracles build (`src/dump/checked.ts`) — is
      // answered from the working directory. Without it `/std/<name>.ts` was
      // asked for, and a corpus program importing the library could not be
      // dumped at all. `compile.ts` always hands over a root, so the command
      // never reaches this: a `std/` in whatever directory it was started in
      // is not the library (docs/security/cli.md, CLI-2).
      //
      // A library module with a `<name>.wasm32.ts` beside it is a pair, and a
      // wasm build compiles the twin in its place (WP89 S6); one with a
      // `<name>.windows.ts` is a pair the same way for an
      // `x86_64-w64-windows-gnu` build (WP79 S4), and one with a
      // `<name>.darwin.ts` for a macOS build (WP75 S2). Every build records each
      // pair it meets, so each compares the two files' exports.
      const nativePath = stdModulePath(this.libraryRoot(), this.tzdataSpecifier(specifier))
      const nativeName = stdModuleName(this.tzdataSpecifier(specifier))
      const wasmPath = wasmTwinOf(nativePath)
      const windowsPath = windowsTwinOf(nativePath)
      const wasm = isWasmBuild(this.opts)
      const windows = this.opts.target === WINDOWS_TRIPLE
      const wasmPaired = hasFile(wasmPath)
      const windowsPaired = hasFile(windowsPath)
      const darwinPath = darwinTwinOf(nativePath)
      const darwinPaired = hasFile(darwinPath)
      let path = nativePath
      let moduleName = nativeName
      if (wasmPaired && wasm) {
        path = wasmPath
        moduleName = wasmTwinOf(nativeName)
      } else if (windowsPaired && windows) {
        path = windowsPath
        moduleName = windowsTwinOf(nativeName)
      } else if (darwinPaired && isDarwinBuild(this.opts)) {
        path = darwinPath
        moduleName = darwinTwinOf(nativeName)
      }
      if (wasmPaired) {
        this.recordTwin(path, nativePath, wasmPath, "wasm32")
      }
      if (windowsPaired) {
        this.recordTwin(path, nativePath, windowsPath, WINDOWS_TRIPLE)
      }
      if (darwinPaired) {
        this.recordTwin(path, nativePath, darwinPath, "macOS")
      }
      const std: ResolvedModule = {
        path: path,
        name: moduleName,
        packageName: CLI,
        error: "",
      }
      return std
    }
    if (specifier.startsWith("./") || specifier.startsWith("../")) {
      const resolvedPath = resolveModule(dir, specifier)
      const relative: ResolvedModule = {
        path: resolvedPath,
        name: resolvedPath,
        packageName: "",
        error: "",
      }
      return relative
    }
    return this.resolveBareSpecifier(dir, specifier)
  }

  /**
   * `import { blake3 } from "@scope/hash"` (WP21 S2, `docs/wp21-packages.md`
   * §5b, §6).
   *
   * Node's algorithm, and deliberately not a resolver of our own: npm already
   * owns the registry, the lockfile and the layout. What is ours is the
   * condition — `nish`, or its mode-qualified spelling — and reading the
   * `exports` map here rather than delegating is what makes a package that
   * offers no Nish source fail saying so, which a resolver that only answers
   * "unresolved" could never do.
   *
   * The package is **stated** here rather than read back off the resolved path:
   * this is the code that found the manifest, so it is the code that knows
   * which package the file is in.
   */
  resolveBareSpecifier(dir: string, specifier: string): ResolvedModule {
    const failed: ResolvedModule = { path: "", name: "", packageName: "", error: "" }
    const parsed = parseBareSpecifier(specifier)
    if (parsed === null) {
      // Pass 1 refuses a specifier that is neither relative nor a package name,
      // so reaching here with one is a broken invariant rather than a user
      // error. The sink is not the place for it and neither is a panic in a
      // resolver, so it answers the same "cannot find" the caller reports.
      failed.error = `Cannot find package \`${specifier}\`; no \`${PACKAGE_ROOT_SEGMENT}\` directory above the importing module has it`
      return failed
    }
    const foundDir = this.findPackageDir(dir, parsed.name)
    if (foundDir === null) {
      failed.error = `Cannot find package \`${parsed.name}\`; no \`${PACKAGE_ROOT_SEGMENT}\` directory above the importing module has it`
      return failed
    }
    // A package is its real directory, as it is to Node's resolver, so one
    // package reached through links (pnpm's layout) is one package, and its
    // own dependencies are looked for beside where it really is. The spelling
    // the walk found is kept unless a link is in the way, so a program with no
    // links names every module as before; through a link the real directory
    // is spelled the way the walk was, relative to the working directory when
    // that was relative, so a name never carries where the checkout sits.
    const identity = this.identityOf(foundDir)
    const packageDir = this.linkedDir(foundDir, identity) ?? foundDir
    const manifestPath = joinPath([packageDir, "package.json"])
    const mode = this.opts.numberMode === NUMBER_MODE_F64 ? "f64" : "i32"
    const otherMode = mode === "f64" ? "i32" : "f64"
    // `findPackageDir` only answers a directory whose manifest it could read, so
    // an `Err` here is a file that vanished between the two reads. It takes the
    // same route as a manifest with nothing in it for us, which is the honest
    // answer: this compiler found no Nish entry point in that package.
    const manifest = readFileSync(manifestPath)
    const text = manifest.unwrapOr("")
    // One package name at two real directories is two copies of it (npm's
    // duplicates, or §7's diamond), and a program compiles one copy of a
    // package: refused in words, where it used to be refused by accident as a
    // symbol clash between the copies.
    const version = manifestVersion(text)
    const seen = this.packageIndex.get(parsed.name, -1)
    if (seen < 0) {
      this.packageIndex.set(parsed.name, this.packageCopies.length)
      this.packageCopies.push(new PackageCopy(parsed.name, foundDir, identity, version))
    } else if (this.packageCopies[seen].realDir !== identity) {
      const first = this.packageCopies[seen]
      failed.error = `Package \`${parsed.name}\` is at two places, ${first.dir} (${describeVersion(first.version)}) and ${foundDir} (${describeVersion(version)}): ${LANGUAGE} compiles one copy of a package per program, so every import of it has to reach the same directory`
      return failed
    }
    // The floor is checked before the entry point, and whether or not there is
    // one: a package that names a newer compiler has said this one should not
    // be trusted with its source, and a file that happens to resolve does not
    // change that (`docs/wp21-packages.md` §6).
    const engine = manifestEngineCheck(text, PACKAGE_CONDITION, VERSION)
    if (engine === EngineFloor.TooOld) {
      failed.error = `Package \`${parsed.name}\` needs a newer compiler: its \`engines.${PACKAGE_CONDITION}\` asks for \`${manifestEngineRange(text, PACKAGE_CONDITION)}\` and this is ${CLI} ${VERSION}`
      return failed
    }
    if (engine === EngineFloor.Unreadable) {
      failed.error = `Package \`${parsed.name}\` declares \`engines.${PACKAGE_CONDITION}\` as \`${manifestEngineRange(text, PACKAGE_CONDITION)}\`, which is not a range this compiler reads: the one it accepts is a floor, \`>=X.Y.Z\` or \`>=X.Y\``
      return failed
    }
    const ceiling = this.compatCeiling(parsed.name, specifier, text)
    if (ceiling.length > 0) {
      failed.error = ceiling
      return failed
    }
    const targeted = isWasmBuild(this.opts) ? WASM_PACKAGE_CONDITION : ""
    const entry = nishExportEntry(
      text,
      parsed.subpath,
      targeted,
      packageConditionFor(mode),
      PACKAGE_CONDITION,
      packageConditionFor(otherMode)
    )
    if (entry.status !== MANIFEST_FOUND) {
      // Each cause is named in its own words and carries its own code, which is
      // §6's point: a bare import that fails at the package boundary should say
      // what is missing, not read like a module-not-found the consumer typed.
      //
      // A manifest that is not JSON comes first, because the narrow scan stops
      // at the break and everything it did not see — a condition after it, or
      // the whole `exports` — makes each answer below a guess about text it
      // never read. It is only asked once resolution has failed: a manifest the
      // scan got a file out of compiles, as it did under S2. A manifest that
      // vanished between the two reads is not malformed, only gone, and takes
      // the general answer at the bottom.
      const brokenAt = manifest.isErr() ? -1 : manifestMalformedAt(text)
      if (brokenAt >= 0) {
        failed.error = `Package \`${parsed.name}\` has a malformed manifest: ${manifestPath}:${lineOf(text, brokenAt)}:${columnOf(text, brokenAt)} is not well-formed JSON, so this compiler could not read an entry point out of it`
        return failed
      }
      if (entry.status === MANIFEST_OTHER_MODE) {
        failed.error = `Package \`${parsed.name}\` supports ${LANGUAGE} in ${otherMode} mode only: its \`exports\` offers \`${packageConditionFor(otherMode)}\` for \`${parsed.subpath}\` and neither \`${packageConditionFor(mode)}\` nor \`${PACKAGE_CONDITION}\`, and this program is compiling in ${mode} (\`--number-mode ${mode}\`)`
        return failed
      }
      // The second clause keeps S2's sentence and adds the cause, so the
      // message a reader of S2 learned still matches: it says what this
      // compiler came away with, then why.
      if (entry.status === MANIFEST_NOT_NISH) {
        failed.error = `Package \`${parsed.name}\` has no ${LANGUAGE} entry point: its \`exports\` gave this compiler no file to compile for \`${parsed.subpath}\`, because that entry declares none of the conditions this compiler compiles source from (\`${PACKAGE_CONDITION}\`, \`${packageConditionFor(mode)}\`, \`${packageConditionFor(otherMode)}\`${targeted.length > 0 ? `, \`${targeted}\`` : ""})`
        return failed
      }
      // What is left: no `exports` at all, no key for this subpath, or a value
      // `manifest.ts` does not follow. The second clause says what this
      // compiler came away with rather than what the package declares, because
      // the mode-qualified condition outranks the plain one (§10a): a manifest
      // whose `nish-i32` names something that is not a file never reaches its
      // perfectly good `nish` row, and a sentence about what the `exports`
      // declares would send its author to a line that is correct.
      failed.error = `Package \`${parsed.name}\` has no ${LANGUAGE} entry point: its \`exports\` gave this compiler no file to compile for \`${parsed.subpath}\``
      return failed
    }
    const target = entry.target
    // The manifest may name a file that is not there, which is the package's
    // own mistake and not the consumer's — but it is still a module that could
    // not be found, so the caller reports it as one.
    //
    // The name is the path, unlike the standard library's: the walk that found
    // this package started at the importing module's own name and never left
    // the program being compiled, so the answer already says as much about the
    // compiler's install as the importer's own name does, which is nothing
    // (§A7's third bullet is about the compiler's package root, and this walk
    // does not use it). Through a link it is under the real directory, spelled
    // as above.
    const resolvedPath = joinPath([packageDir, target])
    // The entry the other build takes, so a package whose `nish-wasm32` file
    // and native file differ is a pair both builds compare (WP89 S6).
    const partner = nishExportEntry(
      text,
      parsed.subpath,
      targeted.length > 0 ? "" : WASM_PACKAGE_CONDITION,
      packageConditionFor(mode),
      PACKAGE_CONDITION,
      packageConditionFor(otherMode)
    )
    if (partner.status === MANIFEST_FOUND && partner.target !== target) {
      const partnerPath = joinPath([packageDir, partner.target])
      const wasmPicked = targeted.length > 0
      this.recordTwin(
        resolvedPath,
        wasmPicked ? partnerPath : resolvedPath,
        wasmPicked ? resolvedPath : partnerPath,
        "wasm32"
      )
    }
    const resolved: ResolvedModule = {
      path: resolvedPath,
      name: resolvedPath,
      packageName: parsed.name,
      error: "",
    }
    return resolved
  }

  /**
   * The directory of package `name` as Node would find it: `node_modules/<name>`
   * with a `package.json` in it, in `from` or in any directory above it.
   *
   * A directory whose last segment is already `node_modules` is stepped over
   * rather than searched, which is Node's rule and stops
   * `node_modules/node_modules/<name>` from ever being looked for.
   *
   * The walk has to reach every directory stage0 reaches, because a program
   * one compiler resolves and the other does not is a program that compiles
   * with one compiler and not the other. Both walks are driven by the importing
   * module's *name*, the one string both compilers hold for it (WP19 §A3); here
   * that name is usually relative — `nish main.ts` run in `proj/src` gives `.`
   * — so above `.` the walk is spelled with `..` rather than computed by
   * `dirname` (`parentDirectory`), and `proj/node_modules` beside
   * `proj/src/main.ts`, which is the ordinary npm layout, is found by both.
   */
  findPackageDir(from: string, name: string): string | null {
    // Normalised first so that the `..` segments a relative walk produces are
    // the only ones in the path, which is what `parentDirectory` reads.
    let dir = normalizePath(from)
    let steps = 0
    let searching = true
    // `steps` never passes the limit: the pass that reaches it stops the walk.
    while (searching && steps <= PACKAGE_WALK_LIMIT) {
      if (basename(dir) !== PACKAGE_ROOT_SEGMENT) {
        const candidate = joinPath([dir, PACKAGE_ROOT_SEGMENT, name])
        if (readFileSync(joinPath([candidate, "package.json"])).isOk()) {
          return candidate
        }
      }
      const parent = parentDirectory(dir)
      if (parent.length === 0 || steps >= PACKAGE_WALK_LIMIT) {
        searching = false
      } else {
        dir = parent
        steps = steps + 1
      }
    }
    return null
  }

  /**
   * Marks the functions a build that describes its exports hands a host
   * (`FunctionSig.described`): the root package's own, outside a host module,
   * as `externalFunctions` in `src/interop/abi.ts` lists them, generic
   * instances included. After every instantiation is drained and before
   * anything asks a signature its `Result` ABI, so its callers, its body and
   * every `declare` of it agree. The marking may name more than the listing
   * (an `internal` or handle-naming function), which only keeps the pointer
   * where nothing needed it; a std or dependency function is never marked, so
   * its all-scalar `Result` crosses by value in a wasi, N-API or
   * `--emit-header` build as in any other.
   */
  private markHostDescribed(): void {
    for (const unit of this.modules) {
      const program = unit.checker.program
      if (unit.packageName !== ROOT_PACKAGE || program.source.host) {
        continue
      }
      for (const sig of program.functions) {
        if (sig.definedIn(program.source) && !sig.foreign()) {
          sig.described = true
        }
      }
    }
  }

  /**
   * Passes 1b and 2 over every module. Each phase runs to completion over
   * every module and then the errors are answered together: a broken signature
   * never reaches body checking and a broken body never reaches the emitter.
   */
  check(): boolean {
    if (this.sink.hasErrors()) {
      return false // pass 1 and module resolution ran during load
    }
    this.reportHostRefusals()
    if (this.sink.hasErrors()) {
      return false
    }
    // Before anything records: a `noPanic` list turns the recording on.
    const manifest = this.rootManifest()
    const nish = this.readRootNish(manifest)
    this.readNoPanic(manifest, nish)
    this.readCapabilityPolicy(manifest, nish)
    this.readCompat(manifest, nish)
    this.readNetRings(manifest, nish)
    this.rejectCollectionsClash()
    if (this.sink.hasErrors()) {
      return false
    }
    // Every module's context, entry first: before any import is bound, because
    // a clashing private function takes its module-qualified symbol here and an
    // importer copies the symbol it finds, and before any template is
    // instantiated, because its instantiations are named by the same rule.
    const peers: CheckContext[] = []
    for (const unit of this.modules) {
      peers.push(unit.checker.ctx)
    }
    const sharedNames = sharedFunctionNames(peers)
    for (const unit of this.modules) {
      unit.checker.ctx.peers = peers
      unit.checker.ctx.sharedNames = sharedNames
    }
    this.qualifyClashingSymbols(peers)
    for (const unit of this.modules) {
      const targets: CheckedProgram[] = []
      for (const imp of unit.checker.program.imports) {
        // A builtin module has no file behind it, so there is nothing to look
        // up; the entry keeps the array the same length as `imports` and
        // `bindImport` routes on the specifier before it reads one.
        const index = isBuiltinSpecifier(imp.specifier) ? -1 : unit.resolved.get(imp.specifier, -1)
        targets.push(index < 0 ? unit.checker.program : this.modules[index].checker.program)
      }
      this.table.viewer = unit.source.path
      unit.checker.bindImports(targets)
    }
    const reader = this.stores
    if (reader !== null) {
      this.hideStores(reader)
    }
    this.table.viewer = ""
    this.warnUnsafeImports()
    this.warnBareNumbers()
    // WP18 G7: `Box<i32>` in a signature annotation, where `Box` is imported.
    // Pass 1 could only write the request down — it runs before any import but
    // an enum or an alias is bound — and it is made here, once every module
    // can answer one and can resolve its own imports while doing so.
    for (const unit of this.modules) {
      this.table.viewer = unit.source.path
      unit.checker.makeDeferredInstantiations()
    }
    this.table.viewer = ""
    // WP50 §5.1: a generic class implementing an imported interface, which
    // pass 1 could not resolve, before the constants fold and storage reads it.
    for (const unit of this.modules) {
      this.table.viewer = unit.source.path
      unit.checker.markBoundImplements()
    }
    this.table.viewer = ""
    // A typed JSON class's `rest` field names `JsonRaw` and the global `Map`,
    // which resolve only now.
    for (const unit of this.modules) {
      this.table.viewer = unit.source.path
      unit.checker.checkJsonRests()
    }
    this.table.viewer = ""
    // After every module is bound, so a struct reached through a chain of
    // modules does not depend on the order they were bound in.
    const clashed = new StringSet()
    const declared = this.declaredStructs(clashed)
    for (const unit of this.modules) {
      unit.checker.closeReachableStructs(declared)
    }
    // A `new` field initializer may name an imported class, and a loop of
    // them may pass through one.
    for (const unit of this.modules) {
      this.table.viewer = unit.source.path
      unit.checker.resolveInitializers()
    }
    this.table.viewer = ""
    const cycles = new StringSet()
    for (const unit of this.modules) {
      unit.checker.checkInitializerCycles(cycles)
    }
    this.rejectSymbolClashes(clashed)
    if (this.sink.hasErrors()) {
      return false
    }
    this.nameStorage()
    // `process.argv` is legal anywhere in a program that has an entry point, so
    // every module needs to know whether the entry declares `main` before its
    // bodies are checked.
    const hasMain = this.entry().checker.program.entryMain !== null
    for (const unit of this.modules) {
      unit.checker.ctx.entryHasMain = hasMain
    }
    // Constants fold once every module has its signatures, because an
    // initialiser may name a constant imported from a module checked later.
    for (const unit of this.modules) {
      this.table.viewer = unit.source.path
      unit.checker.foldConstants()
    }
    this.table.viewer = ""
    // The window, fault and caller contracts (#2296) before any body: bounds reads them at each call.
    const contracted: CheckedProgram[] = []
    for (const unit of this.modules) {
      contracted.push(unit.checker.program)
    }
    noteWindowContracts(contracted, this.table)
    noteFaultContracts(contracted)
    noteCallerContracts(contracted, this.table)
    for (const unit of this.modules) {
      this.table.viewer = unit.source.path
      unit.checker.checkBodies()
    }
    this.table.viewer = ""
    if (this.sink.hasErrors()) {
      return false
    }
    // Pass 3 (WP18): every instantiation the bodies asked for, to a fixed
    // point. Per module in load order, because an instantiation is checked by
    // the module that declares its template, in that module's scope.
    //
    // The sweep repeats because G7 let a request cross a module boundary in
    // either direction: draining one module's queue checks bodies that ask
    // other modules for instantiations, including modules already drained this
    // sweep, and those bodies ask in turn. It ends because the set of
    // (template, tuple) pairs only grows and the caps in `src/checker/generics.ts`
    // bound it.
    let working = true
    while (working) {
      working = false
      for (const unit of this.modules) {
        this.table.viewer = unit.source.path
        if (unit.checker.drainInstantiations()) {
          working = true
        }
      }
    }
    this.dropUnusedCase()
    for (const unit of this.modules) {
      this.table.viewer = unit.source.path
      unit.checker.checkCPtrParams()
    }
    this.table.viewer = ""
    // Once every instantiation is drained, so a generic function's or
    // class's instance, which `externalFunctions` lists like any function,
    // is marked too; nothing asks a `Result` ABI before the facts below.
    this.markHostDescribed()
    // WP50 §5.1: every storage element again, now that every implementer is
    // known, so none that gained one after the fold is laid out as pointers.
    const stores = this.stores
    if (stores !== null) {
      recheckStores(stores)
    }
    for (const unit of this.modules) {
      if (!this.isStoreBridge(unit)) {
        unit.checker.recheckStorage()
      }
    }
    this.rejectRootWithArenas()
    this.rejectRootInShim()
    this.rejectRootInWasiLoader()
    this.rejectOverloadsInInterop()
    this.rejectInstantiatedStructClashes()
    if (this.sink.hasErrors()) {
      return false
    }
    this.rejectAsync()
    if (this.sink.hasErrors()) {
      return false
    }
    // A call to a rest parameter gathers its trailing arguments into an array
    // node while it is checked (`gatherRest`), and a field initializer that is
    // not a literal becomes a statement of its constructor
    // (`lowerFieldInitializers`), so the links are taken again.
    // A generic body is checked from the module that instantiates it, so one
    // such module relinks every module.
    let gathered = false
    for (const unit of this.modules) {
      gathered = gathered || unit.checker.program.gathered
      // WP51 stage 2: the nodes the checker numbered after the parser's.
      const none: Node | null = null
      unit.nodeCount = unit.checker.program.nodeCount
      while (unit.parents.parents.length < unit.nodeCount) {
        unit.parents.parents.push(none)
      }
    }
    if (gathered) {
      for (const unit of this.modules) {
        unit.parents.link(unit.file)
      }
    }
    // WP51 §2.3: every body is checked, so each call through a function
    // reference gets the dispatcher of the set its callee's place can hold.
    const refModules: RefModule[] = []
    for (const unit of this.modules) {
      refModules.push(
        new RefModule(unit.checker.program, unit.checker.ctx, unit.file, unit.parents, unit.nodeCount)
      )
    }
    if (resolveReferences(this.table, refModules)) {
      let r = 0
      while (r < refModules.length) {
        this.modules[r].nodeCount = refModules[r].nodeCount
        r = r + 1
      }
      if (this.sink.hasErrors()) {
        return false
      }
    }
    // WP93 S4: a closure's width is the most captures any arrow stored as its
    // type carries, known only now every body is checked, so a class with a
    // field of that type is laid out again.
    // The first compare of a closure type is refused; one is enough to stop.
    if (this.table.anyClosure()) {
      let unitAt = -1
      let compareAt = -1
      let u = 0
      while (u < this.modules.length) {
        const program = this.modules[u].checker.program
        for (const info of program.structList) {
          computeLayout(this.modules[u].checker.ctx, info)
        }
        let c = 0
        while (unitAt < 0 && c < program.referenceCompares.length) {
          if (this.table.fnRefWidth(program.referenceCompareTypes[c]) > 0) {
            unitAt = u
            compareAt = c
          }
          c = c + 1
        }
        u = u + 1
      }
      if (unitAt >= 0) {
        const program = this.modules[unitAt].checker.program
        const node = program.referenceCompares[compareAt]
        const shown = this.table.typeName(program.referenceCompareTypes[compareAt])
        this.sink.report(program.source, node.start, node.end, closureCompareMessage(node.text, shown))
        return false
      }
    }
    // WP53 §4: the handle rules read the checked tables, so they run once
    // every body, every instance's included, has checked clean.
    // The first pass settles each class's closes, which the second reads for
    // a class another module declares.
    for (const unit of this.modules) {
      const program = unit.checker.program
      for (const finding of handleDisposes(program, this.table)) {
        this.sink.report(program.source, finding.node.start, finding.node.end, finding.message)
      }
    }
    for (const unit of this.modules) {
      const program = unit.checker.program
      for (const finding of handleFindings(program, this.table)) {
        this.sink.report(program.source, finding.node.start, finding.node.end, finding.message)
      }
    }
    // WP99 D10: which handle closes first reads what the two passes settled, so
    // it is asked only of handles that are already confined.
    if (!this.sink.hasErrors()) {
      for (const unit of this.modules) {
        const program = unit.checker.program
        for (const finding of handleTies(program, this.table)) {
          this.sink.report(program.source, finding.node.start, finding.node.end, finding.message)
        }
      }
    }
    this.rejectWideSpreads()
    if (this.sink.hasErrors()) {
      return false
    }
    // #610, #618: every body is checked, so a function's diagnostics are
    // reported and its instantiations keyed; it takes its link symbol now, and
    // a function whose symbol is its ABI and is reserved to C is refused.
    const checked: CheckedProgram[] = []
    for (const unit of this.modules) {
      checked.push(unit.checker.program)
    }
    spellCSymbolsApart(checked, this.opts.strictExports)
    this.rejectForeignShadows()
    refuseCGlobals(checked, this.table, this.opts.strictExports, this.opts.threads, this.sink)
    if (this.sink.hasErrors()) {
      return false
    }
    this.rejectCLibrarySymbols()
    if (this.sink.hasErrors()) {
      return false
    }
    // WP15 §2.4: what every call site proves for its callee's parameters. It
    // needs every body checked, instantiations included, and the attribute
    // analysis below reads the proofs it adds.
    // Which of them a host may also call is the build's to say (`hostVisible`).
    const contexts: CheckContext[] = []
    const programs: CheckedProgram[] = []
    for (const unit of this.modules) {
      contexts.push(unit.checker.ctx)
      programs.push(unit.checker.program)
    }
    const mode = buildModeOf(this.opts, programs)
    // WP51 §5.2: no function reference crosses into code this compiler did not see.
    refuseHostReferences(contexts, mode)
    if (this.sink.hasErrors()) {
      return false
    }
    // Which array fields live inside their objects (`src/analysis/inline-arrays.ts`).
    // Every body has to be checked to know, and everything after this reads
    // the layout it settles: the ranges, the attribute facts, the emitter.
    // `--no-elision` lays nothing inline, proves no call site and takes back
    // what the check proved, before anything reads it (`Options.noElision`).
    if (this.opts.noElision) {
      for (const program of programs) {
        forgetProofs(program)
      }
    } else {
      layoutInlineArrays(contexts, mode)
      proveCallSiteRanges(contexts, mode, this.opts.rangeReference)
    }
    // WP48 stage 3: the classes the compact-class rule picks, decided once
    // every body is checked (test 4 reads them) and before anything reads
    // a layout or `StructInfo.compact`: the attribute facts, escape, the emitter.
    this.settleCompactClasses()
    this.factsSettled = true
    this.reportArenaLoops()
    this.reportContractBreaks()
    this.reportUnboundedPasses()
    this.dropBridgeWarnings()
    this.denyRetention()
    this.checkParallel()
    this.keyEnumsBySymbol()
    if (this.sink.hasErrors()) {
      return false
    }
    // Every panic site, settled once the proofs above are committed and the
    // fixpoint `reportArenaLoops` paid for has its call graph (`src/analysis/panics.ts`).
    if (this.opts.recordsPanics()) {
      const facts = this.analyze()
      resolvePanicSites(this.analysisUnits, facts, this.opts.strictExports, this.opts.denyMisuse)
      this.denyPanicSites(facts)
      if (this.sink.hasErrors()) {
        return false
      }
    }
    this.refuseCapabilities()
    this.refuseDependencyCapabilities()
    this.refuseNarrowGrants()
    this.refuseHostlessBuiltins()
    this.refuseTargetBuiltins()
    if (this.sink.hasErrors()) {
      return false
    }
    this.checkCapabilityLock()
    if (this.sink.hasErrors()) {
      return false
    }
    this.reportHygiene()
    if (this.sink.hasErrors()) {
      return false
    }
    if (this.opts.warnPortability) {
      this.reportPortability()
    }
    this.dropBridgeWarnings()
    return true
  }

  /**
   * Forget every warning about the module `addStoreBridge` wrote: the reader
   * never sees that text and cannot change it. Asked before `denyRetention`,
   * which would make errors of some, and again once the last rule has run.
   */
  dropBridgeWarnings(): void {
    const bridge = this.storeBridge
    if (bridge === null) {
      return
    }
    const source = bridge.source
    const sink = this.sink
    sink.warnings = sink.warnings.filter((warning) => warning.source !== source)
    sink.portability = sink.portability.filter((warning) => warning.source !== source)
    sink.deprecations = sink.deprecations.filter((warning) => warning.source !== source)
  }

  /**
   * Report what `src/checker/hygiene.ts` held back — an unread local, a `let` never
   * reassigned, `x = x`, `a === a`, a statement with no effect — now that
   * every other rule has passed, so a program that is wrong in a deeper way is
   * told that first. The program's own package and the standard library are
   * held to them; a dependency's findings are its author's, as Rust caps the
   * lints of a crate it did not build from the workspace.
   */
  reportHygiene(): void {
    for (const unit of this.modules) {
      if (unit.packageName !== ROOT_PACKAGE && unit.packageName !== CLI) {
        continue
      }
      for (const finding of unit.checker.ctx.hygiene) {
        this.sink.add(finding)
      }
    }
  }

  /**
   * Settle the no-panic scope: every module of the root package unless
   * `--allow-panics` relaxes it, and each module the root package's
   * `"nish".noPanic` names, which the flag does not relax. The manifest is the `package.json` nearest above the entry, and an
   * entry is a path relative to it. One that names no module of the program is
   * refused where it is written (NL3031): a typo would otherwise leave the
   * module it meant outside the scope, and the build would say nothing.
   */
  readNoPanic(source: SourceFile | null, nish: NishManifest | null): void {
    this.panicScope = []
    this.panicListed = []
    for (const unit of this.modules) {
      this.panicScope.push(this.opts.denyPanics && unit.packageName === ROOT_PACKAGE)
      this.panicListed.push(false)
    }
    if (source === null || nish === null) {
      return
    }
    const dir = dirname(source.path)
    const list = manifestNoPanic(source.text, nish.noPanicAt)
    let k = 0
    while (k < list.entries.length) {
      const entry = list.entries[k]
      const at = this.byPath.get(this.identityOf(joinPath([dir, entry])), -1)
      if (at >= 0 && at < this.panicScope.length) {
        this.panicScope[at] = true
        this.panicListed[at] = true
        this.opts.noPanicListed = true
      } else {
        this.sink.report(
          source,
          list.offsets[k],
          k < list.ends.length ? list.ends[k] : list.offsets[k] + 1,
          `\`noPanic\` names \`${entry}\`, which is no module of this program: an entry is the path of a ` +
            "module the program compiles, relative to the `package.json` that lists it, and one that names " +
            "nothing would leave the module it meant outside the scope without a word"
        )
      }
      k = k + 1
    }
  }

  /**
   * WP63 S3, D2: the root package's `"nish".netRings`, how many restricted
   * rings `--sandbox` makes before its filter loads, as `netRings`; 1 when it
   * is unset. It is an integer from 1 to `NET_RINGS_MAX`, the most rings the
   * runtime opens for one listener (`NR_RINGS`, runtime/runtime-net.c), and
   * anything else is refused where `package.json` writes it (NL3058): a count
   * the runtime would cut quietly is a server that refuses connections it
   * was configured for.
   */
  readNetRings(source: SourceFile | null, nish: NishManifest | null): void {
    this.netRings = 1
    if (source === null || nish === null || nish.netRingsAt < 0) {
      return
    }
    const text = source.text.substring(nish.netRingsAt, nish.netRingsEnd)
    let value = -1
    if (text.length > 0 && text.length <= 2) {
      value = 0
      let i = 0
      while (i < text.length && value >= 0) {
        const digit = text.charCodeAt(i) - 48
        value = digit >= 0 && digit <= 9 ? value * 10 + digit : -1
        i = i + 1
      }
    }
    if (value >= 1 && value <= NET_RINGS_MAX) {
      this.netRings = value
      return
    }
    this.sink.report(
      source,
      nish.netRingsAt,
      nish.netRingsEnd > nish.netRingsAt ? nish.netRingsEnd : nish.netRingsAt + 1,
      `\`${PACKAGE_CONDITION}.netRings\` is \`${text}\`: it is how many restricted rings \`--sandbox\` makes for \`NET_LISTEN_RING\` before its filter loads, an integer from 1 to ${NET_RINGS_MAX}`
    )
  }

  /**
   * The refusals of the host exports a Nish module imports, each once (WP50
   * §12): a host file may export what the page alone calls, in types no wasm
   * import carries, and the build reads only the names it imports.
   */
  reportHostRefusals(): void {
    for (const unit of this.modules) {
      for (const imp of unit.checker.program.imports) {
        const index = isBuiltinSpecifier(imp.specifier) ? -1 : unit.resolved.get(imp.specifier, -1)
        if (index < 0) {
          continue
        }
        const host = this.modules[index]
        for (const refusal of host.hostRefusals) {
          if (refusal.name === imp.importedName && !refusal.reported) {
            refusal.reported = true
            this.sink.report(host.source, refusal.start, refusal.end, refusal.message)
          }
        }
      }
    }
  }

  /**
   * The identities of the host modules (WP50 §3): each `--host` path, relative
   * to the working directory, and each `"nish".host` entry, relative to the
   * root manifest. A manifest whose `"nish"` field is refused names none here;
   * `check` reports it (NL3036). A `host` value that is not an array of
   * strings (NL2694), an entry that is empty or absolute (NL2695) and one that
   * names no file (NL2696) are each reported where `package.json` writes it,
   * and `hostRefused` then stops the load: read as Nish, the page's module
   * would only be refused for being TypeScript.
   */
  hostModules(): StringSet {
    const out = new StringSet()
    for (const path of this.opts.hosts) {
      out.add(this.identityOf(path))
    }
    const source = this.rootManifest()
    if (source === null) {
      return out
    }
    const nish = manifestNish(source.text, PACKAGE_CONDITION)
    if (nish.problem.length > 0) {
      return out
    }
    const dir = dirname(source.path)
    const host = manifestHost(source.text, nish.hostAt, nish.hostEnd)
    for (const problem of host.problems) {
      this.sink.report(source, problem.start, problem.end, problem.message)
      this.hostRefused = true
    }
    let i = 0
    while (i < host.list.entries.length && i < host.list.offsets.length && i < host.list.ends.length) {
      const entry = host.list.entries[i]
      const path = joinPath([dir, entry])
      if (readFileSync(path).isErr()) {
        this.sink.report(
          source,
          host.list.offsets[i],
          host.list.ends[i],
          `there is no \`${entry}\` in the directory \`package.json\` is in: a \`nish.host\` entry names a host module the package has`
        )
        this.hostRefused = true
      }
      out.add(this.identityOf(path))
      i = i + 1
    }
    return out
  }

  /**
   * WP28: the root package's dialect is the program's ceiling. The refusal
   * for dependency `name`, imported as `specifier`, whose manifest `text`
   * asks through its own `nish.compat` for the compatibility dialect under a
   * strict root, or for a feature the root does not allow; empty when it asks
   * for nothing more. A dependency's `"nish"` field is read for this key
   * alone, and one the strict reader refuses asks for nothing: its source is
   * checked in the root's dialect either way, so this only names the cause
   * before the first construct that needs the feature would.
   */
  compatCeiling(name: string, specifier: string, text: string): string {
    const nish = manifestNish(text, PACKAGE_CONDITION)
    if (nish.problem.length > 0 || nish.compatAt < 0) {
      return ""
    }
    const tail = `the root package's \`compat\` does not allow: a program is compiled in its root package's dialect, so \`${specifier}\` cannot be part of this one until the root's \`package.json\` allows it in \`${PACKAGE_CONDITION}.compat\` (or the build passes \`--compat\`)`
    if (!this.opts.compat) {
      return `Package \`${name}\` asks for the compatibility dialect, which ${tail}`
    }
    const asked = manifestCompat(text, nish.compatAt)
    const wanted = asked.all ? compatFeatureNames() : asked.list.entries
    for (const feature of wanted) {
      let allowed = false
      for (const have of this.opts.compatFeatures) {
        if (have === feature) {
          allowed = true
        }
      }
      if (!compatHasFeature(feature)) {
        return `Package \`${name}\` asks for the compatibility feature \`${feature}\`, which the root package's \`compat\` does not allow: a program is compiled in its root package's dialect, and \`${feature}\` is no feature of it that this compiler has built, so \`${specifier}\` cannot be part of this program`
      }
      if (!allowed) {
        return `Package \`${name}\` asks for the compatibility feature \`${feature}\`, which ${tail}`
      }
    }
    return ""
  }

  /**
   * WP28: the program's dialect, settled before its first module is read
   * because a checker is built with the number mode. `--compat` decides it;
   * without the flag the root package's `nish.compat` does, `true` for every
   * built feature or an array for exactly some, and a manifest whose `"nish"`
   * field is refused asks for nothing (`check` reports it, NL3036). A name
   * that is no feature is left out here and refused by `readCompat`. The
   * compatibility dialect then means `--number-mode f64`, unless the command
   * line names a mode.
   */
  settleDialect(entryPath: string): void {
    if (!this.opts.compatFlag) {
      this.opts.compat = false
      this.opts.compatFeatures = []
      const dir = this.manifestDirAbove(entryPath)
      if (dir !== null) {
        const read = readFileSync(joinPath([dir, "package.json"]))
        if (read.isOk()) {
          const nish = manifestNish(read.value, PACKAGE_CONDITION)
          if (nish.problem.length === 0 && nish.compatAt >= 0) {
            this.opts.compat = true
            this.opts.compatFeatures = this.compatAsked(manifestCompat(read.value, nish.compatAt))
          }
        }
      }
    }
    if (this.opts.compat && !this.opts.numberModeFlag) {
      this.opts.numberMode = NUMBER_MODE_F64
    }
  }

  /** The built features a manifest's `compat` asks for: all of them, or the ones of its list that are built. */
  compatAsked(asked: ManifestCompat): string[] {
    if (asked.all) {
      return compatFeatureNames()
    }
    const out: string[] = []
    for (const name of asked.list.entries) {
      if (compatHasFeature(name)) {
        out.push(name)
      }
    }
    return out
  }

  /**
   * WP28: what `check` says about the dialect `settleDialect` chose. A name in
   * the root package's `nish.compat` that is no feature is refused where
   * `package.json` writes it (NL3056), whether or not `--compat` overrode the
   * list: a list that is wrong is wrong on every build. And `--compat` beside
   * an explicit `--number-mode i32` is honoured and priced once, in the
   * `performance` class (NL9020): the dialect's reason for f64 is that a
   * program written for a JavaScript engine expects its arithmetic.
   */
  readCompat(source: SourceFile | null, nish: NishManifest | null): void {
    if (source !== null && nish !== null) {
      const asked = manifestCompat(source.text, nish.compatAt)
      const known = compatKnownText()
      let i = 0
      while (i < asked.list.entries.length && i < asked.list.offsets.length && i < asked.list.ends.length) {
        const name = asked.list.entries[i]
        if (!compatHasFeature(name)) {
          this.sink.report(
            source,
            asked.list.offsets[i],
            asked.list.ends[i],
            `\`${name}\` is no feature of the compatibility dialect: \`${PACKAGE_CONDITION}.compat\` is \`true\` or an array of feature names, and ${known}`
          )
        }
        i = i + 1
      }
    }
    if (this.opts.compat && this.opts.numberModeFlag && this.opts.numberMode !== NUMBER_MODE_F64) {
      this.sink.reportPerformance(
        this.entry().checker.ctx.source,
        0,
        0,
        "`--number-mode i32` beside the compatibility dialect: a bare `number` is the 32-bit integer and not the double a JavaScript engine computes with, so arithmetic that leaves 32 bits panics here where it would carry on there; drop `--number-mode i32` for the dialect's own f64"
      )
    }
  }

  /**
   * The root package's manifest, the `package.json` nearest above the entry,
   * spelled from the entry's path, or null when there is none: where
   * `"nish".noPanic` and `"nish".capabilities` are read.
   */
  rootManifest(): SourceFile | null {
    if (this.modules.length === 0) {
      return null
    }
    const dir = this.manifestDirAbove(this.entry().path)
    if (dir === null) {
      return null
    }
    const manifestPath = joinPath([dir, "package.json"])
    const read = readFileSync(manifestPath)
    return read.isErr() ? null : new SourceFile(manifestPath, read.value)
  }

  /**
   * The root package's `"nish"` field, read strictly (`manifestNish`), or null
   * when there is no manifest or the field is refused: it is one object,
   * written once, whose only keys are `noPanic`, `capabilities`, `host`,
   * `compat` and `netRings`, and anything else is NL3036 where `package.json` writes it, so that nothing
   * the reader cannot vouch for is honoured, a policy least of all.
   */
  readRootNish(source: SourceFile | null): NishManifest | null {
    if (source === null) {
      return null
    }
    const nish = manifestNish(source.text, PACKAGE_CONDITION)
    if (nish.problem.length === 0) {
      return nish
    }
    this.sink.report(
      source,
      nish.problemStart,
      nish.problemEnd,
      `${nish.problem}: the root package's \`${PACKAGE_CONDITION}\` field is one object, written once, whose keys are \`noPanic\`, \`capabilities\`, \`host\`, \`compat\` and \`netRings\`, each written once`
    )
    return null
  }

  /**
   * WP36: the root package's `"nish": { "capabilities": { "allow", "deny" } }`
   * (docs/wp36-capability-policy.md §3), as `manifestAllow` and
   * `manifestDeny`. Everything it cannot honour is refused where
   * `package.json` writes it, so that a typo never quietly widens the policy:
   * the wrong shape (NL3032), a name that is no capability (NL3033), `unsafe`
   * under `allow` (NL3034), and a capability under both (NL3035).
   *
   * WP40: its `dependencies` grants (docs/wp40-dependency-capabilities.md) as
   * `grantNames` and `grantMasks`, refused the same way: the wrong shape
   * (NL3041), a name that is no capability (NL3033) and one that is not gated
   * (NL3042). A grant may name `unsafe`, and may name a package the program
   * does not load. Each is for the one directory `rootPackageDirFor` answers,
   * kept beside it in `grantDirs`.
   */
  readCapabilityPolicy(source: SourceFile | null, nish: NishManifest | null): void {
    if (source === null || nish === null) {
      return
    }
    const policy = manifestCapabilities(source.text, nish.capabilitiesAt)
    if (policy.problem.length > 0) {
      this.sink.report(
        source,
        policy.problemStart,
        policy.problemEnd,
        `${policy.problem}: the root package's \`${PACKAGE_CONDITION}.capabilities\` is an object with an \`allow\` list, a \`deny\` list or both, each an array of capability names`
      )
      return
    }
    const allow = this.policyListMask(source, policy.allow, true)
    const deny = this.policyListMask(source, policy.deny, false)
    const both = allow & deny
    if (both !== 0) {
      // Spanned at the `deny` entry, the second word on the capability.
      const name = capabilityNames(both)[0]
      const k = policy.deny.entries.indexOf(name)
      const at = k >= 0 && k < policy.deny.offsets.length ? policy.deny.offsets[k] : 0
      const end = k >= 0 && k < policy.deny.ends.length ? policy.deny.ends[k] : at + 1
      this.sink.report(
        source,
        at,
        end,
        `\`${name}\` is both allowed and denied in the root package's capability policy; a policy says one or the other`
      )
      return
    }
    this.manifestAllow = policy.allowGiven ? allow : -1
    this.manifestDeny = deny
    if (policy.grantsProblem.length > 0) {
      this.sink.report(
        source,
        policy.grantsProblemStart,
        policy.grantsProblemEnd,
        `${policy.grantsProblem}: the root package's \`${PACKAGE_CONDITION}.capabilities.dependencies\` is an object that names each dependency once, with an array of the capabilities granted it`
      )
      return
    }
    let k = 0
    while (k < policy.grantees.length && k < policy.grants.length) {
      this.grantNames.push(policy.grantees[k])
      this.grantDirs.push(this.rootPackageDirFor(policy.grantees[k]))
      this.grantMasks.push(this.grantMask(source, policy.grants[k], this.grantNames.length - 1))
      k = k + 1
    }
  }

  /**
   * One dependency's grant as a mask, refusing each entry that names no
   * capability or one that is not gated. An entry `cap=arg` grants `cap` only
   * as far as its argument reaches (WP40 §2a), and is kept beside the grant,
   * whose place in `grantNames` is `owner`; an argument on a capability that
   * takes none, or one that resolves to nothing, is refused (NL3045 to NL3048). A bare
   * name grants the capability whole, whatever arguments it is also given.
   */
  grantMask(source: SourceFile, list: ManifestList, owner: i32): i32 {
    const names = everyCapabilityName()
    const gated = gatedCapabilities()
    const takes = argumentCapabilities()
    const base = dirname(source.path)
    let whole = 0
    let scoped = 0
    let k = 0
    while (k < list.entries.length && k < list.offsets.length) {
      const entry = list.entries[k]
      const at = list.offsets[k]
      const end = k < list.ends.length ? list.ends[k] : at + 1
      const equals = entry.indexOf("=")
      const name = equals >= 0 ? entry.slice(0, equals) : entry
      const index = capabilityIndex(name)
      if (index < 0) {
        this.sink.report(
          source,
          at,
          end,
          `\`${name}\` is no capability: a policy names capabilities as \`--emit-capabilities\` reports them, one of ${names}`
        )
      } else if ((gated & (1 << index)) === 0) {
        this.sink.report(
          source,
          at,
          end,
          `\`${name}\` is not a gated capability: a dependency is granted only \`ffi\`, \`fs.read\`, \`fs.write\`, \`net\`, \`process.spawn\` and \`unsafe\`, and reaches every other capability without a grant`
        )
      } else if (equals < 0) {
        whole = whole | (1 << index)
      } else if ((takes & (1 << index)) === 0) {
        this.sink.report(
          source,
          at,
          end,
          `\`${entry}\` gives \`${name}\` an argument, which only \`fs.read\` and \`fs.write\` (a directory), \`process.spawn\` (a program) and \`net\` (a host) take: grant \`${name}\` whole`
        )
      } else {
        const arg = entry.slice(equals + 1)
        const value = this.grantArgument(source, at, end, entry, index, arg, base)
        if (value !== null) {
          scoped = scoped | (1 << index)
          const text =
            index === capabilityIndex("fs.read") || index === capabilityIndex("fs.write")
              ? normalizedGrant(name, arg)
              : entry
          let known = false
          let j = 0
          while (j < this.grantArgTexts.length && j < this.grantArgOwners.length) {
            known = known || (this.grantArgOwners[j] === owner && this.grantArgTexts[j] === text)
            j = j + 1
          }
          if (!known) {
            this.grantArgOwners.push(owner)
            this.grantArgCaps.push(index)
            this.grantArgValues.push(value)
            this.grantArgTexts.push(text)
          }
        }
      }
      k = k + 1
    }
    this.grantScoped.push(scoped & ~whole)
    return whole | scoped
  }

  /**
   * What the argument `arg` of grant entry `entry`, for capability `c`, is
   * resolved to, or null once it is refused (NL3045 to NL3047): a directory, against
   * the root package's directory `base`, to its real path; a program, found
   * on `PATH` or as a path from `base`, to its real path, after an `exec:`
   * prefix (`EXEC_GRANT`) is taken off; a host, checked to
   * be the numeric address `nish:net` takes, or a Unix socket's absolute path
   * for `unixConnect` and `unixListen`, as written.
   */
  grantArgument(
    source: SourceFile,
    at: i32,
    end: i32,
    entry: string,
    c: i32,
    arg: string,
    base: string
  ): string | null {
    if (c === capabilityIndex("net")) {
      if (!numericHost(arg) && !arg.startsWith("/")) {
        this.sink.report(
          source,
          at,
          end,
          `\`${entry}\` names no numeric host: \`net\` is granted for the IPv4 or IPv6 addresses \`nish:net\` takes, or a Unix socket's absolute path, one entry per address`
        )
        return null
      }
      return arg
    }
    if (c === capabilityIndex("process.spawn")) {
      // `exec:` is read before the program is found, so a program whose name
      // starts `exec:` is granted as a path (`./exec:x`), and `exec:` with
      // nothing after it names no program.
      const program = arg.startsWith(EXEC_GRANT) ? arg.slice(EXEC_GRANT.length) : arg
      let found: string | null = null
      if (program.length > 0) {
        found = findProgram(program, base)
      }
      if (found === null) {
        this.sink.report(
          source,
          at,
          end,
          `\`${entry}\` names no program: a grant's program is found on \`PATH\`, or as a path from the root package's directory, when the program is built`
        )
      }
      return found
    }
    const real: string | null = arg.length === 0 ? null : realPath(resolvePath(base, arg))
    if (real === null || !isDirectorySync(real)) {
      this.sink.report(
        source,
        at,
        end,
        `\`${entry}\` names no directory: a grant's directory is resolved from the root package's directory and exists when the program is built`
      )
      return null
    }
    return real
  }

  /** The arguments grant `g` gives capability `c` (`grantArgValues`, or `grantArgTexts` when `texts`), none when it gives `c` whole or not at all. */
  grantArguments(g: i32, c: i32, texts: boolean): string[] {
    const out: string[] = []
    if (g < 0 || g >= this.grantScoped.length || (this.grantScoped[g] & (1 << c)) === 0) {
      return out
    }
    let j = 0
    while (
      j < this.grantArgOwners.length &&
      j < this.grantArgCaps.length &&
      j < this.grantArgValues.length &&
      j < this.grantArgTexts.length
    ) {
      if (this.grantArgOwners[j] === g && this.grantArgCaps[j] === c) {
        out.push(texts ? this.grantArgTexts[j] : this.grantArgValues[j])
      }
      j = j + 1
    }
    return out
  }

  /** One `allow` or `deny` list of the root package's policy as a mask, refusing each entry that names no capability. */
  policyListMask(source: SourceFile, list: ManifestList, allow: boolean): i32 {
    const names = everyCapabilityName()
    const unsafe = unsafeModule()
    let mask = 0
    let k = 0
    while (k < list.entries.length && k < list.offsets.length) {
      const entry = list.entries[k]
      const at = list.offsets[k]
      const end = k < list.ends.length ? list.ends[k] : at + 1
      const index = capabilityIndex(entry)
      if (index < 0) {
        this.sink.report(
          source,
          at,
          end,
          `\`${entry}\` is no capability: a policy names capabilities as \`--emit-capabilities\` reports them, one of ${names}`
        )
      } else if (allow && (optInCapabilities() & (1 << index)) !== 0) {
        this.sink.report(
          source,
          at,
          end,
          `\`unsafe\` cannot be allowed: importing \`${unsafe}\` is the opt-in to it, so a policy can only deny it`
        )
      } else {
        mask = mask | (1 << index)
      }
      k = k + 1
    }
    return mask
  }

  /**
   * WP36: refuse what the program reaches beyond the capability policy
   * (docs/wp36-capability-policy.md §1): `--deny` and the root package's
   * `deny` refuse a capability outright, and `--allow` and its `allow`, each
   * an allowlist when given, refuse every capability they do not list but
   * `unsafe`, whose opt-in is the import. What is judged is every function
   * outside code can call (`hostVisible`), so no build mode lets a denied
   * capability through: `main` in a closed `--link` build, and every
   * host-visible function of every module in an open one. One error per refused capability, in the fixed order, spanned at the
   * first call of its witness chain and naming the whole chain, so the reader
   * sees how the program got there. Nothing here moves a byte of the IR: a
   * program it accepts is the one the build compiles anyway.
   */
  refuseCapabilities(): void {
    const allow = this.opts.allowCapabilities & this.manifestAllow
    const deny = this.opts.denyCapabilities | this.manifestDeny
    const flagged = this.opts.deterministic ? deterministicRefusals() : 0
    const refused = deny | (~allow & ~optInCapabilities() & allCapabilities()) | flagged
    if (refused === 0 || this.modules.length === 0) {
      return
    }
    const facts = this.analyze()
    const index = functionIndex(this, facts)
    // Every function code this compiler did not see may call, in every module:
    // `main` alone in a closed `--link` build, and each host-visible export
    // (every function, under `--no-strict-exports`) in an open one -- a
    // library, a sidecar, a wasm module or IR for someone else to link.
    const programs: CheckedProgram[] = []
    for (const unit of this.modules) {
      programs.push(unit.checker.program)
    }
    const mode = buildModeOf(this.opts, programs)
    // `main` first, so a program's refusal names it wherever it is declared.
    const main = this.entry().checker.program.entryMain
    const judged: FunctionSig[] = []
    let mainName = ""
    if (main !== null) {
      judged.push(main)
      mainName = main.name
    }
    for (const program of programs) {
      for (const sig of program.functions) {
        if (
          sig.name !== mainName &&
          sig.definedIn(program.source) &&
          hostVisible(mode, sig.exported, false)
        ) {
          judged.push(sig)
        }
      }
    }
    let c = 0
    while (c < CAPABILITY_COUNT) {
      if ((refused & (1 << c)) !== 0) {
        for (const sig of judged) {
          const chain = witnessChain(index, facts, sig, c)
          const source: SourceFile | null = chain.length > 0 ? chain[0].source : null
          const site: Node | null = chain.length > 0 ? chain[0].site : null
          if (source !== null && site !== null) {
            const hops: string[] = []
            for (const hop of chain) {
              hops.push(`${hop.at} calls ${hop.calls}`)
            }
            this.reportRefusal(source, site, sig, c, hops)
            break
          }
        }
      }
      c = c + 1
    }
  }

  /**
   * The capability refusal of `sig` at `site`. A method of its own because the
   * report keeps the message, so everything building it is kept too, and the
   * loop above is told so once rather than for each call it makes.
   */
  reportRefusal(source: SourceFile, site: Node, sig: FunctionSig, c: i32, hops: string[]): void {
    if (this.refusedOnlyByDeterministic(c)) {
      if (
        this.refuseHostTzdata(
          source,
          site,
          hops,
          `\`${sig.sourceName}\` reaches the host's time zone database, which \`--deterministic\` refuses, since its zone files differ between hosts`
        )
      ) {
        return
      }
      this.sink.report(
        source,
        site.start,
        site.end,
        `\`${sig.sourceName}\` reaches \`${capabilityName(c)}\`, which \`--deterministic\` refuses: ${deterministicReason(c)}; the chain that reaches it: ${hops.join(", ")}`
      )
      return
    }
    this.sink.report(
      source,
      site.start,
      site.end,
      `\`${sig.sourceName}\` reaches \`${capabilityName(c)}\`, which the capability policy does not grant (${this.refusedBy(c)}); the chain that reaches it: ${hops.join(", ")}`
    )
  }

  /**
   * The place in `grantNames` of the grant that covers dependency `p` of
   * `reach`, or -1: the grant for the directory the dependency is at (`grantPlace`).
   */
  grantOf(reach: DependencyReach, p: i32): i32 {
    if (p < 0 || p >= reach.names.length || p >= reach.dirs.length) {
      return -1
    }
    return grantPlace(this.grantNames, this.grantDirs, reach.names[p], reach.dirs[p])
  }

  /**
   * WP40: refuse a dependency's gated capabilities -- `ffi`, `net`,
   * `process.spawn` and `unsafe` -- that the root package's
   * `"nish".capabilities.dependencies` does not grant it
   * (docs/wp40-dependency-capabilities.md). A dependency's set is the union
   * over every function its modules define, exported or not, so what it
   * reaches through the standard library or another dependency is its own;
   * the standard library itself is never refused. One error per dependency
   * and capability, spanned at the first call of the witness chain from the
   * dependency's first function, in source order, that reaches it; the sink
   * prints them by position, like every diagnostic. No flag grants anything here, and a
   * grant never widens the root's own policy, which `refuseCapabilities` has
   * already applied. A grant is for the directory the root resolves its name
   * to (`grantOf`): another package of that name has none.
   */
  refuseDependencyCapabilities(): void {
    const reach = dependencyPackages(this)
    if (reach.names.length === 0) {
      return
    }
    const facts = this.analyze()
    const index = functionIndex(this, facts)
    dependencyMasks(reach, index, facts)
    const gated = gatedCapabilities()
    let p = 0
    while (p < reach.names.length && p < reach.masks.length && p < reach.dirs.length) {
      const name = reach.names[p]
      const dir = reach.dirs[p]
      const g = this.grantOf(reach, p)
      const granted = g >= 0 && g < this.grantMasks.length ? this.grantMasks[g] : 0
      const refused = reach.masks[p] & gated & ~granted
      let c = 0
      while (c < CAPABILITY_COUNT) {
        if ((refused & (1 << c)) !== 0) {
          const chain = dependencyWitness(index, facts, reach, p, c)
          const source: SourceFile | null = chain.length > 0 ? chain[0].source : null
          const site: Node | null = chain.length > 0 ? chain[0].site : null
          if (source !== null && site !== null) {
            const hops: string[] = []
            for (const hop of chain) {
              hops.push(`${hop.at} calls ${hop.calls}`)
            }
            this.reportDependencyRefusal(source, site, name, dir, chain[0].caller, c, hops)
          }
        }
        c = c + 1
      }
      p = p + 1
    }
  }

  /**
   * WP21 S3: refuse a freestanding wasm32 build whose program reaches a
   * builtin that target has no runtime for, the `nish:fs` and `nish:process`
   * calls `readFileSync`, `getenv` or `spawnSync` among them. Decided here,
   * once every module is checked, rather than at the call: the standard
   * library calls them in functions a wasm program may never reach, and a
   * program that imports `nish/cli` for its argument parser must not be
   * refused for the `getenv` it never calls. What is judged is what the host
   * can call: `main`, and each exported function of the root package's own
   * modules. One error per capability, spanned at the first call of the
   * witness chain, so it lands in the program's own source; when the chain
   * passes through a dependency the message names it, the one nearest the
   * builtin, since that is the package whose code has no runtime here. A
   * `std/` module with nothing to run on is refused at its import.
   */
  refuseHostlessBuiltins(): void {
    if (!isFreestandingWasmBuild(this.opts) || this.modules.length === 0) {
      return
    }
    this.refuseTargetlessModules(true)
    const facts = this.analyze()
    const index = functionIndex(this, facts)
    const judged = this.hostEntries()
    const hostless = hostlessOnFreestandingWasm()
    let c = 0
    while (c < CAPABILITY_COUNT) {
      if ((hostless & (1 << c)) !== 0) {
        for (const sig of judged) {
          const chain = witnessChain(index, facts, sig, c)
          const source: SourceFile | null = chain.length > 0 ? chain[0].source : null
          const site: Node | null = chain.length > 0 ? chain[0].site : null
          if (source !== null && site !== null) {
            this.reportHostless(source, site, chain)
            break
          }
        }
      }
      c = c + 1
    }
  }

  /**
   * What a host can call, the functions `refuseHostlessBuiltins` and
   * `refuseTargetBuiltins` judge: `main`, and each exported function of the
   * root package's own modules.
   */
  hostEntries(): FunctionSig[] {
    const judged: FunctionSig[] = []
    const main = this.entry().checker.program.entryMain
    let mainName = ""
    if (main !== null) {
      judged.push(main)
      mainName = main.name
    }
    for (const unit of this.modules) {
      if (unit.packageName === ROOT_PACKAGE) {
        const program = unit.checker.program
        for (const sig of program.functions) {
          if (sig.name !== mainName && sig.exported && sig.definedIn(program.source)) {
            judged.push(sig)
          }
        }
      }
    }
    return judged
  }

  /**
   * Refuse each import, written outside the library, of what a `std/` module
   * offers that the target has nothing under: a freestanding wasm32 build when
   * `wasm`, and otherwise one for `opts.target`, Windows or Android. The
   * import and not a call, because nothing the import names could be used
   * there.
   */
  refuseTargetlessModules(wasm: boolean): void {
    for (const unit of this.modules) {
      if (isStdModule(this.libraryRoot(), unit.name, unit.path)) {
        continue
      }
      for (const imp of unit.checker.program.imports) {
        const at = isBuiltinSpecifier(imp.specifier) ? -1 : unit.resolved.get(imp.specifier, -1)
        const name = at < 0 ? "" : this.modules[at].name
        const what = wasm
          ? freestandingWasmRefusal(name, imp.importedName)
          : targetRefusedModule(this.opts.target, name)
        if (what.length > 0) {
          this.sink.report(
            unit.source,
            imp.node.start,
            imp.node.end,
            wasm
              ? `\`${imp.specifier}\` reaches ${what}, and a freestanding wasm32 build links none`
              : `\`${imp.specifier}\` reaches ${what}, which \`${this.opts.target}\` does not have`
          )
        }
      }
    }
  }

  /**
   * WP79 S2: refuse a Windows or Android build whose program reaches a
   * builtin its target does not have (`targetRefusal`), and each import of a
   * `std/` module the target does not have (`targetRefusedModule`). Judged as
   * `refuseHostlessBuiltins` judges a wasm32 build, from what the host can
   * call, so a program is refused for the calls it can make and never for the
   * ones the library keeps beside them. Unlike that one, it reports by builtin
   * rather than by capability: a capability Windows has (the network) holds a
   * builtin it does not (`sendFd`). One error per builtin, at the first call of
   * the shortest chain that reaches it.
   */
  refuseTargetBuiltins(): void {
    const target = this.opts.target
    if ((target !== WINDOWS_TRIPLE && !isAndroidTriple(target)) || this.modules.length === 0) {
      return
    }
    this.refuseTargetlessModules(false)
    // A target with every builtin needs no chain to a call of one.
    if (!targetRefusesBuiltins(target)) {
      return
    }
    const facts = this.analyze()
    const index = functionIndex(this, facts)
    // Breadth first from the entries, so each function is first reached by
    // the shortest chain; `via` and `viaSite` are the call that reached it.
    const order: i32[] = []
    const via: i32[] = []
    const viaSite: Node[] = []
    const seen = new StringMap()
    for (const sig of this.hostEntries()) {
      const i = index.bySymbol.get(sig.name, -1)
      if (i >= 0 && seen.get(sig.name, -1) < 0) {
        seen.set(sig.name, order.length)
        order.push(i)
        via.push(-1)
        viaSite.push(sig.decl)
      }
    }
    let q = 0
    while (q < order.length) {
      const f = facts.get(index.sigs[order[q]].name)
      if (f !== null) {
        let e = 0
        while (e < f.capCallees.length && e < f.capSites.length) {
          const callee = f.capCallees[e]
          const i = index.bySymbol.get(callee, -1)
          if (i >= 0 && seen.get(callee, -1) < 0) {
            seen.set(callee, order.length)
            order.push(i)
            via.push(q)
            viaSite.push(f.capSites[e])
          }
          e = e + 1
        }
      }
      q = q + 1
    }
    const reported = new StringMap()
    q = 0
    while (q < order.length) {
      const sig = index.sigs[order[q]]
      const unit = this.modules[index.sigModules[order[q]]]
      const calls: Node[] = []
      targetCallSites(unit.checker.program, sig.decl, calls)
      for (const call of calls) {
        const name = targetBuiltinName(unit.checker.program, call)
        const refused = targetRefusal(this.opts.target, name)
        if (refused.length > 0 && reported.get(name, -1) < 0) {
          reported.set(name, 1)
          this.reportTargetless(index, order, via, viaSite, q, call, name, refused)
        }
      }
      q = q + 1
    }
  }

  /** The refusal `refuseTargetBuiltins` reports for `name`, called at `call` in the function `order[q]`, with the chain that reaches it. */
  reportTargetless(
    index: FunctionIndex,
    order: i32[],
    via: i32[],
    viaSite: Node[],
    q: i32,
    call: Node,
    name: string,
    refused: string
  ): void {
    const hops: string[] = []
    let source: SourceFile | null = null
    let site: Node = call
    let callee = name
    let at = q
    // `order`, `via` and `viaSite` are one entry per function, so this bound
    // never cuts the chain short: it is the test the prover discharges.
    while (at >= 0 && at < order.length && at < via.length && at < viaSite.length) {
      const next = via[at]
      const nextSite = viaSite[at]
      const sig = index.sigs[order[at]]
      const hop: Node = at === q ? call : site
      const origin = sig.origin
      if (origin !== null) {
        const path = index.paths[index.sigModules[order[at]]]
        hops.push(`${path}:${origin.lineOf(hop.start)}:${origin.columnOf(hop.start)} calls ${callee}`)
        source = origin
      }
      callee = sig.sourceName
      site = next < 0 ? hop : nextSite
      at = next
    }
    if (source === null) {
      return
    }
    const what = `\`${name}\` reaches ${refused}, which \`${this.opts.target}\` does not have`
    const chain: string[] = []
    for (let h = hops.length - 1; h >= 0; h--) {
      if (h < hops.length) {
        chain.push(hops[h])
      }
    }
    this.sink.report(source, site.start, site.end, `${what} — the chain that reaches it: ${chain.join(", ")}`)
  }

  /** The refusal `refuseHostlessBuiltins` reports for `chain`, a method of its own for the reason `reportRefusal` is. */
  reportHostless(source: SourceFile, site: Node, chain: WitnessHop[]): void {
    const hops: string[] = []
    for (const hop of chain) {
      hops.push(`${hop.at} calls ${hop.calls}`)
    }
    const builtin = chain[chain.length - 1].calls
    let dependency = ""
    let caller = ""
    let k = chain.length - 1
    while (k >= 0 && dependency.length === 0) {
      const at: SourceFile | null = chain[k].source
      if (at !== null && at.dependency.length > 0) {
        dependency = at.dependency
        caller = chain[k].caller
      }
      k = k - 1
    }
    if (
      this.refuseHostTzdata(
        source,
        site,
        hops,
        `\`${chain[0].caller}\` reaches the host's time zone database, and a wasm32 build has no zone files to read`
      )
    ) {
      return
    }
    const whose = dependency.length > 0 ? `; the dependency \`${dependency}\` calls it in \`${caller}\`` : ""
    this.sink.report(
      source,
      site.start,
      site.end,
      `\`${builtin}\` reaches the operating system, and a wasm32 build has none to reach${whose} — the chain that reaches it: ${hops.join(", ")}`
    )
  }

  /**
   * WP64 S6: a refusal whose chain passes through the host's time zone
   * database (`std/temporal-tzdata.ts`) is reported as that, once a build,
   * naming the flag that compiles the database in, rather than as the
   * `getenv` and file reads it is made of, which say nothing a user can act
   * on. Answers whether `hops` was such a chain, so the caller reports nothing
   * of its own; a second one is dropped, being the same refusal again.
   */
  refuseHostTzdata(source: SourceFile, site: Node, hops: string[], what: string): boolean {
    let through = false
    for (const hop of hops) {
      if (hop.startsWith(`${TZDATA_HOST_MODULE}:`)) {
        through = true
      }
    }
    if (!through) {
      return false
    }
    if (!this.tzdataRefused) {
      this.tzdataRefused = true
      this.sink.report(
        source,
        site.start,
        site.end,
        `${what}: build with \`--embed-tzdata\` to compile the IANA time zones into the program, or \`--embed-tzdata=named\` for only the zones it names — the chain that reaches it: ${hops.join(", ")}`
      )
    }
    return true
  }

  /**
   * The refusal of dependency `name`'s capability `c`, a method of its own for
   * the reason `reportRefusal` is. The grant it suggests would change nothing
   * for a package the root does not resolve `name` to, so there it says when
   * one does.
   */
  reportDependencyRefusal(
    source: SourceFile,
    site: Node,
    name: string,
    dir: string,
    caller: string,
    c: i32,
    hops: string[]
  ): void {
    const cap = capabilityName(c)
    const limit = this.isRootsPackage(name, dir)
      ? ""
      : `, which covers it only once the root package resolves \`${name}\` to that directory`
    this.sink.report(
      source,
      site.start,
      site.end,
      `the dependency ${this.dependencyLabel(name, dir)} reaches \`${cap}\` through \`${caller}\`, which the root package does not grant it; grant it with "${PACKAGE_CONDITION}": { "capabilities": { "dependencies": { ${jsonQuote(name)}: ["${cap}"] } } }${limit} — the chain that reaches it: ${hops.join(", ")}`
    )
  }

  /**
   * WP40 §2a: refuse each string literal a dependency hands a gated builtin
   * that its grant's arguments do not cover (NL2594), for a capability it is
   * granted only with arguments. Only what the compiler sees is checked: an
   * absolute path inside or beneath a granted directory, a program a granted
   * one is (by name, or as found on `PATH`), a host a granted one is. A
   * relative path, or a value computed when the program runs, is the
   * sandbox's (docs/wp37-os-sandbox.md §2a), not this check's.
   */
  refuseNarrowGrants(): void {
    if (!this.anyGrantScoped()) {
      return
    }
    const reach = dependencyPackages(this)
    if (reach.names.length === 0) {
      return
    }
    for (const literal of literalReaches(this, reach)) {
      this.refuseNarrowLiteral(reach, literal)
    }
  }

  /**
   * `refuseNarrowGrants` for one literal, a method of its own so that what
   * the check allocates (the grant's arguments, the normalised and resolved
   * paths) is this call's, released when it returns, and not left behind by
   * every pass of the loop over the literals (NL9011).
   */
  refuseNarrowLiteral(reach: DependencyReach, literal: LiteralReach): void {
    const spawn = capabilityIndex("process.spawn")
    const net = capabilityIndex("net")
    const p = literal.pkg
    const name = p >= 0 && p < reach.names.length ? reach.names[p] : ""
    const g = this.grantOf(reach, p)
    const values = this.grantArguments(g, literal.cap, false)
    const texts = this.grantArguments(g, literal.cap, true)
    let covered = values.length === 0
    if (!covered && literal.cap === net) {
      covered = values.indexOf(literal.value) >= 0
    } else if (!covered && literal.cap === spawn) {
      const relative = literal.value.indexOf("/") > 0
      let found: string | null = null
      if (!relative) {
        found = findProgram(literal.value, "")
      }
      covered =
        relative ||
        texts.indexOf(`process.spawn=${literal.value}`) >= 0 ||
        texts.indexOf(`process.spawn=${EXEC_GRANT}${literal.value}`) >= 0 ||
        (found !== null && values.indexOf(found) >= 0)
    } else if (!covered) {
      covered = !literal.value.startsWith("/") || beneathAny(normalizePath(literal.value), values)
      if (!covered) {
        const real = realPath(literal.value)
        const parent = realPath(dirname(normalizePath(literal.value)))
        covered =
          (real !== null && beneathAny(real, values)) || (parent !== null && beneathAny(parent, values))
      }
    }
    if (!covered && literal.module < this.modules.length) {
      this.reportNarrowGrant(
        this.modules[literal.module].source,
        literal.site,
        name,
        literal.builtin,
        literal.value,
        literal.cap,
        texts
      )
    }
  }

  /** Whether any grant takes a capability only with arguments: without one, nothing is narrowed, at build or at run time. */
  anyGrantScoped(): boolean {
    for (const scoped of this.grantScoped) {
      if (scoped !== 0) {
        return true
      }
    }
    return false
  }

  /** The refusal of a literal a grant's arguments do not cover, a method of its own for the reason `reportRefusal` is. */
  reportNarrowGrant(
    source: SourceFile,
    site: Node,
    name: string,
    builtin: string,
    value: string,
    c: i32,
    texts: string[]
  ): void {
    const cap = capabilityName(c)
    this.sink.report(
      source,
      site.start,
      site.end,
      `the dependency \`${name}\` hands \`${builtin}\` ${jsonQuote(value)}, which its \`${cap}\` grant does not cover: it is granted ${texts.join(", ")}; name it in the grant, or grant \`${cap}\` whole`
    )
  }

  /**
   * WP40: hold each dependency to the capability lockfile beside the root
   * package's `package.json` (the entry's own directory when there is none),
   * or, under `--update-capability-lock`, compute the file instead of reading
   * it. Only growth is refused: a capability a dependency's row does not
   * record, or anything at all reached by a dependency with no row, one error
   * per dependency and capability, in the order and at the witness
   * `refuseDependencyCapabilities` uses. A row that records more than the
   * dependency reaches, or a package the program no longer loads, is
   * accepted. With no file there is nothing to hold the build to. A file that
   * is not the shape is refused where it breaks (NL3043), and no row of it
   * is read.
   */
  checkCapabilityLock(): void {
    if (this.modules.length === 0) {
      return
    }
    const entryPath = this.entry().path
    const manifestDir = this.manifestDirAbove(entryPath)
    const dir = manifestDir ?? dirname(normalizePath(entryPath))
    this.capabilityLockPath = joinPath([dir, capabilityLockName()])
    let text: string | null = null
    if (!this.opts.updateCapabilityLock) {
      const stored = readFileSync(this.capabilityLockPath)
      if (stored.isErr()) {
        return
      }
      text = stored.value
    }
    const reach = dependencyPackages(this)
    const facts = this.analyze()
    const index = functionIndex(this, facts)
    dependencyMasks(reach, index, facts)
    const rows = this.lockRows(reach)
    if (text === null) {
      const scoped: i32[] = []
      const argRows: i32[] = []
      const argTexts: string[] = []
      let q = 0
      while (q < reach.names.length) {
        const g = this.grantOf(reach, q)
        scoped.push(g >= 0 && g < this.grantScoped.length ? this.grantScoped[g] : 0)
        let j = 0
        while (j < this.grantArgOwners.length && j < this.grantArgTexts.length) {
          if (this.grantArgOwners[j] === g) {
            argRows.push(q)
            argTexts.push(this.grantArgTexts[j])
          }
          j = j + 1
        }
        q = q + 1
      }
      this.capabilityLockText = capabilityLockText(rows, reach.masks, scoped, argRows, argTexts)
      return
    }
    const source = new SourceFile(this.capabilityLockPath, text)
    const lock = readCapabilityLock(text)
    if (lock.problem.length > 0) {
      this.sink.report(
        source,
        lock.problemStart,
        lock.problemEnd,
        `${lock.problem}: the capability lockfile is one object, \`{ "version": 1, "packages": { ... } }\`, that names each dependency once with an array of the capabilities it reaches; rewrite it with \`--update-capability-lock\``
      )
      return
    }
    let p = 0
    while (p < reach.names.length && p < reach.masks.length && p < reach.dirs.length && p < rows.length) {
      const name = reach.names[p]
      const depDir = reach.dirs[p]
      const row = lock.names.indexOf(rows[p])
      const recorded = row >= 0 && row < lock.masks.length ? lock.masks[row] : 0
      const grown = reach.masks[p] & ~recorded
      const g = this.grantOf(reach, p)
      let c = 0
      while (c < CAPABILITY_COUNT) {
        const widened =
          (grown & (1 << c)) === 0 &&
          row >= 0 &&
          row < lock.scoped.length &&
          (reach.masks[p] & lock.scoped[row] & (1 << c)) !== 0
            ? this.widenedArguments(lock, row, g, c)
            : ""
        if ((grown & (1 << c)) !== 0 || widened.length > 0) {
          const chain = dependencyWitness(index, facts, reach, p, c)
          const at: SourceFile | null = chain.length > 0 ? chain[0].source : null
          const site: Node | null = chain.length > 0 ? chain[0].site : null
          if (at !== null && site !== null) {
            const hops: string[] = []
            for (const hop of chain) {
              hops.push(`${hop.at} calls ${hop.calls}`)
            }
            if (widened.length > 0) {
              this.reportArgumentGrowth(at, site, name, depDir, c, widened, lock, row)
            } else {
              this.reportLockGrowth(at, site, name, depDir, chain[0].caller, c, hops)
            }
          }
        }
        c = c + 1
      }
      p = p + 1
    }
  }

  /**
   * The key of each dependency's row in the capability lockfile, beside
   * `reach.names`. The only package of a name the program loads is keyed by
   * the name, wherever it is, so a lockfile written before rows had
   * directories stays valid. When it loads more, the one the root resolves
   * the name to keeps the name, and any other is keyed `name@./path`, its
   * directory from the root package's, so two packages of one program never
   * share a row.
   */
  lockRows(reach: DependencyReach): string[] {
    const rows: string[] = []
    let p = 0
    while (p < reach.names.length && p < reach.dirs.length) {
      rows.push(this.lockRow(reach, reach.names[p], reach.dirs[p]))
      p = p + 1
    }
    return rows
  }

  /** `lockRows` for the package `name` at `dir`. */
  lockRow(reach: DependencyReach, name: string, dir: string): string {
    let copies = 0
    for (const other of reach.names) {
      if (other === name) {
        copies = copies + 1
      }
    }
    return copies === 1 || this.isRootsPackage(name, dir) ? name : `${name}@./${this.shownDir(dir)}`
  }

  /**
   * What grant `g` gives capability `c` past the arguments row `row` of
   * `lock` records for it, as the message names it, or "" when it gives
   * nothing more: `whole` when it now grants `c` whole, else the `cap=arg`
   * entries the lockfile lacks.
   */
  widenedArguments(lock: CapabilityLock, row: i32, g: i32, c: i32): string {
    if (g < 0 || g >= this.grantScoped.length || (this.grantScoped[g] & (1 << c)) === 0) {
      return "whole"
    }
    const extra: string[] = []
    for (const text of this.grantArguments(g, c, true)) {
      if (!lock.holds(row, text)) {
        extra.push(`\`${text}\``)
      }
    }
    return extra.join(", ")
  }

  /** Dependency `name`'s grant of `c`, wider than the lockfile's arguments for it (NL2593). */
  reportArgumentGrowth(
    source: SourceFile,
    site: Node,
    name: string,
    dir: string,
    c: i32,
    widened: string,
    lock: CapabilityLock,
    row: i32
  ): void {
    const cap = capabilityName(c)
    const recorded = lock.recorded(row, c)
    const now = widened === "whole" ? `\`${cap}\` whole` : widened
    this.sink.report(
      source,
      site.start,
      site.end,
      `the dependency ${this.dependencyLabel(name, dir)} is granted ${now}, past the arguments \`${capabilityLockName()}\` records for its \`${cap}\` (${recorded.join(", ")}); review the grant, then record it with \`--update-capability-lock\``
    )
  }

  /** Dependency `name`'s capability `c`, which the lockfile does not record, refused as `reportDependencyRefusal` refuses a grant. */
  reportLockGrowth(
    source: SourceFile,
    site: Node,
    name: string,
    dir: string,
    caller: string,
    c: i32,
    hops: string[]
  ): void {
    this.sink.report(
      source,
      site.start,
      site.end,
      `the dependency ${this.dependencyLabel(name, dir)} reaches \`${capabilityName(c)}\` through \`${caller}\`, which \`${capabilityLockName()}\` does not record for it; review the chain, then record it with \`--update-capability-lock\` — the chain that reaches it: ${hops.join(", ")}`
    )
  }

  /**
   * Whether `--deterministic` is the only part of the policy that refuses
   * capability `c`: then its refusal says why the flag refuses it, under a code
   * of its own, and otherwise `--deny` or the allowlist is named as before.
   */
  refusedOnlyByDeterministic(c: i32): boolean {
    const bit = 1 << c
    const allow = this.opts.allowCapabilities & this.manifestAllow
    const deny = this.opts.denyCapabilities | this.manifestDeny
    return this.opts.deterministic && (deny & bit) === 0 && (allow & bit) !== 0
  }

  /** Which part of the policy refuses capability `c`, as the refusal names it: the first of the four that does. */
  refusedBy(c: i32): string {
    const bit = 1 << c
    if ((this.opts.denyCapabilities & bit) !== 0) {
      return `\`--deny ${capabilityName(c)}\``
    }
    if ((this.manifestDeny & bit) !== 0) {
      return "the root package's `deny`"
    }
    if ((this.opts.allowCapabilities & bit) === 0) {
      return `\`--allow ${capabilityNames(this.opts.allowCapabilities).join(",")}\` does not list it`
    }
    return "the root package's `allow` does not list it"
  }

  /**
   * The directory of the `package.json` nearest above `path`, spelled from
   * `path` (so a diagnostic in it reads as the entry was named), or null. The
   * walk ends where a parent is the directory itself, the top of the tree.
   */
  manifestDirAbove(path: string): string | null {
    let dir = dirname(normalizePath(path))
    let steps = 0
    while (steps < PACKAGE_WALK_LIMIT) {
      if (readFileSync(joinPath([dir, "package.json"])).isOk()) {
        return dir
      }
      const parent = parentDirectory(dir)
      if (parent.length === 0 || this.identityOf(parent) === this.identityOf(dir)) {
        return null
      }
      dir = parent
      steps = steps + 1
    }
    return null
  }

  /**
   * Refuse what can still panic in the no-panic scope (`reportDeniedPanics`),
   * and take back the WP15 section 8 warning that a refused index or range
   * entry keeps its check: the error already names the guard, and an author
   * told the same thing twice reads two problems.
   */
  denyPanicSites(facts: FactsTable): void {
    let any = false
    for (const scoped of this.panicScope) {
      any = any || scoped
    }
    if (!any) {
      return
    }
    const refused = reportDeniedPanics(
      this.analysisUnits,
      this.panicScope,
      this.panicListed,
      facts,
      this.table,
      this.sink
    )
    if (refused.length === 0) {
      return
    }
    const kept: Diagnostic[] = []
    for (const warning of this.sink.warnings) {
      if (!restatedBy(warning, refused)) {
        kept.push(warning)
      }
    }
    this.sink.warnings = kept
  }

  /**
   * `--deny-retention`: each arena-retention warning in a module of the root
   * package becomes an error. The six rules are the ones whose finding is
   * memory nothing can reach that stays allocated: quadratic string building
   * (NL9002), an allocation dropped by an assignment (NL9003), a loop over a
   * call that leaves its memory behind (NL9011), an allocation dropped on
   * every pass (NL9016), a pass of an unbounded loop that keeps what it
   * allocates (NL9018) and a function a loop runs that keeps an allocation on
   * every call (NL9019). The error keeps the warning's text, which names the
   * rewrite, and its code, so a reader sees which rule refused the build. A
   * dependency's warnings stay warnings, as its panic sites stay outside the
   * no-panic scope: the program's author cannot change that code.
   *
   * Run after `reportUnboundedPasses`, the last of the six to be found, and the
   * warning it restates is dropped so the line is said once.
   */
  denyRetention(): void {
    if (!this.opts.denyRetention) {
      return
    }
    const kept: Diagnostic[] = []
    for (const warning of this.sink.warnings) {
      const code = codeFor("performance", warning.text)
      if (isRetentionCode(code) && this.inRootPackage(warning.source)) {
        this.sink.report(
          warning.source,
          warning.start,
          warning.end,
          `\`--deny-retention\` refuses this ${code} finding, because the arena memory it describes stays ` +
            `allocated after nothing in the program can reach it any more: ${warning.text}`
        )
      } else {
        kept.push(warning)
      }
    }
    this.sink.warnings = kept
  }

  /**
   * NL9032: one warning at each `import` statement of the root package that
   * takes a memory function from `nish:unsafe`, called or not. The import is
   * what lets an unchecked access past the no-panic scope, so it is where the
   * author is told what the scope no longer holds for them.
   *
   * `std/` says nothing, its own module compiled as the entry included, and
   * neither does a dependency: the reader cannot change either, and whether a
   * dependency may reach these at all is the root's `unsafe` grant to say.
   */
  warnUnsafeImports(): void {
    for (const unit of this.modules) {
      const imports = unit.checker.program.unsafeImports
      if (imports.length === 0 || !this.isAuthorsModule(unit)) {
        continue
      }
      let warned: Node | null = null
      for (const imp of imports) {
        if (warned === null || imp.decl !== warned) {
          warned = imp.decl
          this.warnUnsafeImport(unit, imp.decl)
        }
      }
    }
  }

  /** The one warning of `warnUnsafeImports` for the statement `decl`, or none when it takes no memory function. */
  warnUnsafeImport(unit: ModuleUnit, decl: Node): void {
    const named: string[] = []
    const hazards: string[] = []
    for (const imp of unit.checker.program.unsafeImports) {
      const hazard = imp.decl === decl ? unsafeMemoryHazard(imp.importedName) : ""
      // One name imported under two local ones is one function to warn of.
      if (hazard.length > 0 && named.indexOf(imp.importedName) < 0) {
        named.push(imp.importedName)
        hazards.push(`\`${imp.importedName}\` is unsafe: ${hazard}`)
      }
    }
    if (hazards.length > 0) {
      unit.checker.ctx.performance(decl, hazards.join("; "))
    }
  }

  /**
   * NL7003: one warning in each module of the root package that writes the
   * type `number` where it means `i32`, at the first one, with the count and
   * an edit for every one.
   *
   * None where `number` is the right word: a build whose numbers are `f64`,
   * and any `--compat` build, whichever features it names and whatever its
   * number mode, since its source is TypeScript other tools read. `std/` and a
   * dependency say nothing, as in `warnUnsafeImports`, and neither does a host
   * module, which is the page's own TypeScript.
   *
   * It has to run before pass 2, which moves and copies nodes of the tree this
   * counts in.
   */
  warnBareNumbers(): void {
    if (this.opts.compat || this.opts.numberMode === NUMBER_MODE_F64) {
      return
    }
    for (const unit of this.modules) {
      if (unit.source.host || !this.isAuthorsModule(unit)) {
        continue
      }
      const sites: Node[] = []
      collectBareNumbers(unit.file, sites)
      const edits: Edit[] = []
      let first: Node | null = null
      for (const site of sites) {
        edits.push(new Edit(site.start, site.end, "i32"))
        if (first === null || site.start < first.start) {
          first = site
        }
      }
      if (first !== null) {
        unit.checker.ctx.deprecation(
          first,
          `\`number\` is \`i32\` here, not JavaScript's double (${edits.length} in this file); write \`i32\`, or \`f64\` for a fraction`,
          edits
        )
      }
    }
  }

  /**
   * Whether `unit` is one the program's author can change: in the root package,
   * and not a module of `std/` compiled as the entry.
   */
  isAuthorsModule(unit: ModuleUnit): boolean {
    return unit.packageName === ROOT_PACKAGE && !this.isLibraryFile(this.identityOf(unit.path))
  }

  /** Whether `source` is a module of the root package, the program's own code. */
  inRootPackage(source: SourceFile): boolean {
    for (const unit of this.modules) {
      if (unit.source === source) {
        return unit.packageName === ROOT_PACKAGE
      }
    }
    return false
  }

  /** Every module's enum table, keyed for the emitter now that no name is resolved (`CheckedProgram.keyEnumsBySymbol`). */
  keyEnumsBySymbol(): void {
    const every: EnumInfo[] = []
    for (const unit of this.modules) {
      for (const info of unit.checker.program.enumList) {
        if (info.origin === unit.source) {
          every.push(info)
        }
      }
    }
    if (every.length === 0) {
      return
    }
    for (const unit of this.modules) {
      unit.checker.program.keyEnumsBySymbol(every)
    }
  }

  /**
   * WP32 (docs/wp32-map.md §4.2): one module declares a `Map` or `Set` of its
   * own and another names the global one. Each module's own is legal by itself
   * — it shadows the global, as it does under `tsc` — and a private class or
   * interface keeps that name beside the global one, under a symbol of its own
   * (WP57 S3d, `qualifyClashingStructs`). An exported one, and any one under
   * `--no-strict-exports`, keeps its bare symbol, so the two would be one struct
   * type and one set of method symbols. That is refused at the declaration,
   * naming the first module that uses the global, once per declaring module and
   * name. Using it means importing it from `nish/collections`, which the
   * implicit import and an explicit one both are.
   */
  rejectCollectionsClash(): void {
    for (const unit of this.modules) {
      if (!unit.checker.program.isCollections()) {
        this.reportCollectionClash(unit, "Map")
        this.reportCollectionClash(unit, "Set")
      }
    }
  }

  /** The refusal for one name, when `unit` declares it and another module uses the global. */
  reportCollectionClash(unit: ModuleUnit, name: string): void {
    const at = declarationNameOf(unit.checker.program, name)
    if (at === null || unit.checker.program.qualifiesStruct(name)) {
      return
    }
    let user: ModuleUnit | null = null
    for (const other of this.modules) {
      if (user === null && other !== unit && importsCollection(other.checker.program, name)) {
        user = other
      }
    }
    if (user === null) {
      return
    }
    this.sink.report(
      unit.source,
      at.start,
      at.end,
      `\`${name}\` is declared here and ${user.name} uses the global \`${name}\`; only a private class or interface, under \`--strict-exports\`, may share a global one's name (rename this one)`
    )
  }

  /**
   * WP29 P1: every `parallelMapInto` and `parallelReduce` call, against the
   * rules that make its region safe on several threads (`src/features/parallel/parallel.ts`).
   * They ask the whole-program facts about the body, so they run here, after
   * the fixpoint `reportArenaLoops` has already paid for, and each refusal is
   * reported at the call that asked for the region. A call the rules admit
   * whose body allocates gets NL9012 there instead (`allocationWarning`).
   */
  checkParallel(): void {
    const facts = this.analyze()
    this.checkScopes(facts)
    this.checkSecrets(facts)
    this.checkRegions(facts)
    this.checkBuilders(facts)
    this.checkReferenceSites(facts)
    for (const unit of this.modules) {
      const program = unit.checker.program
      for (const call of program.parallelCalls) {
        const sig = call.sig
        const instance = sig.instance
        const fn = parallelBodyOf(sig)
        if (instance === null || fn === null) {
          continue
        }
        // `U` for a map, `T` for a reduce: the last type argument either way.
        const result = instance.typeArgs[instance.typeArgs.length - 1]
        const args = call.node.children[1].children
        const identity = args.length > 2 ? args[2] : call.node
        const messages: string[] = []
        messages.push(resultMessage(program, this.table, sig, fn, result, call.node))
        messages.push(reachesDstMessage(this.table, program, sig, fn))
        messages.push(captureReachesDstMessage(this.table, program, sig, fn, call.dst))
        messages.push(sharedWriteMessage(program, this.table, sig, fn, facts, call.node))
        messages.push(bodyLockMessageFor(program, this.table, call.node, sig, fn, facts))
        messages.push(arenaMessage(sig, fn, facts))
        messages.push(threadMakerMessage(intrinsicName(sig), fn, facts))
        messages.push(escapeMessage(program, this.table, sig, fn, facts, call.node))
        messages.push(
          reduceMessage(sig, fn, identity, program.source.text.substring(identity.start, identity.end))
        )
        let refused = false
        for (const message of messages) {
          if (message.length > 0) {
            this.sink.report(program.source, call.node.start, call.node.end, message)
            refused = true
          }
        }
        // A body the rules admit may still allocate, recycled per element
        // (`scopeParallelBodies`); that costs every element, and it is said once
        // the call is known to compile.
        const warning = allocationWarning(this.table, sig, fn, result, facts)
        if (!refused && warning.length > 0) {
          this.sink.reportPerformance(program.source, call.node.start, call.node.end, warning)
        }
      }
    }
  }

  /**
   * WP51 §2.2: a call through a reference whose set holds a member that keeps
   * an argument and one that does not is refused, since the dispatcher's
   * facts are its arms' join and every call would lose the argument's stack
   * place; a set past eight members is warned, naming the stores that
   * widened it. Both read the facts the attribute fixpoint settled.
   */
  checkReferenceSites(facts: FactsTable): void {
    for (const unit of this.modules) {
      const program = unit.checker.program
      let s = 0
      while (s < program.refSites.length) {
        const call = program.refSites[s]
        const dispatcher = program.refSiteDispatchers[s]
        const members = dispatcher.refMembers
        const via = program.refSiteVia[s]
        const shown = program.refSiteShown[s]
        let atNode = call
        let atSource = program.source
        if (s < program.refSiteAt.length && s < program.refSiteAtSource.length) {
          atNode = program.refSiteAt[s]
          atSource = program.refSiteAtSource[s]
        }
        const arity = members.length > 0 ? members[0].writtenArity() : 0
        let refused = false
        let i = 0
        while (i < arity && !refused) {
          // Only a value with storage behind it has a place to lose: a
          // scalar argument is a register, whatever a member's facts say of
          // its name. A `Result`, a maybe, a region handle and a vector may
          // each carry one, so they count with pointers and nullables.
          const type = members.length > 0 ? members[0].paramTypes[i] : 0
          const t = this.table
          const placed =
            t.isPointer(type) ||
            t.isNullable(type) ||
            t.isResult(type) ||
            t.isMaybe(type) ||
            t.isRegion(type) ||
            t.isVector(type)
          let keeper = -1
          let other = -1
          let keeperSig: FunctionSig | null = null
          let otherSig: FunctionSig | null = null
          // WP93 S1: an argument read out of a field or an element is on the
          // heap already, so the join has no stack place to take from it.
          const judged: FunctionSig[] = placed && !readsStoredValue(call, i) ? members : []
          let k = 0
          for (const member of judged) {
            // The fact escape analysis reads of a callee (`calleeCaptures`):
            // a pointer's `outlives` also holds when it is passed on to a
            // function that keeps it, which `escaping` alone does not see.
            // A member with no facts keeps, as it does there.
            const f = facts.get(member.name)
            const name = member.paramNames[i]
            const pointer: PointerParamFacts | null = f?.pointerParam(name) ?? null
            const keeps = f === null || (pointer !== null ? pointer.outlives : f.escaping.has(name))
            if (keeps && keeper < 0) {
              keeper = k
              keeperSig = member
            } else if (!keeps && other < 0) {
              other = k
              otherSig = member
            }
            k = k + 1
          }
          if (keeperSig !== null && otherSig !== null && keeper >= 0 && keeper < via.length) {
            const param = keeperSig.paramNames[i]
            const passedTo = passedOnlyTo(facts.get(keeperSig.name), param)
            const message = dispatcher.dynDispatcher
              ? dynJoinMessage(
                  this.table,
                  dispatcher,
                  call,
                  keeperSig,
                  otherSig,
                  param,
                  passedTo,
                  via[keeper]
                )
              : escapeJoinMessage(
                  shown,
                  keeperSig.sourceName,
                  otherSig.sourceName,
                  param,
                  passedTo,
                  via[keeper]
                )
            this.sink.report(atSource, atNode.start, atNode.end, message)
            refused = true
          }
          i = i + 1
        }
        if (!refused && members.length > WIDE_SET) {
          this.sink.reportPerformance(
            atSource,
            atNode.start,
            atNode.end,
            dispatcher.dynDispatcher
              ? dynWideMessage(this.table, dispatcher, call, via)
              : wideSetMessage(shown, members.length, via)
          )
        }
        s = s + 1
      }
    }
  }

  /**
   * `nish:string`: a builder's bytes are freed by the exits of the scopes on its
   * own thread, so none may be made or used where another thread or an
   * interleaved task opens and closes scopes of its own.
   */
  checkBuilders(facts: FactsTable): void {
    if (this.builderIdentity.length === 0) {
      return
    }
    const programs = this.modules.map((unit) => unit.checker.program)
    for (const program of programs) {
      for (const finding of builderFindings(programs, this.table, facts, program)) {
        this.sink.report(program.source, finding.node.start, finding.node.end, finding.message)
      }
    }
  }

  /**
   * `nish:region`: what the function a region runs may do there, and where a
   * `Region` may not travel (`src/features/region/rules.ts`). The function's own rules
   * are reported at the call that ran it, a store that breaks them at the
   * store; a handle that reaches another thread at the call or send that
   * hands it over.
   */
  checkRegions(facts: FactsTable): void {
    const programs: CheckedProgram[] = []
    for (const unit of this.modules) {
      programs.push(unit.checker.program)
    }
    const fresh = new FreshResults(programs, this.table, facts)
    const scopeName = scopeSymbol(programs)
    const table = this.table
    // A `child` call is judged after every `enter` walk has said where it is made.
    const sites = new ChildSites()
    for (const unit of this.modules) {
      for (const call of unit.checker.program.regionCalls) {
        if (isChildMaker(regionRoleOf(call.sig))) {
          sites.childTypes.push(call.sig.returnType)
        }
      }
    }
    // Which handles are plain matters only to a program that makes a child.
    for (let i = 0; i < this.modules.length && sites.childTypes.length > 0; i++) {
      const program = this.modules[i].checker.program
      sites.scan(program, program.file)
    }
    for (const unit of this.modules) {
      const program = unit.checker.program
      for (const call of program.regionCalls) {
        if (isChildMaker(regionRoleOf(call.sig))) {
          continue
        }
        const findings = regionCallFindings(
          programs,
          table,
          facts,
          program,
          call.node,
          call.sig,
          scopeName,
          fresh,
          sites
        )
        for (const finding of findings) {
          this.sink.report(finding.program.source, finding.node.start, finding.node.end, finding.message)
        }
      }
      for (const call of program.asyncSpawns) {
        for (const finding of taskFindings(programs, table, facts, program, call.node, call.sig, fresh)) {
          this.sink.report(finding.program.source, finding.node.start, finding.node.end, finding.message)
        }
      }
      const crossings: ParallelCall[] = []
      for (const call of program.spawnCalls) {
        crossings.push(call)
      }
      for (const call of program.parallelCalls) {
        crossings.push(call)
      }
      for (const call of crossings) {
        const fn = parallelBodyOf(call.sig)
        const instance = call.sig.instance
        if (fn === null || instance === null) {
          continue
        }
        const types: i32[] = []
        for (const type of instance.typeArgs) {
          types.push(type)
        }
        for (const type of fn.paramTypes) {
          types.push(type)
        }
        types.push(fn.returnType)
        for (const type of types) {
          if (holdsRegion(programs, table, type)) {
            const what = `A value \`${fn.sourceName}\` is handed or answers on another thread`
            this.sink.report(
              program.source,
              call.node.start,
              call.node.end,
              crossingMessage(table, what, type)
            )
            break
          }
        }
      }
      for (const call of program.channelSends) {
        for (const type of call.sig.paramTypes) {
          if (holdsRegion(programs, table, type)) {
            const what = "The value a channel sends to another thread"
            this.sink.report(
              program.source,
              call.node.start,
              call.node.end,
              crossingMessage(table, what, type)
            )
            break
          }
        }
      }
    }
    for (const unit of this.modules) {
      const program = unit.checker.program
      for (const call of program.regionCalls) {
        if (!isChildMaker(regionRoleOf(call.sig))) {
          continue
        }
        const findings = regionCallFindings(
          programs,
          table,
          facts,
          program,
          call.node,
          call.sig,
          scopeName,
          fresh,
          sites
        )
        for (const finding of findings) {
          this.sink.report(finding.program.source, finding.node.start, finding.node.end, finding.message)
        }
      }
    }
  }

  /**
   * `nish:secret`: the function every `expose` and `exposeWith` runs reaches
   * no I/O and no C, keeps nothing of the value, writes nothing it is handed,
   * and declares a result that holds no `Secret` (`exposeMessages`). Those are
   * questions about the function's whole closure, so they are asked of the
   * same facts the parallel rules read, at the call that ran it. So are the
   * questions a `secret(v)` left (`SecretNeed`): whether a callee answers a
   * value nothing else holds, and whether one keeps what it is handed.
   */
  checkSecrets(facts: FactsTable): void {
    const programs: CheckedProgram[] = []
    for (const unit of this.modules) {
      programs.push(unit.checker.program)
    }
    const fresh = new FreshResults(programs, this.table, facts)
    for (const unit of this.modules) {
      const program = unit.checker.program
      for (const call of program.exposeCalls) {
        for (const message of exposeMessages(this.table, facts, this.runtime, call.sig)) {
          this.sink.report(program.source, call.node.start, call.node.end, message)
        }
      }
      // One refusal per `secret(v)`: the first question its value fails.
      const refused: Node[] = []
      for (const need of program.secretNeeds) {
        if (refused.indexOf(need.site) >= 0) {
          continue
        }
        const message = secretNeedMessage(fresh, need)
        if (message.length > 0) {
          this.sink.report(program.source, need.site.start, need.site.end, message)
          refused.push(need.site)
        }
      }
    }
  }

  /**
   * WP29 P2: every scope is joined, because none can leave the block that
   * declares it (`scopeFindings`), and every task is one that may run beside
   * the others: the rules a data-parallel body is held to, less the ones about
   * an element's arena, which a task does not share (`src/features/parallel/parallel.ts`). And
   * nothing a `using a = arena()` block allocates outlives the block
   * (`arenaBlockFindings`, escape.ts), which needs the same facts.
   */
  checkScopes(facts: FactsTable): void {
    for (const unit of this.analysisUnits) {
      for (const finding of arenaBlockFindings(unit, this.table, facts)) {
        this.sink.report(unit.program.source, finding.node.start, finding.node.end, finding.message)
      }
    }
    const programs: CheckedProgram[] = []
    for (const unit of this.modules) {
      programs.push(unit.checker.program)
    }
    const summaries = channelSummaries(programs)
    for (const unit of this.modules) {
      const program = unit.checker.program
      for (const finding of scopeFindings(programs, program, this.table, facts, summaries)) {
        if (finding.edits.length > 0) {
          this.sink.reportFix(
            program.source,
            finding.node.start,
            finding.node.end,
            finding.message,
            finding.edits
          )
        } else {
          this.sink.report(program.source, finding.node.start, finding.node.end, finding.message)
        }
      }
      for (const call of program.spawnCalls) {
        const fn = parallelBodyOf(call.sig)
        if (fn === null) {
          continue
        }
        const messages: string[] = []
        messages.push(taskArgumentMessage(program, this.table, call.sig))
        messages.push(taskMutexMessageFor(this.table, program, call.sig, call.node))
        // A task with no destination answers nothing; one with a destination answers a scalar.
        messages.push(
          isVoidSpawn(call.sig)
            ? voidTaskResultMessage(program, this.table, fn, call.node)
            : taskResultMessage(program, this.table, fn, fn.returnType, call.node)
        )
        // A task handed a closure is refused for that (NL2893), and its call through it is the same mistake.
        if (!taskArgumentHoldsClosure(program, this.table, call.sig)) {
          messages.push(sharedWriteMessage(program, this.table, call.sig, fn, facts, call.node))
        }
        messages.push(arenaMessage(call.sig, fn, facts))
        messages.push(threadMakerMessage(intrinsicName(call.sig), fn, facts))
        // The one with a fix: a scalar answer nothing stores gets a destination to store it in.
        const none: Edit[] = []
        const edits = isVoidSpawn(call.sig)
          ? destinationEdits(program, this.table, unit.parents, call.node, fn)
          : none
        for (let i = 0; i < messages.length; i++) {
          const message = messages[i]
          if (message.length > 0 && i === 2 && edits.length > 0) {
            this.sink.reportFix(program.source, call.node.start, call.node.end, message, edits)
          } else if (message.length > 0) {
            this.sink.report(program.source, call.node.start, call.node.end, message)
          }
        }
      }
    }
  }

  /**
   * The performance warnings that need the whole-program facts: a loop over
   * a call that leaves arena memory behind, in a function that gets no
   * automatic scope (`arenaLoopFindings`, escape.ts), and a function of the
   * root package that keeps an allocation on every call and is called directly
   * by a pass of a loop that releases nothing (`keptMemoryFindings`), wherever
   * that loop is: a dependency's event loop calls the program's handler. It
   * is reported here, at the end of checking, so that it reaches the report
   * with every other warning, which the driver prints before it emits
   * anything. The analysis is the one `emit` runs, memoised by `analyze`, so
   * it is not paid twice.
   */
  reportArenaLoops(): void {
    const facts = this.analyze()
    for (const unit of this.analysisUnits) {
      for (const finding of arenaLoopFindings(unit, facts)) {
        this.sink.reportPerformance(
          unit.program.source,
          finding.node.start,
          finding.node.end,
          finding.message
        )
      }
    }
    const roots: AnalysisUnit[] = []
    for (const unit of this.analysisUnits) {
      if (this.inRootPackage(unit.program.source)) {
        roots.push(unit)
      }
    }
    if (!mayKeepMemory(roots, facts)) {
      return
    }
    const reached = loopReachedFunctions(this.analysisUnits, this.table, facts)
    for (const unit of roots) {
      for (const finding of keptMemoryFindings(unit, this.table, facts, reached)) {
        this.sink.reportPerformance(
          unit.program.source,
          finding.node.start,
          finding.node.end,
          finding.message
        )
      }
    }
  }

  /**
   * WP96 S4: NL2828 and NL2829, a call whose constant arguments make its
   * callee's contract, window or fault guard fire, so that it panics every
   * time it runs (`src/contracts/violation.ts`). The facts walk collected them
   * (`FunctionFacts.contractBreaks`), in the analysis `reportArenaLoops` has
   * already run whatever `--allow-panics` says, so the error holds under
   * every rule and costs no second walk. A generic's instances share its
   * nodes, so each node is reported once.
   */
  reportContractBreaks(): void {
    const facts = this.analyze()
    const seen = new StringSet()
    for (const unit of this.analysisUnits) {
      const source = unit.program.source
      for (const sig of unit.program.functions) {
        const own: FunctionFacts | null = sig.definedIn(source) ? facts.get(sig.name) : null
        if (own === null) {
          continue
        }
        for (const broken of own.contractBreaks) {
          if (seen.add(`${source.path}:${broken.node.id}`)) {
            this.sink.report(source, broken.node.start, broken.node.end, broken.message)
          }
        }
      }
    }
  }

  /**
   * NL9018: an unbounded loop in the program's own code whose passes keep
   * what they allocate (`unboundedPassFindings`, arena-report.ts). Only the
   * root package's modules, the scope of `--explain-memory`: a dependency's
   * loop is not the program author's to rewrite. A site another retention
   * warning already reports, at the expression or statement that holds it, is
   * left to that warning, so this runs after every one of them is in.
   */
  reportUnboundedPasses(): void {
    const facts = this.analyze()
    const drops = new CalleeDrops(this.analysisUnits, facts)
    for (const unit of this.analysisUnits) {
      drops.theirs.push(!this.inRootPackage(unit.program.source))
    }
    for (const unit of this.analysisUnits) {
      const source = unit.program.source
      if (!this.inRootPackage(source)) {
        continue
      }
      const named: i32[] = []
      for (const warning of this.sink.warnings) {
        if (warning.source === source && isRetentionCode(codeFor("performance", warning.text))) {
          named.push(warning.start)
        }
      }
      for (const finding of unboundedPassFindings(unit, this.table, facts, named, drops)) {
        this.sink.reportPerformance(source, finding.node.start, finding.node.end, finding.message)
      }
    }
  }

  /**
   * The WP33 portability warnings (`src/portability/portability.ts`), under
   * `--warn-portability` only. Last in `check`, after every error is in, so a
   * program that does not compile is never walked; over the analysis units
   * `reportArenaLoops` has already built, because they carry the parent links
   * a row reads.
   */
  reportPortability(): void {
    for (const unit of this.analysisUnits) {
      for (const finding of portabilityFindings(unit, this.table, this.opts)) {
        this.sink.reportPortabilityReview(
          unit.program.source,
          finding.node.start,
          finding.node.end,
          finding.message,
          finding.review
        )
      }
    }
  }

  /**
   * WP49: the whole-program rules of `async`, once every body is checked and
   * every await edge is known — no recursion through `await` (a cycle is
   * reported at the await that closes it, in the module that wrote it), and
   * no `async` in a wasm build, whose module has no event loop to resume a
   * task.
   */
  rejectAsync(): void {
    const functions: FunctionSig[] = []
    for (const unit of this.modules) {
      for (const fn of unit.checker.program.functions) {
        if (fn.isAsync()) {
          functions.push(fn)
        }
      }
    }
    // Only an async function has await edges, so a program with none has nothing to check.
    if (functions.length === 0) {
      return
    }
    if (writesAddonShim(this.opts)) {
      for (const unit of this.modules) {
        waitForSpawned(unit.checker.program, this.opts)
      }
    }
    for (const cycle of rejectAwaitCycles(functions)) {
      this.unitOf(cycle.fn).checker.ctx.error(cycle.site, cycle.message)
    }
    if (this.sink.hasErrors()) {
      return
    }
    if (isWasmBuild(this.opts)) {
      const fn = functions[0]
      this.unitOf(fn).checker.ctx.error(
        fn.decl,
        `\`async\` function \`${fn.sourceName}\` cannot be built for wasm: a task is resumed by the native event loop, which a wasm module does not have`
      )
    }
  }

  /** The module `fn` is checked in: the one whose source it came from, or the entry. */
  unitOf(fn: FunctionSig): ModuleUnit {
    const origin = fn.origin
    if (origin !== null) {
      for (const unit of this.modules) {
        if (origin === unit.source) {
          return unit
        }
      }
    }
    return this.entry()
  }

  /** Whether a module of the program allocates from arenas of its own: `nish/threads` or `nish:region`. */
  loadsArenas(): boolean {
    return this.modules.some(
      (unit) => unit.checker.program.regionLibrary || isThreadsModule(unit.checker.program)
    )
  }

  /**
   * WP55 §4.2: root storage in a program that also loads `nish/threads` or
   * `nish:region`, each of which allocates from an arena of its own that a
   * root could be left pointing into once it is freed.
   */
  rejectRootWithArenas(): void {
    if (!this.loadsArenas()) {
      return
    }
    for (const unit of this.modules) {
      for (const info of unit.checker.program.constantList) {
        if (info.root && info.origin === unit.checker.program.source) {
          this.sink.report(
            info.origin,
            info.decl.start,
            info.decl.end,
            `Root storage \`${info.name}\` cannot be kept in a program that loads \`nish/threads\` or \`nish:region\`: a thread and a region allocate from arenas of their own, and a root could be left pointing into one that is freed; keep that work in a program of its own`
          )
        }
      }
    }
  }

  /**
   * WP55 §4.2: root storage in a build that writes a native shim
   * (`--emit-napi`, `--emit-napi-async`, `--emit-header`). The shim releases
   * the arena after every call that passes a string or an array
   * (`src/interop/napi.ts`), which frees what a root reaches, and only a page
   * module's loader keeps it instead.
   */
  rejectRootInShim(): void {
    const opts = this.opts
    if (opts.emitNapi.length === 0 && opts.emitNapiAsync.length === 0 && opts.emitHeader.length === 0) {
      return
    }
    for (const unit of this.modules) {
      for (const info of unit.checker.program.constantList) {
        if (info.root && info.origin === unit.checker.program.source) {
          this.sink.report(
            info.origin,
            info.decl.start,
            info.decl.end,
            `Root storage \`${info.name}\` cannot be kept in a build that writes a native shim (\`--emit-napi\`, \`--emit-napi-async\` or \`--emit-header\`): the shim releases the arena after a call that passes a string or an array, which would free what the root reaches; keep root storage in a native program or a page module`
          )
        }
      }
    }
  }

  /**
   * WP28 C1: an exported function, method or constructor with overload
   * signatures, in a build that describes the program to C or Node
   * (`--emit-header`, `--emit-napi`, `--emit-napi-async`, `--emit-dts`). The
   * signatures are lifted out before the checker runs, so a header or `.d.ts`
   * would spell the implementation's signature, which a caller may not call.
   */
  rejectOverloadsInInterop(): void {
    const opts = this.opts
    if (
      opts.emitNapi.length === 0 &&
      opts.emitNapiAsync.length === 0 &&
      opts.emitHeader.length === 0 &&
      opts.emitDts.length === 0
    ) {
      return
    }
    for (const unit of this.modules) {
      const program = unit.checker.program
      for (const sig of program.functions) {
        if (sig.exported) {
          this.refuseOverloadedExport(program.source, sig, sig.sourceName)
        }
      }
    }
  }

  /** NL2802: `sig` has overload signatures and is described to C or Node. */
  refuseOverloadedExport(source: SourceFile, sig: FunctionSig, shown: string): void {
    if (sig.overloads.length === 0) {
      return
    }
    this.sink.report(
      source,
      sig.decl.start,
      sig.decl.end,
      `\`${shown}\` has overload signatures and cannot be described to C or Node (\`--emit-header\`, \`--emit-napi\` or \`--emit-dts\`): a header or declaration file would spell only the implementation's signature, which a caller may not call; export a function per signature`
    )
  }

  /**
   * WP55 §4.2: root storage in a WASI build that writes a loader
   * (`--emit-dts`). The loader releases the arena after every call, and only
   * a page module (`buildsPageModule`) emits the `nish_root_keep` a loader
   * calls in its place, so what a root reaches would be freed.
   */
  rejectRootInWasiLoader(): void {
    const opts = this.opts
    if (opts.emitDts.length === 0 || !isWasmBuild(opts) || buildsPageModule(opts)) {
      return
    }
    for (const unit of this.modules) {
      for (const info of unit.checker.program.constantList) {
        if (info.root && info.origin === unit.checker.program.source) {
          this.sink.report(
            info.origin,
            info.decl.start,
            info.decl.end,
            `Root storage \`${info.name}\` cannot be kept in a WASI build that writes a loader (\`--emit-dts\`): its loader releases the arena after every call, which would free what the root reaches; build the page module freestanding (\`--target wasm32\`) or as an \`--emit-dts\` compile for the host`
          )
        }
      }
    }
  }

  /**
   * WP18 G5 + WP21 section 9c: the struct-symbol rule, one pass later.
   *
   * An instantiation is named after its template's symbol, so two templates
   * that share the symbol `Holder` and are both instantiated at `i32` produce
   * two different `%struct.Holder$i32`. `declaredStructs` catches that when
   * both instantiations came from a *signature*, because it runs before bodies
   * are checked; an instantiation a body asked for does not exist yet then, so
   * the set is only final here.
   *
   * It has to be caught rather than left: the second module's registration
   * replaces the layout the first one's objects were built with, so a field
   * read through an imported signature lands on the wrong offset. That is a
   * miscompile, not a link error.
   *
   * WP57 S3d leaves few pairs to catch: a private template another module's
   * name clashes with is qualified (`qualifyClashingStructs`), so what still
   * shares a symbol is two exported templates, two under
   * `--no-strict-exports`, and two private ones whose module paths qualify to
   * one symbol. Whether the two are in one package makes no difference.
   *
   * One message per template rather than per instantiation: two modules that
   * both declare `Holder<T>` and both use it at `i32` and at `string` have made
   * one mistake, not two.
   */
  rejectInstantiatedStructClashes(): void {
    const owners = new StringMap()
    const ownerPackages: string[] = []
    // `<package> <name>` -> the path of the first module of that package to
    // own the instantiation, as in `declaredStructs`.
    const packageOwners = new StringMap()
    const packageOwnerPaths: string[] = []
    const reported = new StringSet()
    for (const unit of this.modules) {
      for (const instance of unit.checker.program.structInstantiationList) {
        // The module that declares the template owns every instantiation of
        // it, whoever the annotation was written by.
        if (instance.template.origin !== unit.source) {
          continue
        }
        const name = instance.info.symbol
        // A template is one declaration in one module, so its module's path and
        // its own name name it uniquely -- which is the object identity stage0
        // keys this set on.
        const templateKey = `${unit.path}#${instance.template.sourceName}`
        const key = `${unit.packageName} ${name}`
        const inPackage = packageOwners.get(key, -1)
        if (inPackage < 0) {
          packageOwners.set(key, packageOwnerPaths.length)
          packageOwnerPaths.push(unit.name)
        } else if (inPackage < packageOwnerPaths.length) {
          // Its own package's first owner before anybody's, so that a clash
          // inside one package is named as one even when another package
          // owned the name before either module.
          const first = packageOwnerPaths[inPackage]
          if (reported.add(templateKey)) {
            this.reportTemplateClash(unit, instance.template, first)
          }
          continue
        }
        const seen = owners.get(name, -1)
        if (seen < 0) {
          owners.set(name, ownerPackages.length)
          ownerPackages.push(unit.packageName)
          continue
        }
        // Not this package's first, which was compared above, so another's.
        if (!reported.add(templateKey)) {
          continue
        }
        this.reportPackageClash(unit, instance.info, instance.template.decl, ownerPackages[seen])
      }
    }
  }

  /**
   * Every class and interface declared anywhere in the program, by type, and
   * the refusal of a symbol declared twice.
   *
   * A struct's identity is its symbol -- `%struct.<symbol>`, and type equality
   * compares type ids interned by symbol. `qualifyClashingStructs` has already
   * given a private one whose name another module also declares a symbol of its
   * own (WP57 S3d), so what still shares one is two exported declarations of
   * `Base`, any two under `--no-strict-exports`, and two private ones whose
   * modules' paths spell one qualifier. Left alone, a value of one is accepted
   * where the other is expected and its fields are read at the other's offsets,
   * with no diagnostic (#193). So the second declaration is refused, once per
   * symbol per module, naming the module that declared it first.
   *
   * Across packages the words are docs/wp21-packages.md section 7's, for a
   * declared struct and an instantiation alike. Inside one package a second
   * instantiation of one name is refused at its template, once, in the words
   * `rejectInstantiatedStructClashes` uses for one a body asked for later,
   * because the mistake is the template's name.
   *
   * A declaration is compared with the first one of its symbol in its own
   * package before the first one anywhere, so that two modules of one package
   * are refused as one package's mistake even when a third package declared the
   * name before either of them. Every symbol refused inside one package goes into
   * `clashed`, so that `rejectSymbolClashes` does not report the constructor or
   * method the two classes share as a second mistake: it is the same one.
   *
   * A declared name with a `$` in it is left out: pass 1 has refused it
   * already (`rejectDollarInSymbolName`), because it is spelled like an
   * instantiation's.
   */
  declaredStructs(clashed: StringSet): StructRegistry {
    const declared = new StructRegistry()
    const owners = new StringMap()
    const ownerPackages: string[] = []
    const ownerPaths: string[] = []
    // `<package> <symbol>` -> the path of the first module of that package to
    // declare the symbol. A space cannot occur in either half.
    const packageOwners = new StringMap()
    const packageOwnerPaths: string[] = []
    const reportedTemplates = new StringSet()
    for (const unit of this.modules) {
      for (const info of unit.checker.program.structList) {
        if (info.origin !== unit.source) {
          continue
        }
        declared.add(info)
        // Already refused where it was declared, for its `$`; compared here it
        // would clash with the instantiation it is spelled like, in words
        // that name the instantiation rather than what was written.
        if (info.instance === null && isInstantiationName(info.name)) {
          continue
        }
        const key = `${unit.packageName} ${info.symbol}`
        const inPackage = packageOwners.get(key, -1)
        if (inPackage < 0) {
          packageOwners.set(key, packageOwnerPaths.length)
          packageOwnerPaths.push(unit.name)
        } else if (inPackage < packageOwnerPaths.length) {
          // The range test, and reading the path before any call, let the
          // prover drop the check.
          const first = packageOwnerPaths[inPackage]
          const instance = info.instance
          if (instance === null) {
            this.reportStructClash(unit, info, first)
          } else if (reportedTemplates.add(`${unit.path}#${instance.template.sourceName}`)) {
            this.reportTemplateClash(unit, instance.template, first)
          }
          clashed.add(info.symbol)
          continue
        }
        const seen = owners.get(info.symbol, -1)
        if (seen < 0) {
          owners.set(info.symbol, ownerPackages.length)
          ownerPackages.push(unit.packageName)
          ownerPaths.push(unit.name)
        } else if (ownerPackages[seen] !== unit.packageName) {
          this.reportPackageClash(unit, info, info.decl, ownerPackages[seen])
        }
      }
    }
    return declared
  }

  /** The refusal of a class or interface that `first`, a module of its package, also declares. */
  reportStructClash(unit: ModuleUnit, info: StructInfo, first: string): void {
    const at = info.decl.children[0]
    const what = info.kind === STRUCT_CLASS ? "Class" : "Interface"
    this.sink.report(
      unit.source,
      at.start,
      at.end,
      `${what} \`${this.table.typeName(info.type)}\` is also declared in ${first}${this.structClashReason(info.symbol, info.qualified)}; two classes or interfaces may not share one symbol, because a struct type is identified by its symbol`
    )
  }

  /** The refusal of a class or interface, declared at `decl`, that the package `owner` also declares. */
  reportPackageClash(unit: ModuleUnit, info: StructInfo, decl: Node, owner: string): void {
    const at = decl.children[0]
    const what = info.kind === STRUCT_CLASS ? "Class" : "Interface"
    const here = describePackage(unit.packageName)
    const there = describePackage(owner)
    this.sink.report(
      unit.source,
      at.start,
      at.end,
      `${what} \`${this.table.typeName(info.type)}\` is declared in package ${there} and again in package ${here}; ${this.packageClashReason()}, so two packages cannot both declare it`
    )
  }

  /**
   * The refusal of a generic class or interface that another module of its
   * package also declares, at the later template's name. It is the sentence
   * `rejectSymbolClashes` writes for a generic function, with the noun
   * changed: the same rule one level up.
   */
  reportTemplateClash(unit: ModuleUnit, template: StructTemplateInfo, first: string): void {
    const at = template.decl.children[0]
    const kindWord = template.kind === STRUCT_CLASS ? "class" : "interface"
    this.sink.report(
      unit.source,
      at.start,
      at.end,
      `Generic ${kindWord} \`${template.sourceName}\` is also declared in ${first}${this.structClashReason(template.symbol, template.qualified())}; two generic classes or interfaces may not share one symbol, because an instantiation is named after its template`
    )
  }

  /**
   * Why two structs of one package came out with one symbol (WP57 S3d): both
   * are private and their modules' paths spell one qualifier, or nothing was
   * qualified because both are exported or `--strict-exports` is off.
   */
  structClashReason(symbol: string, qualified: boolean): string {
    if (qualified) {
      return `, and both modules' paths qualify it to one symbol, \`${symbol}\`, so rename one of the modules or one of the two`
    }
    if (this.opts.strictExports) {
      return ", and both are exported, so each keeps its bare name as its symbol"
    }
    return ", and under `--no-strict-exports` every class and interface keeps its bare name as its symbol"
  }

  /** The same for two packages, whose qualified symbols never meet: each carries its package's prefix. */
  packageClashReason(): string {
    return this.opts.strictExports
      ? "an exported class or interface name is still program-wide"
      : "under `--no-strict-exports` a class or interface name is still program-wide"
  }

  /** Whether any module of the program declares module storage. */
  hasStorage(): boolean {
    for (const unit of this.modules) {
      for (const info of unit.checker.program.constantList) {
        if (info.storage) {
          return true
        }
      }
    }
    return false
  }

  /**
   * WP50 S3 (§6): whether the program is written for `--profile wasm-host`'s
   * panic guard, by importing a host module or declaring module storage. Only
   * then are its wasm32 panic sites tagged (so the link routes them to the
   * page's `nish.panic` import) and its loader guarded (`loaderGuarded`); any
   * other program keeps its `.wasm`, loader and `.d.ts` as they were.
   */
  guardsPanics(): boolean {
    for (const unit of this.modules) {
      if (unit.checker.program.source.host) {
        return true
      }
    }
    return this.hasStorage()
  }

  /** WP55: whether any module declares root storage, whatever the target. */
  holdsRoots(): boolean {
    for (const unit of this.modules) {
      for (const info of unit.checker.program.constantList) {
        if (info.root) {
          return true
        }
      }
    }
    return false
  }

  /**
   * WP55: every root storage's symbol, in module order, when the build makes
   * a page module, whose loader keeps what the roots reach between calls; a
   * native build's arena is never released across calls, so it keeps nothing.
   */
  rootSymbols(): string[] {
    const out: string[] = []
    if (!buildsPageModule(this.opts)) {
      return out
    }
    for (const unit of this.modules) {
      const program = unit.checker.program
      for (const info of program.constantList) {
        if (info.root && info.origin === program.source) {
          out.push(info.storageSymbol)
        }
      }
    }
    return out
  }

  /**
   * WP50 §5.1: each module storage's symbol, `nish_storage_<module>_<name>`
   * by its module's place in `modules`, so two modules that each declare a
   * `cache` link, and no storage meets a C symbol such as libc's `write`.
   * `storageLayouts` numbers the modules the same way.
   */
  nameStorage(): void {
    let k = 0
    while (k < this.modules.length) {
      const program = this.modules[k].checker.program
      for (const info of program.constantList) {
        if (info.storage && info.origin === program.source) {
          info.storageSymbol = `nish_storage_${k}_${info.name}`
        }
        if (info.table && info.origin === program.source) {
          info.storageSymbol = `nish_const_${k}_${info.name}`
        }
      }
      k = k + 1
    }
  }

  /**
   * WP57 S1 (`docs/wp57-module-scoped-names.md` §4): give each private free
   * function whose bare symbol another of its package's free functions or
   * templates also takes -- or, for a `main` outside the entry, the entry
   * wrapper -- its module-qualified symbol, `<prefix><qualifier>$.<name>`. An
   * exported party keeps its bare symbol, so what a C caller or another
   * package links against never moves, and two exported parties are still
   * refused by `rejectSymbolClashes`, which runs over the final symbols.
   *
   * Nothing qualifies under `--no-strict-exports`: every function is then
   * external, and an external symbol is the name as written. A program with no
   * clash is not touched, which is why no existing program's IR moves.
   * Templates are named when instantiated, by the same predicate.
   */
  qualifyClashingSymbols(peers: CheckContext[]): void {
    const entryName = this.entry().name
    for (const unit of this.modules) {
      unit.checker.qualifyClashing(peers, unit.name, entryName)
    }
  }

  /**
   * A function's *symbol* must be unique across the program whether or not it
   * is exported, and the entry wrapper reserves `main` as well. An external
   * symbol is global to the link, and even an `internal` one reaches
   * `analyzeFunctions`, which keys the whole-program fact fixpoint by that
   * symbol: a duplicate would make two functions share one set of attributes,
   * so this check does not consult `--strict-exports`.
   *
   * WP21 S1 is what turned "name" into "symbol" there. A symbol carries its
   * package's prefix, so the *name* has to be unique only within its package,
   * which is what lets two packages each keep a private `helper()`; the check
   * itself is unchanged, because two packages can no longer make one symbol
   * out of one name. A program of one package is every program that existed
   * before packages did, and for it the rule, the message and the emitted
   * symbol are all exactly what they were.
   *
   * WP57 S1 did the same one level down: `qualifyClashingSymbols` has already
   * given a clashing private function its module-qualified symbol, so two
   * modules' private `add` arrive here as `helper$.add` and `main$.add` and do
   * not clash. What still does is two exported functions, anything under
   * `--no-strict-exports` (nothing is qualified there) and two qualified
   * symbols that come out alike (`clashMessage` words each).
   *
   * A `declare function` is not a package's symbol but C's, so it keeps its
   * name in every package and two packages can make one key of it. That is
   * accepted when the two declarations agree on their types, because a foreign
   * signature's facts are read off those types and so are the same facts, and
   * otherwise refused (NL3039). A definition whose symbol is the declared C
   * name is refused too (NL3040), but by `rejectForeignShadows`, once
   * `spellCSymbolsApart` has given every definition its final symbol.
   *
   * A constructor or method of a class in `clashed` is skipped: `declaredStructs`
   * has already refused the second class, and the member the two share is a
   * consequence of that one mistake rather than a second one. The class's symbol
   * is enough of a key, because a member symbol carries its package's prefix, so
   * only two classes of one package can share one.
   */
  rejectSymbolClashes(clashed: StringSet): void {
    const owners = new StringMap()
    const ownerSigs: (FunctionSig | null)[] = []
    const ownerModules: ModuleUnit[] = []
    const declared = new StringMap()
    const declaredSigs: FunctionSig[] = []
    const declaredModules: ModuleUnit[] = []
    const entry = this.entry()
    const hasWrapper = entry.checker.program.entryMain !== null
    if (hasWrapper) {
      owners.set("main", ownerSigs.length)
      ownerSigs.push(null)
      ownerModules.push(entry)
    }
    for (const unit of this.modules) {
      // A template's instantiations are named after it (`identity$i32`), so two
      // modules declaring the same generic would produce the same symbols. The
      // template's own name is what has to be unique, and it is checked here
      // with the functions because the rule is the same rule (WP18 §3b).
      //
      // Keyed by the *package-scoped* symbol, like every other entry in this
      // map. An instantiation carries its package's prefix (`src/checker/generics.ts`,
      // `instantiate`), so `pkg_a.identity$i32` and `identity$i32` are two
      // symbols and two packages may each keep a private `identity<T>` exactly
      // as they may each keep a private `helper()`.
      for (const template of unit.checker.program.templateList) {
        // An imported template is the exporter's declaration, not a second one
        // (WP18 G7) — the same guard the loop below applies to an imported
        // signature.
        if (template.origin !== unit.source) {
          continue
        }
        const symbol = templateSymbol(entry.checker.ctx.peers, template)
        const at = owners.get(symbol, -1)
        if (at < 0) {
          owners.set(symbol, ownerSigs.length)
          ownerSigs.push(null)
          ownerModules.push(unit)
          continue
        }
        // One template literal rather than a concatenation: the code generator
        // keys a rule on the longest literal run of its message, and split at
        // the `+` the longest run was "` is also defined in ", which the three
        // whole-program duplicate messages also contain.
        this.sink.report(
          unit.source,
          template.decl.children[0].start,
          template.decl.children[0].end,
          `Generic function \`${template.sourceName}\` is also defined in ${ownerModules[at].name}; a function name must be unique across the program, and an instantiation is named after its template`
        )
      }
      for (const sig of unit.checker.program.functions) {
        if (!sig.definedIn(unit.source)) {
          continue // an imported signature is the exporter's symbol, not a second one
        }
        const owner = sig.owner
        if (owner !== null && clashed.has(owner.symbol)) {
          continue
        }
        if (sig.foreign() && !(sig.name === "main" && hasWrapper)) {
          // C's symbol, in a table of its own: a template of the name mints
          // only `name$T` symbols, and a definition is measured against it by
          // `rejectForeignShadows` once its own symbol is final.
          const seen = declared.get(sig.name, -1)
          if (seen < 0) {
            declared.set(sig.name, declaredSigs.length)
            declaredSigs.push(sig)
            declaredModules.push(unit)
          } else if (
            seen < declaredSigs.length &&
            seen < declaredModules.length &&
            !sameSignature(sig, declaredSigs[seen])
          ) {
            this.reportForeignMismatch(unit, sig, declaredSigs[seen], declaredModules[seen])
          }
          continue // agreeing: one C function declared twice, one symbol and the same facts under it
        }
        const at = owners.get(sig.name, -1)
        if (at < 0) {
          owners.set(sig.name, ownerSigs.length)
          ownerSigs.push(sig)
          ownerModules.push(unit)
          continue
        }
        const previousSig = ownerSigs[at]
        const previousModule = ownerModules[at]
        let message = ""
        if (previousSig === null) {
          message = `Function \`main\` in ${unit.name} collides with the entry wrapper \`@main\` that ${previousModule.name} needs; rename it`
        } else {
          message = clashMessage(
            this.table,
            sig,
            previousSig,
            previousModule.name,
            unit.name,
            unit.packageName,
            this.opts.strictExports
          )
        }
        // Reported, not thrown: every clash is listed.
        const at2 = nameNode(sig)
        this.sink.report(unit.source, at2.start, at2.end, message)
      }
    }
  }

  /**
   * NL3039: two `declare function`s of one C name whose types differ. Its own
   * method so the two rendered signatures are released when it returns rather
   * than kept for the rest of `rejectSymbolClashes`'s loop.
   */
  reportForeignMismatch(
    unit: ModuleUnit,
    sig: FunctionSig,
    previousSig: FunctionSig,
    previousModule: ModuleUnit
  ): void {
    const at = nameNode(sig)
    this.sink.report(
      unit.source,
      at.start,
      at.end,
      `C function \`${sig.name}\` is declared as ${signatureText(this.table, sig)} in ${unit.name} and as ${signatureText(this.table, previousSig)} in ${previousModule.name}; C has one namespace, so every \`declare function\` of one name must agree on its parameter and return types`
    )
  }

  /**
   * An object spread whose source is an interface some class implements with
   * more fields. The native copy reads the interface's fields, the prefix of
   * every implementer (`checkImplements`), where Node copies every own field
   * of the instance the value holds, so the two would build different
   * objects. Which classes implement an interface is known only once every
   * module is checked, so this runs then, over every spread any body or
   * instance recorded (`spreadCopies`).
   */
  rejectWideSpreads(): void {
    const classes: StructInfo[] = []
    for (const unit of this.modules) {
      for (const info of unit.checker.program.structList) {
        if (info.kind === STRUCT_CLASS && info.implementsInfos.length > 0) {
          classes.push(info)
        }
      }
    }
    if (classes.length === 0) {
      return
    }
    // A spread in a generic body is recorded once per instance, at one place.
    const reported = new StringSet()
    for (const unit of this.modules) {
      const program = unit.checker.program
      for (const copy of program.spreadCopies) {
        const iface = program.structByType(copy.source)
        if (iface === null || iface.kind === STRUCT_CLASS) {
          continue
        }
        const place = `${copy.file.path}:${copy.at.start}:${copy.source}`
        if (reported.has(place)) {
          continue
        }
        for (const cls of classes) {
          if (cls.fields.length > iface.fields.length && implementsDeclaration(cls, iface)) {
            this.reportWideSpread(copy, cls, cls.fields[iface.fields.length].name)
            reported.add(place)
            break
          }
        }
      }
    }
  }

  /**
   * The refusal of spread `copy`, whose interface source may hold an instance
   * of class `cls`, which carries field `extra` beyond the interface's.
   */
  reportWideSpread(copy: SpreadCopy, cls: StructInfo, extra: string): void {
    this.sink.report(
      copy.file,
      copy.at.start,
      copy.at.end,
      `Spread of \`${this.table.typeName(copy.source)}\` into \`${this.table.typeName(copy.into)}\` may ` +
        `spread an instance of \`${cls.name}\`, which implements it with field \`${extra}\` besides: Node copies every own ` +
        "field of the instance a value holds, and the native copy only the interface's, so spread a value " +
        "of a class type, or set the fields by name"
    )
  }

  /**
   * NL3040: a defined function whose symbol is a name some module declares as
   * a C function, which the link would bind both to and the fact table would
   * key both under. Only the root package's functions can be one, as every
   * other package's carry its prefix. It runs after `spellCSymbolsApart`, so
   * it reads the symbol that is emitted: a private `abs` is `abs$` and meets
   * nothing, where an exported `abs` or a private `myc` beside a
   * `declare function myc` keeps the C name and is refused.
   */
  rejectForeignShadows(): void {
    this.rejectHostNameClashes()
    const declared = new StringMap()
    const declaredModules: ModuleUnit[] = []
    for (const unit of this.modules) {
      for (const sig of unit.checker.program.functions) {
        if (sig.foreign() && sig.definedIn(unit.source) && !declared.has(sig.name)) {
          declared.set(sig.name, declaredModules.length)
          declaredModules.push(unit)
        }
      }
    }
    for (const unit of this.modules) {
      for (const sig of unit.checker.program.functions) {
        if (sig.foreign() || !sig.definedIn(unit.source)) {
          continue
        }
        const at = declared.get(sig.name, -1)
        if (at >= 0 && at < declaredModules.length) {
          this.reportForeignShadow(unit, sig, declaredModules[at])
        }
      }
    }
  }

  /**
   * NL3074: a C function and a host module's function of one name. Each is a
   * symbol of the page's module, one imported from `host` and one defined by
   * the page's C, and a symbol is only one of them: in one module the IR
   * would declare it twice, and across two the link stops on it. The report
   * is at the C declaration, and the host's name is the one that can change.
   */
  rejectHostNameClashes(): void {
    const hosted = new StringMap()
    const hostModules: ModuleUnit[] = []
    for (const unit of this.modules) {
      if (!unit.source.host) {
        continue
      }
      for (const sig of unit.checker.program.functions) {
        if (sig.foreign() && sig.definedIn(unit.source)) {
          hosted.set(sig.name, hostModules.length)
          hostModules.push(unit)
        }
      }
    }
    for (const unit of this.modules) {
      if (unit.source.host || hostModules.length === 0) {
        continue
      }
      for (const sig of unit.checker.program.functions) {
        if (!sig.foreign() || !sig.definedIn(unit.source)) {
          continue
        }
        const which = hosted.get(sig.name, -1)
        if (which >= 0 && which < hostModules.length) {
          const at = nameNode(sig)
          this.sink.report(
            unit.source,
            at.start,
            at.end,
            `\`declare function ${sig.name}\` is a C function here and host module ${hostModules[which].name} exports \`${sig.name}\` too; a page's module has one symbol of a name, so rename the host module's function`
          )
        }
      }
    }
  }

  /** NL3040's report, at the definition: the declaration may be in a package the reader did not write. */
  reportForeignShadow(unit: ModuleUnit, sig: FunctionSig, declarer: ModuleUnit): void {
    const at = nameNode(sig)
    this.sink.report(
      unit.source,
      at.start,
      at.end,
      `Function \`${sig.name}\` is defined in ${unit.name} and declared as a C function in ${declarer.name}; a \`declare function\` binds the C symbol of its name in every package, so rename the defined function`
    )
  }

  /**
   * A function of the program's own package whose symbol is still its name
   * once `spellCSymbolsApart` has run, and is reserved to C (#618,
   * `src/capabilities/c-symbols.ts`): exported, or any function under
   * `--no-strict-exports` that no other module's instantiation calls. The
   * program's own package carries no prefix, so the definition is global in
   * the executable and the C library's and the runtime's references to the
   * name would reach it. Its name is its ABI, so it is refused rather than
   * renamed, as an internal or a hidden function is. A `declare function` is
   * the C function itself, a method or an instantiation has a `.` or a `$` in
   * its symbol, and another package's function has its package's prefix.
   *
   * In a build whose output becomes a wasm module, the same functions may not
   * be called `memory` either (#643): `wasm-ld` exports the module's linear
   * memory under that name, and a module that exports two things named
   * `memory` is one Node refuses to compile. The linker's other names
   * (`_start`, `__heap_base`, ...) begin with `_` and are refused above on
   * every target.
   *
   * A wasm program with module storage may not call one `layout` or `views`
   * either (WP50 §5.2): the loader answers the storage's layout and views under
   * those names beside the exports, so the export would be shadowed. A program
   * with no storage keeps both names.
   */
  rejectCLibrarySymbols(): void {
    const wasmModule = buildsWasmModule(this.opts)
    const loaderNames = wasmModule && this.hasStorage()
    for (const unit of this.modules) {
      if (unit.packageName !== ROOT_PACKAGE) {
        continue
      }
      for (const sig of unit.checker.program.functions) {
        if (!sig.definedIn(unit.source) || sig.foreign() || sig.owner !== null || sig.instance !== null) {
          continue
        }
        // Only a symbol that is still the name as written is refused: one
        // `spellCSymbolsApart` renamed (`_helper$`, a hidden `read$`) or a
        // lifted arrow's (`_h$arrow0`) is not the C name, however it begins.
        if (sig.name !== sig.sourceName || (!sig.exported && this.opts.strictExports)) {
          continue
        }
        const why = sig.exported
          ? "an exported function of the program's own package keeps its name as its symbol"
          : "`--no-strict-exports` keeps every function's name as its symbol"
        const at = nameNode(sig)
        if (wasmModule && sig.name === "memory") {
          this.sink.report(
            unit.source,
            at.start,
            at.end,
            `\`memory\` is the name a wasm module exports its linear memory under: ${why}, so the module would export two things named \`memory\` and no host could load it; rename it`
          )
          continue
        }
        if (loaderNames && (sig.name === "layout" || sig.name === "views")) {
          this.sink.report(
            unit.source,
            at.start,
            at.end,
            `\`${sig.name}\` is the name the wasm loader answers the program's module storage under: ${why}, so the loader would answer two things named \`${sig.name}\` and the page could not reach this function; rename it`
          )
          continue
        }
        if (!isCReservedSymbol(sig.name)) {
          continue
        }
        const what = isCLibrarySymbol(sig.name)
          ? `is the C library's \`${sig.name}\``
          : reservedPrefixText(sig.name)
        this.sink.report(
          unit.source,
          at.start,
          at.end,
          `\`${sig.sourceName}\` ${what}: ${why}, so the references the C library and the runtime make to that name would reach this function instead; rename it`
        )
      }
    }
  }

  /**
   * Whether `unit` is `std/array.ts` and nothing needs it: every `nish/array`
   * import is one the checker gave a module for a call of a method named
   * `map`, `slice`, ... (`importArrayMethods`, under a dotted local), and no
   * call instantiated it. The checker adds those before any type is known, so
   * a string's `slice` loads the module too; then it emits nothing, and the
   * `--emit-checked` dump and the `--emit-ts` output leave it out. An import
   * the program wrote keeps the module, instantiated or not, because the
   * emitted TypeScript still names it. `std/collections.ts` is unused the same
   * way when only `forEach` templates loaded it.
   */
  isUnusedArrayModule(unit: ModuleUnit): boolean {
    let specifier = ARRAY_SPECIFIER
    if (isCollectionsModule(unit.packageName, unit.name)) {
      specifier = COLLECTIONS_SPECIFIER
    } else if (!isArrayModule(unit.packageName, unit.name)) {
      return false
    }
    for (const other of this.modules) {
      for (const imp of other.checker.program.imports) {
        if (imp.specifier === specifier && !isUnusedArrayImport(imp.specifier, imp.localName, imp.template)) {
          return false
        }
      }
    }
    return true
  }

  /**
   * Whether `std/case.ts` is `unit` and only calls of the string methods use
   * it: the `--emit-ts` output calls the host's own methods there, so nothing
   * it prints names the module.
   */
  isMethodOnlyCaseModule(unit: ModuleUnit): boolean {
    return unit !== this.modules[0] && isCaseModule(unit.packageName, unit.name) && !this.importsCase(false)
  }

  /**
   * Whether any module imports `std/case.ts`. An import the checker made for a
   * method call counts only where `methods` says so, one the program wrote
   * always, by whatever specifier it wrote it.
   */
  importsCase(methods: boolean): boolean {
    for (const unit of this.modules) {
      for (const imp of unit.checker.program.imports) {
        const at = isBuiltinSpecifier(imp.specifier) ? -1 : unit.resolved.get(imp.specifier, -1)
        if (at >= 0 && (methods || stringMethodOfLocal(imp.localName) === "")) {
          const target = this.modules[at]
          if (isCaseModule(target.packageName, target.name)) {
            return true
          }
        }
      }
    }
    return false
  }

  /**
   * Take out what `Checker.importCaseMethods` loaded for a call that turned out
   * to be another type's method (`word.toUpperCase()` on a class of the
   * program's own): the imports no call took, and then `std/case.ts` itself
   * where nothing else imports it, so that such a program holds no mapping
   * table. It runs once every body is checked, and before anything keeps a
   * module's index beyond `resolved` and `byPath`.
   */
  dropUnusedCase(): void {
    let dropped = false
    for (const unit of this.modules) {
      const kept = unit.checker.program.imports.filter(
        (imp) => imp.called || stringMethodOfLocal(imp.localName) === ""
      )
      if (kept.length < unit.checker.program.imports.length) {
        unit.checker.program.imports = kept
        dropped = true
      }
    }
    if (!dropped || this.importsCase(true)) {
      return
    }
    let gone = -1
    const modules: ModuleUnit[] = []
    let i = 0
    while (i < this.modules.length) {
      const unit = this.modules[i]
      if (i > 0 && gone < 0 && isCaseModule(unit.packageName, unit.name)) {
        gone = i
        // The whole-program analyses would have settled what its check warned of.
        this.sink.warnings = this.sink.warnings.filter((warning) => warning.source !== unit.source)
      } else {
        modules.push(unit)
      }
      i = i + 1
    }
    if (gone < 0) {
      return
    }
    for (const unit of modules) {
      unit.resolved = withoutIndex(unit.resolved, gone)
    }
    this.byPath = withoutIndex(this.byPath, gone)
    this.modules = modules
  }

  /**
   * The whole-program attribute fixpoint, computed once per compilation.
   * `emit()` reads it, and so does `--emit-checked`, whose dump prints the
   * facts of every function the way stage0's `src/dump.ts` prints them; running it
   * twice would be the most expensive thing this class does twice.
   */
  analyze(): FactsTable {
    const done = this.facts
    if (done !== null) {
      return done
    }
    const units: AnalysisUnit[] = []
    for (const unit of this.modules) {
      units.push(new AnalysisUnit(unit.checker.program, unit.parents))
    }
    // The entry wrapper initialises `process.argv` when any module reads it.
    for (const unit of this.modules) {
      if (unit.checker.program.usesArgv) {
        this.entry().checker.program.usesArgv = true
      }
    }
    // WP27 S5: one module naming `cErrno` makes every foreign call capture.
    let capturesErrno = false
    for (const unit of this.modules) {
      if (unit.checker.program.capturesErrno) {
        capturesErrno = true
      }
    }
    if (capturesErrno) {
      for (const unit of this.modules) {
        unit.checker.program.capturesErrno = true
      }
    }
    this.opts.holdsRoots = this.holdsRoots()
    const facts = analyzeFunctions(units, this.table, this.opts, this.runtime)
    this.analysisUnits = units
    this.facts = facts
    return facts
  }

  /** The `--emit-panics` file, from the sites `check` settled (`panicsJson`). */
  panicsText(): string {
    const facts = this.analyze() // fills `analysisUnits` when nothing has yet
    return panicsJson(this.analysisUnits, facts)
  }

  /** The `--emit-arena` file: every allocation site and its placement (`arenaJson`). */
  arenaText(): string {
    const facts = this.analyze()
    return arenaJson(this.analysisUnits, facts, this.table)
  }

  /**
   * The `--explain-memory` report: one line per loop whose passes keep what
   * they allocate and per function that keeps what it allocates past its
   * return, each with the first thing that refused its scope, and a summary.
   * The program's own modules only, as `--deny-retention` judges them: a
   * dependency's memory is its author's to explain. It reads the facts `emit`
   * reads, memoised by `analyze`, and changes no byte of the IR.
   */
  explainMemoryText(): string {
    const facts = this.analyze()
    const report = new MemoryReport()
    const lines = new StringBuilder()
    for (const unit of this.analysisUnits) {
      const source = unit.program.source
      if (!this.inRootPackage(source)) {
        continue
      }
      const from = report.notes.length
      explainMemory(unit, this.table, facts, report)
      let i = from
      while (i < report.notes.length) {
        const note = report.notes[i]
        lines.add(
          `${source.path}:${source.lineOf(note.node.start)}:${source.columnOf(note.node.start)}: memory: `
        )
        lines.add(`${note.message}\n`)
        i = i + 1
      }
    }
    lines.add(
      `explain-memory: ${report.loopsKept} of ${report.loops} allocating loops keep what a pass allocates past the pass; ` +
        `${report.functionsKept} of ${report.functions} allocating functions with a scalar result keep what they allocate past the call`
    )
    return lines.toText()
  }

  /**
   * The `--explain-layout` report (`src/analysis/compact-rule.ts`): one line per class
   * of every module, the standard library's marked, saying whether the
   * compact-class rule picks it. It reads the checked programs and the laid-out
   * structs and changes no byte of the IR.
   */
  explainLayoutText(): string {
    const decision = this.layoutDecision
    return decision !== null ? decision.text : this.decideLayout().text
  }

  /** The compact-class rule over every module (`src/analysis/compact-rule.ts`). */
  decideLayout(): LayoutReport {
    const modules: LayoutModule[] = []
    for (const unit of this.modules) {
      modules.push(
        new LayoutModule(unit.checker.program, isStdModule(this.libraryRoot(), unit.name, unit.path))
      )
    }
    return explainLayout(this.opts, this.table, modules, this.keepsPointers())
  }

  /**
   * Why a native build still lays every link out as a pointer
   * (`compressLinks` in `addModule`), or `""`: the rule picks nothing then.
   */
  keepsPointers(): string {
    if (buildsPageModule(this.opts)) {
      return "a page module, whose runtime reads links as pointers"
    }
    if (getenv("NISH_ASAN") !== null) {
      return "NISH_ASAN, whose runtime reserves no range"
    }
    return ""
  }

  /**
   * WP48 stage 3: runs the compact-class rule and makes its picks compact.
   * Each picked class's symbol joins the shared ones `computeLayout` reads,
   * every module's copy of it is marked, and every struct is laid out again,
   * so a field typed a picked class becomes a link wherever it is declared;
   * an interface a picked class implements then promises only `align 4`,
   * as `checkImplements` sets for a marked one. `--compact off` instead
   * unmarks every `implements Compact` class, whose links `compressLinks`
   * already kept as pointers, so nothing downstream treats one as compact.
   */
  settleCompactClasses(): void {
    const decision = this.decideLayout()
    this.layoutDecision = decision
    if (!this.opts.compact) {
      for (const unit of this.modules) {
        for (const info of unit.checker.program.structList) {
          info.compact = false
          info.compactImplementer = false
        }
      }
      return
    }
    if (decision.compact.length === 0) {
      return
    }
    for (const info of decision.compact) {
      this.compactNames.add(info.symbol)
    }
    const implemented = new StringSet()
    for (const unit of this.modules) {
      for (const info of unit.checker.program.structList) {
        if (this.compactNames.has(info.symbol)) {
          info.compact = true
          for (const iface of info.implementsInfos) {
            implemented.add(iface.symbol)
          }
        }
      }
    }
    for (const unit of this.modules) {
      for (const info of unit.checker.program.structList) {
        if (implemented.has(info.symbol)) {
          info.compactImplementer = true
        }
        computeLayout(unit.checker.ctx, info)
      }
    }
  }

  /** The directory `nish/<module>` resolves under: the package root, or the working directory without one. */
  libraryRoot(): string {
    return this.opts.packageRoot.length > 0 ? this.opts.packageRoot : "."
  }

  /**
   * WP32: the modules that write no `.ll` and are copied into each module that
   * uses them instead: `std/collections.ts`, once a module names `Map` or
   * `Set`, `std/secret.ts`, once one imports `nish:secret`, `nish:string`'s
   * source, once one imports that, `std/math.ts`, once one calls `Math.atan2`,
   * `Math.tan` or `Math.hypot`, and `std/failure.ts`, once one names `Error` or
   * `Failure`. Each is checked like any module; what a module uses of it is
   * emitted into that module (docs/wp32-map.md §4.1).
   */
  libraryUnits(units: AnalysisUnit[]): AnalysisUnit[] {
    const out: AnalysisUnit[] = []
    let i = 0
    while (i < this.modules.length && i < units.length) {
      const program = this.modules[i].checker.program
      if (
        program.isCollections() ||
        program.isSecretLibrary() ||
        program.isRegionLibrary() ||
        program.isBuilderLibrary() ||
        program.isMathLibrary() ||
        program.isFailure()
      ) {
        out.push(units[i])
      }
      i = i + 1
    }
    return out
  }

  /**
   * Whether `unit` writes a `.ll` of its own: every module but `std/collections.ts`,
   * `std/map.ts`, `std/math.ts`, `std/secret.ts`, `std/async.ts` and a host module, whose
   * functions the page defines and each importer declares (WP50 S2).
   */
  writesOutput(unit: ModuleUnit): boolean {
    return !unit.source.host && !unit.checker.program.writesNoOutput()
  }

  /**
   * WP37 OQ13: an `ffi` call may reach the network, the files or a child
   * through C the compiler never sees, so `main`'s mask alone would leave it
   * no room. When a policy lists what the program may do, its `net`,
   * `fs.read`, `fs.write` and `process.spawn` grants widen the sandbox to that
   * list (scopes included); with no allowlist the mask stays as computed.
   */
  sandboxWidened(caps: i32): i32 {
    const allow = this.opts.allowCapabilities & this.manifestAllow
    if ((caps & (1 << capabilityIndex("ffi"))) === 0 || allow === -1) {
      return caps
    }
    let reachable = 0
    for (const name of ["net", "fs.read", "fs.write", "process.spawn"]) {
      reachable = reachable | (1 << capabilityIndex(name))
    }
    const deny = this.opts.denyCapabilities | this.manifestDeny
    return caps | (allow & ~deny & reachable)
  }

  /**
   * WP40 §2a, docs/wp37-os-sandbox.md §2a: when only dependencies reach
   * `fs.read`, `fs.write` or `process.spawn`, and each of them is granted it
   * with arguments, `--sandbox` confines the program to those arguments — the
   * granted directories become its Landlock roots, the granted programs (and
   * their interpreters, marked `//` unless granted too; a program granted
   * `exec:`, marked `///`) its exec allowlist. A
   * reach the root package makes itself, an `ffi` call, or a scope given on
   * the command line leaves the capability as it was.
   */
  narrowSandbox(facts: FactsTable): void {
    const caps = this.opts.sandboxCapabilities
    if ((caps & (1 << capabilityIndex("ffi"))) !== 0 || !this.anyGrantScoped()) {
      return
    }
    const reach = dependencyPackages(this)
    if (reach.names.length === 0) {
      return
    }
    const index = functionIndex(this, facts)
    dependencyMasks(reach, index, facts)
    const root = rootReach(this, facts, index, reach)
    for (const c of [
      capabilityIndex("fs.read"),
      capabilityIndex("fs.write"),
      capabilityIndex("process.spawn"),
    ]) {
      const bit = 1 << c
      let cli = this.opts.sandboxExec
      if (c === capabilityIndex("fs.read")) {
        cli = this.opts.sandboxRead
      } else if (c === capabilityIndex("fs.write")) {
        cli = this.opts.sandboxWrite
      }
      if ((caps & bit) === 0 || (root & bit) !== 0 || cli.length > 0) {
        continue
      }
      const values: string[] = []
      const execs: string[] = []
      let reached = false
      let scoped = true
      let p = 0
      while (p < reach.names.length && p < reach.masks.length) {
        if ((reach.masks[p] & bit) !== 0) {
          reached = true
          // `grantArguments` inlined: the values go straight into `values`,
          // so the pass allocates nothing that dies with it.
          const g = this.grantOf(reach, p)
          let named = false
          if (g >= 0 && g < this.grantScoped.length && (this.grantScoped[g] & bit) !== 0) {
            let j = 0
            while (
              j < this.grantArgOwners.length &&
              j < this.grantArgCaps.length &&
              j < this.grantArgValues.length &&
              j < this.grantArgTexts.length
            ) {
              if (this.grantArgOwners[j] === g && this.grantArgCaps[j] === c) {
                named = true
                addOnce(values, this.grantArgValues[j])
                if (this.grantArgTexts[j].startsWith(`process.spawn=${EXEC_GRANT}`)) {
                  addOnce(execs, this.grantArgValues[j])
                }
              }
              j = j + 1
            }
          }
          if (!named) {
            scoped = false
          }
        }
        p = p + 1
      }
      if (!reached || !scoped) {
        continue
      }
      // An interpreter the grant does not name itself is written with a
      // second leading `/`, the same file to Landlock, which the runtime keeps
      // out of a spawn's reach by identity (SBX-1). A program granted
      // `exec:` (under any of its grants) is written with two more, `///`,
      // which POSIX itself reads as one: the runtime starts it without the
      // one-exec filter, so its subtree reaches the whole allowlist. Grant
      // values and interpreters are real paths, so no other entry starts
      // `//`, and an interpreter's third character is never `/`.
      const granted = values.length
      if (c === capabilityIndex("process.spawn")) {
        let k = 0
        while (k < values.length) {
          const interpreter = programInterpreter(values[k])
          if (interpreter !== null) {
            addOnce(values, interpreter)
          }
          k = k + 1
        }
      }
      let v = 0
      while (v < values.length) {
        const value = values[v]
        if (v >= granted) {
          cli.push(`/${value}`)
        } else if (execs.indexOf(value) >= 0) {
          cli.push(`//${value}`)
        } else {
          cli.push(value)
        }
        v = v + 1
      }
    }
  }

  /** Whether a checked module lays out a compact class's links as offsets (`Options.compactLinks`). */
  compressesLinks(): boolean {
    for (const unit of this.modules) {
      if (!unit.checker.ctx.compressLinks) {
        continue
      }
      for (const info of unit.checker.program.structList) {
        if (info.compact) {
          return true
        }
      }
    }
    return false
  }

  /** Program-wide attribute analysis, then one IR module per source module. */
  emit(): EmittedModule[] {
    const facts = this.analyze()
    // `--sandbox` confines the program to what `main` reaches, the set the
    // capability report prints, so the filter the wrapper installs is the
    // one the report promised (docs/wp37-os-sandbox.md §3).
    const main = this.entry().checker.program.entryMain
    if (this.opts.sandbox !== 0 && main !== null) {
      const fact = facts.get(main.name)
      this.opts.sandboxCapabilities = this.sandboxWidened(fact === null ? 0 : fact.caps)
      this.narrowSandbox(facts)
      // WP63 S3: the rings are made before the filter, so only a `main` that
      // may reach the ring bit, with `net` granted, asks for them.
      const net = (this.opts.sandboxCapabilities & (1 << capabilityIndex("net"))) !== 0
      this.opts.sandboxNetRings = net && fact !== null && fact.ringListen ? this.netRings : 0
    }
    this.opts.panicSites = this.guardsPanics()
    this.opts.compactLinks = this.compressesLinks()
    this.opts.rootSymbols = this.rootSymbols()
    const units = this.analysisUnits
    const stems = this.outputStems()
    const copies: AnalysisUnit[] = this.libraryUnits(units)
    const out: EmittedModule[] = []
    // WP49: frames and the task driver span modules, so their sizes and the
    // driver are written once every module is emitted (`finalizeAsync`).
    const registry = new AsyncRegistry()
    registry.json = this.opts.json
    let i = 0
    while (i < this.modules.length && i < units.length && i < stems.length) {
      // Read before the calls, which end the length facts.
      const unit = this.modules[i]
      const analysed = units[i]
      const stem = stems[i]
      if (this.writesOutput(unit)) {
        registry.module = out.length
        out.push(
          new EmittedModule(
            stem,
            emitProgram(analysed, this.table, this.opts, this.runtime, facts, copies, registry),
            unit.name,
            this.isStoreBridge(unit)
          )
        )
      }
      i = i + 1
    }
    const texts: string[] = []
    for (const module of out) {
      texts.push(module.ir)
    }
    const finished = finalizeAsync(registry, texts)
    // `finalizeAsync` answers one text per module it was given, so the
    // second test only says so to the bounds prover.
    let k = 0
    while (k < out.length && k < finished.length) {
      out[k].ir = finished[k]
      k = k + 1
    }
    return out
  }

  /**
   * The file stem per module: its basename normally, and — when two modules
   * share one — its path relative to the entry's directory with the separators
   * turned into `_`. Whatever that still leaves shared, a later module takes
   * the first free `<stem>_<n>` from 2 up, so `-o <dir>/` never writes two
   * modules to one file.
   *
   * **The path, deliberately, and not the name.** A package module's name is
   * package-relative now, so stemming from it would make `std/text.ts` answer
   * `std_text` under every install instead of climbing out to wherever the
   * compiler sits — which is the better answer and is *not* this change: the
   * fallback drops every `.` and `..` segment before joining, on both sides.
   *
   * **Why a counter is needed at all.** That drop is lossy, so two modules
   * whose paths differ only by a climb, or by a link followed by `..`
   * (`identityOf`), meet on one stem, and the second used to overwrite the
   * first silently (`docs/wp19-stage0-retirement.md` §5a item 5, #198).
   */
  outputStems(): string[] {
    const counts = new StringMap()
    for (const unit of this.modules) {
      if (!this.writesOutput(unit)) {
        continue
      }
      const base = basenameWithout(unit.path, ".ts")
      counts.set(base, counts.get(base, 0) + 1)
    }
    const root = dirname(this.entry().path)
    const taken = new StringSet()
    const stems: string[] = []
    for (const unit of this.modules) {
      // One entry per module, `""` for one that writes no `.ll` (WP32).
      if (!this.writesOutput(unit)) {
        stems.push("")
        continue
      }
      const base = basenameWithout(unit.path, ".ts")
      const stem = counts.get(base, 0) === 1 ? base : pathStem(root, unit.path)
      let free = stem
      let n = 2
      while (taken.has(free)) {
        free = `${stem}_${n}`
        n = n + 1
      }
      taken.add(free)
      stems.push(free)
    }
    return stems
  }
}

/** Whether `program` uses the global `name`: it imports it from `nish/collections`, implicitly or not (WP32). */
/**
 * The callee `name` escapes into when being handed to it is its only escape
 * (`FunctionFacts.passedOn`), or "" when it is kept outright or not at all.
 */
const passedOnlyTo = (f: FunctionFacts | null, name: string): string => {
  if (f === null || f.keptOutright.has(name) || f.pointerParam(name) !== null) {
    return ""
  }
  let i = 0
  while (i + 1 < f.passedOn.length) {
    if (f.passedOn[i] === name) {
      return f.passedOn[i + 1]
    }
    i = i + 2
  }
  return ""
}

const importsCollection = (program: CheckedProgram, name: string): boolean => {
  for (const imp of program.imports) {
    if (imp.importedName === name && imp.specifier === COLLECTIONS_SPECIFIER) {
      return true
    }
  }
  return false
}

/** The name node of `program`'s own declaration of the type `name`, or `null` (WP32). */
const declarationNameOf = (program: CheckedProgram, name: string): Node | null => {
  const struct = program.struct(name)
  if (struct !== null && struct.origin === program.source) {
    return struct.decl.children[0]
  }
  const template = program.structTemplate(name)
  if (template !== null && template.origin === program.source) {
    return template.decl.children[0]
  }
  const alias = program.ownAlias(name)
  if (alias !== null) {
    return alias.decl.children[0]
  }
  const declared = program.ownEnum(name)
  return declared === null ? null : declared.decl.children[0]
}

/**
 * A directory grant's `cap=arg` entry with its argument normalised: a call of
 * its own so that the normalised path, garbage once spliced, is not left
 * behind by every pass of `grantMask`'s loop (NL9011).
 */
const normalizedGrant = (name: string, arg: string): string => `${name}=${normalizePath(arg)}`

/**
 * WP40 §2a: the prefix of a `process.spawn` grant's program that lets the
 * program start others, `process.spawn=exec:<program>`. Under `--sandbox` a
 * program granted without it gets exactly one exec, its own start
 * (docs/wp37-os-sandbox.md §2a "One exec per spawn"); one granted with it,
 * and everything it starts, may execute any file the exec allowlist holds,
 * the loaders included, so it can run anything (docs/security/sandbox.md).
 */
const EXEC_GRANT: string = "exec:"

/** Push `value` onto `list` unless it is there already. */
export const addOnce = (list: string[], value: string): void => {
  if (list.indexOf(value) < 0) {
    list.push(value)
  }
}

/** Whether `path`, a normalized absolute path, is one of `dirs` or beneath one. */
export const beneathAny = (path: string, dirs: string[]): boolean => {
  for (const dir of dirs) {
    if (path === dir || dir === "/" || path.startsWith(`${dir}/`)) {
      return true
    }
  }
  return false
}

/**
 * `path` relative to `root`, with every `.` and `..` segment dropped and the
 * rest joined with `_`: the stem of a module whose basename another module
 * shares (`Compilation.outputStems`).
 */
const pathStem = (root: string, path: string): string => {
  const parts: string[] = []
  for (const segment of splitByte(relativePath(root, path), SLASH)) {
    if (segment !== "." && segment !== "..") {
      parts.push(segment)
    }
  }
  const joined = parts.join("_")
  return joined.endsWith(".ts") ? joined.substring(0, joined.length - 3) : joined
}

/**
 * The directory above `dir`, or `""` when there is none left to visit — and the
 * twin of `parentDirectory` in stage0's `src/compilation.ts`, step for step, because the
 * two compilers have to visit the same directories in the same order.
 *
 * `dirname` answers this for an absolute path and stops at `/`. For a relative
 * one it stops at `.`, and it is wrong above that: `dirname("..")` is `.`, back
 * the way we came. So above `.` the walk is spelled — one more `..` per level —
 * and the operating system resolves those against the working directory. That
 * is how a compiler with no `cwd` builtin (WP19 §A3) searches the directories
 * above the one it was run in.
 *
 * What the spelling gives up it now gives up on both sides: `..` names a
 * directory without naming it, so an ancestor above the name's own root that is
 * itself called `node_modules` cannot be recognised and is searched rather than
 * stepped over. stage0 used to read that name off an absolute path and refuse
 * the package — a program that compiled with one compiler and not the other —
 * so its walk is driven by the module's name now too (`docs/wp21-packages.md`
 * §10a, `tests/link/package_doubled`).
 */
const parentDirectory = (dir: string): string => {
  if (dir.length > 0 && dir.charCodeAt(0) === SLASH) {
    const parent = dirname(dir)
    return parent === dir ? "" : parent // `/` is the top of an absolute walk
  }
  if (dir === ".") {
    return ".."
  }
  // In a normalised relative path every `..` leads, so a trailing one means
  // the path is nothing but parent steps and the next level is one more.
  if (dir === ".." || dir.endsWith("/..")) {
    return `${dir}/..`
  }
  return dirname(dir)
}

/** Whether `warning` says a check survives inside one of the `refused` sites, which the error says already. */
const restatedBy = (warning: Diagnostic, refused: PanicSite[]): boolean => {
  const text = warning.text
  if (
    text.indexOf("is not proven to be in range for") < 0 &&
    text.indexOf("so entering the range keeps its check") < 0
  ) {
    return false
  }
  for (const site of refused) {
    if (warning.source === site.source && warning.start >= site.node.start && warning.end <= site.node.end) {
      return true
    }
  }
  return false
}

/** Which reserved prefix a symbol begins with, and who reserves it, for NL3037. */
const reservedPrefixText = (name: string): string => {
  if (name.startsWith("_")) {
    return "begins with `_`, which C reserves for its library and start-up code"
  }
  if (name.startsWith("node_api_")) {
    return "begins with `node_api_`, which Node-API reserves for its functions"
  }
  return "begins with `napi_`, which Node-API reserves for its functions"
}

/** The node a symbol-clash diagnostic points at: the name, or the declaration. */
const nameNode = (sig: FunctionSig): Node =>
  sig.decl.kind === NodeKind.Constructor ? sig.decl : sig.decl.children[0]

/** Whether a struct name is spelled like an instantiation's (`Box$i32`). */
const isInstantiationName = (name: string): boolean => name.indexOf("$") >= 0

/** How a diagnostic names a package copy's version: a manifest may declare none. */
const describeVersion = (version: string): string => (version.length > 0 ? version : "no version")

/** How a diagnostic names a package: the program's own has no name to give. */
const describePackage = (packageName: string): string =>
  packageName === ROOT_PACKAGE ? "the program itself" : `\`${packageName}\``

/**
 * The wording of a duplicate-symbol rejection (WP21 S1).
 *
 * Two spellings of each rule, and the split is not decoration: in a program of
 * one package "unique across the program" is the whole truth and is the
 * sentence this compiler has always printed, while in a program of several it
 * would be wrong -- the point of package-scoped symbols is that the *other*
 * package may use the name freely. Each spelling is written out in full rather
 * than assembled from a shared fragment, because a diagnostic's literal run is
 * what its stable `NL` code in `src/diagnostics/codes.ts` is keyed on.
 *
 * A constructor or method is a symbol named after its class's, so two classes
 * that share a symbol collide here when both declare the same member. That
 * sentence names the class and both files rather than the symbol
 * `Base.constructor`, which is not a name the reader wrote (#174). Since #193 two
 * classes that share a symbol -- declared ones, or two templates'
 * instantiations -- are refused by `declaredStructs` before their members are
 * looked at, and only such a pair can share a member symbol, so no program
 * reaches it today; it stays as the wording of a rule that still holds, and its
 * codes stay reserved.
 */
const clashMessage = (
  table: TypeTable,
  sig: FunctionSig,
  previous: FunctionSig,
  previousFile: string,
  file: string,
  packageName: string,
  strictExports: boolean
): string => {
  const owner = sig.owner
  if (owner !== null) {
    const member =
      sig.decl.kind === NodeKind.Constructor
        ? "is declared with a constructor"
        : `declares method \`${sig.decl.children[0].text}\``
    const both = `Class \`${table.typeName(owner.type)}\` ${member} in both ${previousFile} and ${file}`
    if (packageName === ROOT_PACKAGE) {
      return `${both}; a constructor or method is named after its class, so two classes that share a symbol anywhere in the program cannot both declare it; rename one of the classes`
    }
    return `${both}; a constructor or method is named after its class, so two classes that share a symbol within one package cannot both declare it; rename one of the classes`
  }
  const where = `\`${sig.sourceName}\` is also defined in ${previousFile}`
  if (sig.exported && previous.exported) {
    if (packageName === ROOT_PACKAGE) {
      return `Exported function ${where}; exported names must be unique across the program`
    }
    return `Exported function ${where}; exported names must be unique within the package that declares them`
  }
  // Under `--strict-exports` a private function that clashes is qualified by
  // its module's path (WP57 S1), so a clash left over is two paths that spell
  // one qualifier (`lib/util.ts` and `lib_util.ts`). Without it every function
  // keeps its bare name, so the name itself has to be unique.
  let why = ""
  if (strictExports) {
    why = `, and both modules' paths qualify it to one symbol, \`${sig.name}\`, so rename one of the modules or the function`
  } else if (packageName === ROOT_PACKAGE) {
    why =
      ", and under `--no-strict-exports` every function keeps its bare name as its symbol, so a function name must be unique across the program whether or not it is exported"
  } else {
    why =
      ", and under `--no-strict-exports` every function keeps its bare name as its symbol, so a function name must be unique within its package whether or not it is exported"
  }
  if (packageName === ROOT_PACKAGE) {
    return `Function ${where}${why}; two functions may not share one symbol, because the whole-program attribute analysis is keyed by symbol name`
  }
  return `Function ${where}${why}; two functions of one package may not share one symbol, because the whole-program attribute analysis is keyed by the package-scoped symbol`
}

/**
 * Whether two `declare function`s of one C name declare the same C function:
 * the same parameter and return types, which the shared `TypeTable` makes a
 * comparison of ids. Parameter names are not part of it, as they are not part
 * of the C prototype.
 */
const sameSignature = (a: FunctionSig, b: FunctionSig): boolean => {
  if (a.returnType !== b.returnType || a.paramTypes.length !== b.paramTypes.length) {
    return false
  }
  for (let i = 0; i < a.paramTypes.length; i++) {
    if (a.paramTypes[i] !== b.paramTypes[i]) {
      return false
    }
  }
  return true
}

/** A signature as its types, `(i32, u8[]) => i32`, for a message that sets two side by side. */
const signatureText = (table: TypeTable, sig: FunctionSig): string => {
  const params: string[] = []
  for (const type of sig.paramTypes) {
    params.push(table.typeName(type))
  }
  return `(${params.join(", ")}) => ${table.typeName(sig.returnType)}`
}

/**
 * The fix for `import { readFileSync } from "fs"` when no package `fs` loads
 * (NL3015): the specifier becomes `"nish:fs"`, the builtin module that exports
 * the same functions under the same names, so every call means what Node's
 * `fs` would have done with it. Empty, so no fix, for any other specifier, and
 * when any name the statement imports is not one `nish:fs` exports, because
 * the rewrite would only trade this error for that one. The edit replaces the
 * two letters inside the quotes, whichever quotes they are.
 */
const fsSpecifierFix = (ctx: CheckContext, imports: ImportBinding[], imp: ImportBinding): Edit[] => {
  const edits: Edit[] = []
  if (imp.specifier !== "fs") {
    return edits
  }
  const builtin = `${BUILTIN_SCHEME}fs`
  if (!exportsAllOf(builtin, imports, imp.decl)) {
    return edits
  }
  // The closing quote is the last one in the statement: attributes after the
  // specifier are refused before any module is resolved (NL1057).
  const text = ctx.source.text
  let close = imp.decl.end - 1
  while (close >= 0 && close > imp.decl.start && close < text.length && !isQuote(text.charCodeAt(close))) {
    close = close - 1
  }
  const quote = text.substring(close, close + 1)
  if (close - 3 <= imp.decl.start || text.substring(close - 3, close + 1) !== `${quote}fs${quote}`) {
    return edits
  }
  edits.push(ctx.edit(close - 2, close, builtin))
  return edits
}

/**
 * Whether the builtin module `specifier` exports every name the `import`
 * statement `decl` imports. Read off the list `nishModuleExports` prints
 * rather than asked of `nishExport` name by name, because that allocates the
 * export it answers into memory no pass of the loop could give back.
 */
const exportsAllOf = (specifier: string, imports: ImportBinding[], decl: Node): boolean => {
  const listed = `, ${nishModuleExports(specifier)}, `
  for (const other of imports) {
    if (other.decl === decl && listed.indexOf(`, ${other.importedName}, `) < 0) {
      return false
    }
  }
  return true
}

/** A `"` or a `'`, the two quotes a module specifier is written in. */
const isQuote = (byte: i32): boolean => byte === 34 || byte === 39

/** Every call `node` holds, itself included, in source order: what `refuseTargetBuiltins` names a builtin from. */
const targetCallSites = (program: CheckedProgram, node: Node, out: Node[]): void => {
  if (node.kind === NodeKind.Call && node.id >= 0 && node.id < program.nodeCallees.length) {
    out.push(node)
  }
  for (const child of node.children) {
    targetCallSites(program, child, out)
  }
}

/**
 * The builtin `call` reaches, named as `attributes.ts` names it (`Date.now`,
 * `readFileSync`, `async.sleep`), or "" for a call of a function or a value.
 * A plain identifier names a builtin only where the checker bound it to none
 * of the program's functions.
 */
const targetBuiltinName = (program: CheckedProgram, call: Node): string => {
  const callee = call.children[0]
  if (callee.kind === NodeKind.Member) {
    if (!receiverIsValue(program, callee.children[0]) && !isTemporalStaticCall(program, call)) {
      return dottedName(callee)
    }
    return ""
  }
  if (callee.kind === NodeKind.Ident && program.nodeCallees[call.id] === null) {
    return builtinNameOf(program, call)
  }
  return ""
}

/** The escape-join refusal of a `Dyn<I>` call, which names its method and its type. */
const dynJoinMessage = (
  table: TypeTable,
  dispatcher: FunctionSig,
  call: Node,
  keeper: FunctionSig,
  other: FunctionSig,
  param: string,
  passedTo: string,
  via: string
): string =>
  dynEscapeJoin(
    call.children[0].text,
    table.typeName(dispatcher.paramTypes[0]),
    keeper.sourceName,
    keepText(param, passedTo),
    other.sourceName,
    param,
    via
  )

/** The wide-set warning of a `Dyn<I>` call. */
const dynWideMessage = (table: TypeTable, dispatcher: FunctionSig, call: Node, via: string[]): string =>
  dynWideSet(
    call.children[0].text,
    table.typeName(dispatcher.paramTypes[0]),
    dispatcher.refMembers.length,
    via
  )

/**
 * Whether written argument `i` of a call through a reference (after the
 * dispatcher rewrite, which put the callee first) is a field or element read:
 * a value already stored, whose place a dispatcher's join cannot move.
 */
const readsStoredValue = (call: Node, i: i32): boolean => {
  const args = call.children[1].children
  if (i + 1 >= args.length) {
    return false
  }
  let arg = args[i + 1]
  while (arg.kind === NodeKind.Paren) {
    arg = arg.children[0]
  }
  return arg.kind === NodeKind.Member || arg.kind === NodeKind.Index
}
