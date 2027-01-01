// The compiler options stage1 reads (`CompilerOptions` in stage0's `src/types.ts`),
// for docs/wp14-selfhost.md milestone S4.
//
// A class rather than the object literal stage0's `src/` uses, because the language has no
// optional fields and no spread: every flag has a value at all times and the
// constructor sets the defaults, so a caller changes only what it means to.
// `target` is the empty string rather than `undefined` when the module is
// target-neutral, which is the same distinction with one fewer type.
//
// `numberMode` is the `NUMBER_MODE_*` of `src/checker/context.ts`, so one value
// serves the checker and the emitter.

import { NUMBER_MODE_I32 } from "../checker/context"

/**
 * The flag that relaxes the no-panic check, spelled once: the help row
 * (`src/driver/cli-style.ts`), the flag loop (`src/compile.ts`) and the scope's
 * diagnostics (`src/analysis/panics.ts`) read it from here, and the repository's
 * builds pass it through `scripts/nish-compiler.sh` and
 * `tests/allow-panics.js`. Without it every module of the root package is in
 * the no-panic scope; with it the scope is the root package's
 * `"nish".noPanic` list, or nothing, so a listed module stays held. The name
 * is provisional: a rename is this constant, those two helpers and the docs.
 */
export const ALLOW_PANICS_FLAG: string = "--allow-panics"

/**
 * The flag that refuses a `misuse` call from `nish:panic` the way `panic` is
 * refused, spelled once for the help row, the flag loop and the advice a
 * refused site gets (`src/analysis/panics.ts`).
 */
export const DENY_MISUSE_FLAG: string = "--deny-misuse"

export class Options {
  /** How the `number` keyword is lowered: `NUMBER_MODE_I32` or `NUMBER_MODE_F64`. */
  numberMode: i32
  /**
   * Emit the LLVM performance attributes (nounwind, readnone, noalias, ...)
   * and explicit alignment on memory operations. Off is `--plain`, the bare
   * Phase 1 output.
   */
  optimizeAttributes: boolean
  /** Always emit the runtime ABI prelude, even when nothing in the module uses it. */
  runtimeDecls: boolean
  /** Lower allocations that provably do not outlive their function to allocas (WP6). */
  stackAlloc: boolean
  /**
   * Give non-exported functions `internal` linkage so LLVM may inline or drop
   * them. Off is `--no-strict-exports`, which keeps every function a C-ABI
   * symbol. Default: on (WP15 §3).
   */
  strictExports: boolean
  /** A triple for `--target`, or the empty string to keep the IR target-neutral. */
  target: string
  /**
   * Emit DWARF debug metadata (`-g`, WP10): a compile unit, a `DISubprogram`
   * per function, a `!dbg` location per instruction and the local variables
   * (`src/codegen/debug.ts`). Off leaves the IR byte for byte what it was.
   */
  debugInfo: boolean
  /**
   * Give every thread its own arena (`--threads`, WP20 T0). The one thing it
   * changes in the IR is the storage class of `@nish_arena`, which the inlined
   * bump allocator reaches through the thread pointer instead of the data
   * segment; the runtime has to be built with `-DNISH_THREADS` to match, which
   * `--link` and `scripts/build.sh --threads` do. No language surface: nothing
   * in the language makes a second thread, so no program can tell. Off leaves
   * the IR byte for byte what it was.
   */
  threads: boolean
  /**
   * Whether this program stores its compact classes' links as 32-bit offsets
   * into the arena's reserved range (WP48, docs/wp48-ref32-classes.md §4): a
   * module declares one with `implements Compact` on a target that
   * compresses. Set by `Compilation.emit` once every module is checked, since
   * every module's inline bump then realigns to 8 and the binary links the
   * range runtime. Off leaves the IR byte for byte what it was.
   */
  compactLinks: boolean
  /**
   * The WP8 interop sidecars, each the path `--emit-header` / `--emit-dts` /
   * `--emit-napi` was given, or the empty string when it was not passed.
   * `--emit-dts` writes two files: the declarations, and the loader that
   * implements them beside it (`wasmLoaderPath`).
   *
   * They change no byte of the IR — they are derived from the same checked
   * program after it — so they live here only because this is where a flag
   * that reaches the driver's second half is kept.
   */
  emitHeader: string
  emitHpp: string
  emitRust: string
  emitDts: string
  /**
   * WP50 stage 2: the files `--host` names, as written, each a host module: the
   * page's own TypeScript, whose exported functions a freestanding wasm module
   * imports (`src/features/module-storage/host.ts`). The root `package.json`'s `nish.host` adds
   * to them. Empty in every build that names none.
   */
  hosts: string[]
  /**
   * `--emit-link`: the file a page compile writes its granted `nish.link`
   * entries to, one `scripts/build.sh` argument a line, or the empty string.
   */
  emitLink: string
  /**
   * Whether the page links any C, so whether the loader has constructors to
   * run (`generateWasmLoader`). Set by the driver once the link set is read.
   */
  linksC: boolean
  /** `--cpu simd128`: every function of a wasm32 module may use wasm's 128-bit vectors. */
  simd128: boolean
  emitNapi: string
  /**
   * WP24 A1: the same shim with the asynchronous exports added. A separate
   * output rather than a modifier on `emitNapi`, so that one build can write
   * both and a host can diff them -- and so the flag has nothing to say when
   * it is absent, which is what keeps an existing shim byte-identical.
   */
  emitNapiAsync: string
  /**
   * `--emit-ts`: the directory the program is written back out to as
   * TypeScript (`src/emit-ts/emit-ts.ts`), or the empty string. Read only by the
   * driver, after the check and in place of `emit`, so it changes no byte of
   * the IR because no IR is made.
   */
  emitTs: string
  /**
   * `--link`: the executable this invocation writes, or the empty string when
   * it writes IR alone; and `--profile`, the recipe `scripts/build.sh` links it
   * with. The IR reads both only through `hostVisible` (`src/checker/visibility.ts`):
   * a build that is its own final link sees every call its exports receive.
   */
  link: string
  /**
   * `--lib`: `static` or `shared` when `--link` names a library, or the empty
   * string. Then `link` above stays empty: a host this build never sees calls
   * the exports, so the build is an open one, as an IR-only one is.
   */
  lib: string
  profile: string
  /**
   * The directory holding `scripts/`, `runtime/` and `std/`, as the driver
   * worked it out from `argv[0]`. It is here rather than derived where it is
   * needed because `process.argv` is legal only in a program that has an entry
   * `main`: a library module reading it would not compile on its own, and
   * `tests/run.js` compiles every `src/` module on its own. Empty when the
   * driver could not find one, which makes `nish/x` resolve to nothing and
   * report itself as a module the library does not have.
   */
  packageRoot: string
  /**
   * `--json`: every diagnostic is one object on stdout. Kept here, beside the
   * flags that change the IR, for one reader rather than for the IR: a broken
   * invariant is reported where it is found (`internalErrorFor` in
   * `src/support/ice.ts`), deep in the emitter, and under `--json` that report has to
   * be an object too -- the language has no exceptions to carry it back to
   * the driver that parsed the flag.
   */
  json: boolean
  /**
   * `--range-reference`: run the call-site ranges pass (`src/analysis/ranges.ts`) by
   * the rule it narrowed and without the shortcuts it takes, so that
   * `tests/run.js` can compile the same program both ways and require the same
   * proofs. A test hook, not a mode: it is not in the usage, and it changes
   * the time a compile takes and nothing it writes.
   */
  rangeReference: boolean
  /**
   * `--no-elision`: the reference build `tests/differential/soundness.js`
   * runs every program against. Every transformation that rests on a proof is
   * off, so a program that answers differently with and without it has a proof
   * that does not hold. A test hook, not a mode: it is not in the usage. The
   * switches, one per proof, and the one place a new proof is added:
   *
   * - index proofs, pass 2 and call-site (`nodeProvenIndex`, `nodeProvenClamp`,
   *   `nodeProvenRange`: `forgetProofs` in `src/analysis/bounds.ts`, and
   *   `proveCallSiteRanges` is not run), so every index keeps its check;
   * - proven no-overflow (`nodeProvenNoOverflow`), and with it every `nsw`;
   * - disjoint copies (`nodeDisjointCopy`) and fused map lookups (`fusion`);
   * - self-recursive checked sums emitted as a loop (`accumulate`, `src/features/accumulate/check.ts`);
   * - inline fixed-length array fields (`layoutInlineArrays` is not run);
   * - every proof-backed attribute — `noalias`, `nocapture`, `willreturn`,
   *   `readonly`, `dereferenceable`, `align`, TBAA — and loop header hoisting,
   *   by `optimizeAttributes` off, as `--plain` does;
   * - stack allocation, by `stackAlloc` off, as `--no-stack-alloc` does;
   * - the inferred arena scopes: a function's mark and release, a loop's, and
   *   the call-site reclaim (`analyzeFunctions` in `src/analysis/attributes.ts`,
   *   `reclaimsReturnedString` in `src/analysis/escape.ts`). A `using` arena the
   *   program writes is its meaning and stays;
   * - the `ffi-length` check a `toU64(buf.length)` count proves
   *   (`foreignBufferCountProven`), so every buffer count is held to its `len`.
   *
   * Kept, because neither is a proof about a value: a `tail` marker
   * (`marksTailCall` in `src/analysis/escape.ts`), which only asks that no stack slot or
   * arena scope outlive the call, and with both off here none can; and the
   * `unreachable` default of a `switch` over every member of a union
   * (`switchCoverage`), which the type system answers and the function's
   * missing `return` after it already rests on.
   *
   * `-O2` still runs on both sides.
   */
  noElision: boolean
  /**
   * WP35: a builtin the capability audit is to treat as having no row, so the
   * suite can reach the exit-70 path an unlabelled builtin takes
   * (`noteBuiltin` in `src/analysis/attributes.ts`). A test hook read from
   * `NISH_SIMULATE_ICE=unlabelled:<name>` (`src/support/ice.ts`), never a flag; `""`
   * otherwise.
   */
  unlabelledBuiltin: string
  /**
   * #1328: the source name of a bodiless instance whose stated stance is to be
   * treated as missing, so the suite can reach the unknown stance a dropped
   * one falls back to (`collectFacts` in `src/analysis/attributes.ts`). A test hook read
   * from `NISH_SIMULATE_ICE=nostance:<name>` (`src/support/ice.ts`), never a flag; `""`
   * otherwise.
   */
  statelessInstance: string
  /**
   * `--warn-portability` (WP33, docs/wp33-round-trip.md §5.2): run the
   * portability pass after checking and report the sites where the program's
   * TypeScript reading answers differently. It changes no byte of the IR; it
   * is here rather than in the driver alone, where `--no-warn-performance`
   * lives, because the pass is work `Compilation` would otherwise do on every
   * compile, and off by default means none of it is done.
   */
  warnPortability: boolean
  /**
   * `--emit-panics <file.json>`: the path the panic sites are written to, or
   * the empty string (`src/analysis/panics.ts`). Like the WP8 sidecars it changes no
   * byte of the IR; unlike them it does not change the build either, so
   * `buildModeOf` does not read it. The attribute walk records the sites only
   * when something will read them (`recordsPanics`).
   */
  emitPanics: string
  /**
   * Whether every function in the program's own modules is held to no panic
   * site but out of memory (`reportDeniedPanics` in `src/analysis/panics.ts`): the
   * default, which `--deny-panics` spells out and `ALLOW_PANICS_FLAG` turns
   * off, the last of the two on a line winning. It changes no byte of the IR:
   * a program it refuses writes none, and one it accepts is the one the build
   * would have compiled anyway. True from the constructor, so a path that
   * builds a program without reading the command line is strict unless it
   * says why not (`src/dump/checked.ts`, `cachedTool` in `src/compile.ts`).
   */
  denyPanics: boolean
  /**
   * `--deny-panics` was the last of it and `ALLOW_PANICS_FLAG` on the line:
   * the scope was asked for rather than taken by default, which is what
   * `--emit-ast`, a dump that stops before the check, refuses.
   */
  denyPanicsFlag: boolean
  /**
   * `DENY_MISUSE_FLAG`: a `misuse` call from `nish:panic`, which the no-panic
   * scope otherwise allows, is a site it refuses like `panic`
   * (`resolvePanicSites` in `src/analysis/panics.ts`). Like `--deny-panics` it
   * changes no byte of the IR.
   */
  denyMisuse: boolean
  /**
   * `--deny-retention`: every arena-retention warning in the program's own
   * modules (NL9002, NL9003, NL9011, NL9016, NL9018, NL9019) is an error instead
   * (`Compilation.denyRetention`). Like `--deny-panics` it changes no byte of
   * the IR: it only decides whether the build is allowed to happen.
   */
  denyRetention: boolean
  /**
   * `--emit-arena <file.json>`: the path the arena placement report is written
   * to, or the empty string (`src/analysis/arena-report.ts`). It reads the facts the
   * build computes anyway and changes no byte of the IR.
   */
  emitArena: string
  /**
   * `--explain-memory`: print, for the program's own modules, every loop and
   * function that keeps the memory it allocates past its arena scope, and
   * why (`Compilation.explainMemoryText`). It changes no byte of the IR.
   */
  explainMemory: boolean
  /**
   * `--explain-layout`: print, for every class, whether the compact-class rule
   * of docs/wp48-ref32-classes.md §3.1 picks it, or the first of its tests that
   * refuses it, with the size it has and would have
   * (`Compilation.explainLayoutText`). It changes no byte of the IR.
   */
  explainLayout: boolean
  /**
   * `--compact on|off`, on by default: whether a native build narrows the
   * classes the compact-class rule of docs/wp48-ref32-classes.md §3.1 picks.
   * Off narrows no class, `implements Compact` ones included, so the IR is
   * the IR of a build with no compact class.
   */
  compact: boolean
  /**
   * The root package's `"nish".noPanic` named at least one module, which puts
   * those modules in the scope even under `ALLOW_PANICS_FLAG`. Set by
   * `Compilation` once it has read the manifest, before anything records.
   */
  noPanicListed: boolean
  /**
   * `--emit-capabilities` will be written, and each function's entry in it
   * carries its panic sites. Driver-level like the file's path, which is why
   * only this much of it is here.
   */
  capabilityReport: boolean
  /**
   * WP36: the capabilities `--allow` grants, as a mask (`src/capabilities/capabilities.ts`),
   * or every bit when no `--allow` was given, so that the root package's own
   * allowlist intersects with it by `&` (`Compilation.refuseCapabilities`).
   */
  allowCapabilities: i32
  /** WP36: the capabilities `--deny` refuses, as a mask; 0 when none was given. */
  denyCapabilities: i32
  /**
   * WP50 §9: `--deterministic`. The program answers the same bits on every
   * target: the transcendentals and a float `%` are `std/math.ts`'s, a NaN's
   * bits are the quiet one, and a program that reaches a nondeterministic
   * capability is refused (`Compilation.refuseCapabilities`).
   */
  deterministic: boolean
  /**
   * WP64 S6: `--embed-tzdata`, 0 when it was not given, 1 for every zone and
   * 2 for `--embed-tzdata=named`, only the zones the program's modules spell.
   * Set, `nish/temporal-tzdata` resolves to `nish/temporal-tzdata-embedded`,
   * whose tables `Compilation.embedTzdataText` writes from
   * `std/temporal-tzdata.zones`.
   */
  embedTzdata: i32
  /**
   * WP37: `--sandbox`, 0 when it was not given, 1 for strict and 2 for
   * `--sandbox=best-effort`. The entry wrapper passes it to `nish_sandbox`
   * from `.preinit_array`; 0 leaves the IR byte for byte what it was.
   */
  sandbox: i32
  /**
   * WP37: the capabilities `main` reaches, as a mask, which the sandbox lets
   * through. Set by `Compilation.emit` from the facts it computes anyway.
   */
  sandboxCapabilities: i32
  /**
   * WP63 S3: how many restricted rings `nish_sandbox` makes before its filter
   * loads, the root package's `"nish".netRings` (1 when unset), or 0 when
   * `main` does not reach `NET_LISTEN_RING` or `net` is not granted. Set by
   * `Compilation.emit`.
   */
  sandboxNetRings: i32
  /**
   * WP50 S3: tag each wasm32 panic call with its site, for a program
   * `Compilation.guardsPanics` says is written for the panic guard. Set by
   * `Compilation.emit`.
   */
  panicSites: boolean
  /**
   * WP59 S3: `--memories 1|2`, the wasm memories a page module links with;
   * 0 when unset, which leaves it to `crossesMemories` (two for a
   * freestanding wasm compile without `--threads`, as `--profile wasm-host`
   * links by default). 1 is the Safari fallback.
   */
  memories: i32
  /**
   * WP55: the root storage of the whole program, by symbol, in module order,
   * for a build that makes a page module. The module declaring the first one
   * writes `nish_root_keep`, which hands every root's table to the runtime.
   * Set by `Compilation.emit`.
   */
  rootSymbols: string[]
  /**
   * WP55: some module of the program declares root storage, so memory older
   * than a call is reachable from a module constant as well as from the
   * parameters, and `rootsHoldNoPointer` proves nothing. Set by
   * `Compilation.analyze`, native and wasm builds alike.
   */
  holdsRoots: boolean
  /**
   * WP37: the directories `--allow fs.read=<dir>` and `--allow fs.write=<dir>`
   * scope those capabilities to under `--sandbox`, each resolved to its
   * absolute, symlink-free path. Empty when the capability is granted whole
   * or not scoped; the wrapper passes them to `nish_sandbox` as Landlock rules.
   */
  sandboxRead: string[]
  sandboxWrite: string[]
  /**
   * WP40 §2a: the programs, and the interpreters the kernel runs them
   * through, that a dependency's `process.spawn` grant names, when that grant
   * is the only way the program spawns. Under `--sandbox` the wrapper passes
   * them as the exec allowlist; empty leaves EXECUTE granted beneath `/`.
   */
  sandboxExec: string[]
  /**
   * WP40: `--update-capability-lock` computes the capability lockfile instead
   * of holding the build to it (`Compilation.checkCapabilityLock`).
   */
  updateCapabilityLock: boolean
  /**
   * WP28: whether this build is in the compatibility dialect, where a program
   * written for a JavaScript engine is met part way. `Compilation.settleDialect`
   * decides it before the first module loads: `--compat` (`compatFlag`), or
   * else `nish.compat` in the root `package.json`. It implies
   * `--number-mode f64` unless the command line names a mode
   * (`numberModeFlag`). Beyond that it marks each module it writes and
   * accepts what the features in `compatFeatures` admit (`src/features/compat/compat.ts`); a
   * program strict already answers gets the same answer
   * (`tests/compat-erasure.js`).
   */
  compat: boolean
  /** The command line gave `--compat` or `--compat=<list>`, which the root manifest does not override. */
  compatFlag: boolean
  /** The features this build allows (`src/features/compat/compat.ts`): the program's ceiling. */
  compatFeatures: string[]
  /** The command line gave `--number-mode`, which `--compat` then does not choose. */
  numberModeFlag: boolean

  constructor() {
    this.numberMode = NUMBER_MODE_I32
    this.optimizeAttributes = true
    this.runtimeDecls = false
    this.stackAlloc = true
    this.strictExports = true
    this.target = ""
    this.debugInfo = false
    this.threads = false
    this.compactLinks = false
    this.emitHeader = ""
    this.emitHpp = ""
    this.emitRust = ""
    this.emitDts = ""
    this.hosts = []
    this.emitLink = ""
    this.linksC = false
    this.simd128 = false
    this.emitNapi = ""
    this.emitNapiAsync = ""
    this.emitTs = ""
    this.link = ""
    this.lib = ""
    this.profile = "speed"
    this.packageRoot = ""
    this.json = false
    this.rangeReference = false
    this.noElision = false
    this.unlabelledBuiltin = ""
    this.statelessInstance = ""
    this.warnPortability = false
    this.emitPanics = ""
    this.denyPanics = true
    this.denyPanicsFlag = false
    this.denyMisuse = false
    this.denyRetention = false
    this.emitArena = ""
    this.explainMemory = false
    this.explainLayout = false
    this.compact = true
    this.noPanicListed = false
    this.capabilityReport = false
    this.allowCapabilities = -1
    this.denyCapabilities = 0
    this.deterministic = false
    this.embedTzdata = 0
    this.sandbox = 0
    this.sandboxCapabilities = 0
    this.sandboxNetRings = 0
    this.panicSites = false
    this.memories = 0
    this.rootSymbols = []
    this.holdsRoots = false
    this.sandboxRead = []
    this.sandboxWrite = []
    this.sandboxExec = []
    this.updateCapabilityLock = false
    this.compat = false
    this.compatFlag = false
    this.compatFeatures = []
    this.numberModeFlag = false
  }

  /**
   * Whether the attribute walk records panic sites and `Compilation.check`
   * resolves them: something reads them, the file, the capability report or
   * the no-panic scope.
   */
  recordsPanics(): boolean {
    return this.emitPanics.length > 0 || this.denyPanics || this.noPanicListed || this.capabilityReport
  }
}
