// `compile <entry.ts> [flags]`: stage1's compiler driver
// (docs/wp14-selfhost.md milestones S4 and S5).
//
// It loads the entry module and everything it imports — and every other file
// named on the command line, which is how a program names a module nothing
// imports — checks the program as a whole, and writes one `.ll` per module.
// Where they go is `planOutputs` below, and the rules are stage0's: `-o
// <dir>/` is one file per module, `-o <file.ll>` is the one module, `--link
// <exe>` puts them beside the binary, and naming nothing writes `<module>.ll`
// next to each source. Every directory in the way is made, the sidecars'
// included.
//
// The flags are the subset of stage0's that change the IR, `-g` included:
// DWARF is metadata in the `.ll` and costs the driver nothing. `--emit-checked`
// is here too, because the dump is this compiler's own tables and stage1
// already writes them byte for byte as stage0 does
// (`tests/self/checked_oracle.js`).
//
// The WP15 §8 performance warnings are here for the same reason and on the
// same terms: they change no byte of the IR, the analysis behind them is
// `src/checker.ts`'s and is already compared against stage0's word for word,
// so what was missing was the driver printing them. `--no-warn-performance`
// silences them, as it does on the other side.
//
// The WP33 portability warnings follow the same terms the other way round:
// `--warn-portability` turns them on, because they are about the program's
// TypeScript reading rather than about this build, and most programs never
// have one. They print after the performance warnings, on the same streams,
// and neither flag says anything about the other class.
//
// `--fix` rewrites the files on the command line with the machine-applicable
// fixes their diagnostics carry, round after round (`src/diagnostics/fix.ts`), and then
// reports what is left as this driver reports any compile, less the IR.
//
// `--emit-cargo` writes the module a cargo build script calls, and builds
// nothing itself. `--emit-header`, `--emit-hpp`, `--emit-rust`, `--emit-dts`
// and `--emit-napi` write the WP8 sidecars beside the IR, spelled and placed
// exactly as stage0 spells and places them
// (`tests/self/interop_oracle.js` compares every byte), each into a directory
// made the way the IR's is. `--emit-capabilities` writes the WP35 report the
// same way (`src/capabilities/report.ts`), and `--capabilities` prints its one
// line summary on stderr after the compile — before the program starts, under
// `run`, so the program's own stdout stays untouched.
//
// `-o`, `--link` and `--profile` are stage1's too, which is D4 answered rather
// than kept: `mkdirSync` and `spawnSync` are two runtime calls, and with them
// the output planning is the same twenty lines stage0's `src/index.ts` has and the link
// is the same `bash scripts/build.sh` that stage0 spawns. Nothing about the
// platform comes in with them, because the `uname` and the profile flag sets
// live in that script and always did — for both compilers.
//
// `--emit-ast` is answered here too (WP19 R1), and *what* it answers is the
// decision: stage0's AST dump prints the `typescript` package's node names and
// line:column spans, and stage1's tree is the flattened one `src/syntax/nodes.ts`
// defines, with its own vocabulary and byte offsets. Printing someone else's
// node names would be imitation rather than parity, so both compilers answer
// the flag and each answers it about its own tree. The printer is
// `ast-text.ts`, shared with `dump-ast.ts` so the flag and the parser oracle
// cannot drift, and the goldens are per compiler
// (`tests/cases/dump_ast.stdout` is stage0's, `tests/self/dump-ast.golden`
// this one's) because there is nothing between them to be an oracle.

import { realPath, writeTextFile } from "./driver/files"
import { astText } from "./syntax/ast-text"
import { playBreak } from "./break/break"
import { capabilitySummary, writeCapabilityReport } from "./capabilities/report"
import { CLI, PACKAGE_CONDITION, STD_PREFIX, VERSION } from "./driver/branding"
import { isStdModuleName, stdModuleNames, stdModulePath } from "./checker/std-modules"
import { agentDriven, Style, styleFor } from "../std/cli"
import { helpHint, helpText } from "./driver/cli-style"
import {
  capabilityIndex,
  capabilityNames,
  everyCapabilityName,
  optInCapabilities,
} from "./capabilities/capabilities"
import { compatFeatureNames, compatHasFeature, compatKnownText } from "./features/compat/compat"
import { CImportUse } from "./driver/c-modules"
import { addOnce, beneathAny, Compilation, EmittedModule } from "./driver/compilation"
import { NUMBER_MODE_F64, NUMBER_MODE_I32 } from "./checker/context"
import { checkedText } from "./dump/dump"
import {
  acceptsSidecars,
  ExternalFunction,
  externalFunctions,
  pushAll,
  refuseCompactSidecars,
} from "./interop/abi"
import { generateDts } from "./interop/dts"
import { generateHeader, headerSymbols } from "./interop/header"
import { cargoDirectives, cargoName, generateCargo } from "./interop/cargo"
import { acceptsHpp, generateHpp } from "./interop/hpp"
import { generateNapiShim, napiBridges } from "./interop/napi"
import { generateRust } from "./interop/rust"
import { generateWasmLoader, wasmLoaderPath } from "./interop/wasm"
import { unsafeModule } from "./checker/nish-modules"
import { buildsPageModule, linksPageModule } from "./checker/visibility"
import {
  C_IMPORT_ENTRY,
  LINK_ENTRY,
  LINK_SHAPE,
  LINK_UNGRANTED,
  LinkManifest,
  LinkRequest,
  linkKeys,
  manifestLink,
  manifestLinkOutside,
  manifestLinkSuffixes,
  manifestNish,
} from "./driver/manifest"
import { ALLOW_PANICS_FLAG, DENY_MISUSE_FLAG, Options } from "./driver/options"
import { packageDirOf } from "./driver/packages"
import { basename, basenameWithout, dirname, joinPath, relativePath } from "./support/paths"
import { hexOfI64, jsonQuote, splitByte } from "./support/strings"
import { codeFor, TOOLCHAIN } from "./diagnostics/codes"
import { Diagnostic, docFor, formatList, SourceFile } from "./diagnostics/diagnostics"
import { EmittedProgram, emitTypeScript } from "./emit-ts/emit-ts"
import { emitFaultEvals } from "./contracts/fault-eval"
import { fixProgram } from "./diagnostics/fix"
import {
  internalErrorFor,
  simulatedInternalError,
  simulatedStatelessInstance,
  simulatedUnlabelledBuiltin,
} from "./support/ice"
import { isAndroidTriple, resolveTarget, supportedTargets, WINDOWS_TRIPLE } from "./codegen/target"
import { cImport } from "./tools/c-import/c-import"
import { cImportSync } from "./tools/c-import/sync"
import { protoCommand } from "./tools/proto/cli"
import { schemaCommand } from "./tools/schema/cli"
import {
  RELEASE_HELPER_SOURCE,
  planUpgrade,
  runUpgrade,
  startNoticeCheck,
  updateNotice,
} from "./driver/upgrade"
import { askPkgConfig, isObjectFile, isStaticLibrary } from "./driver/link-inputs"
import { WATCH_SUPERVISOR_SOURCE, watchedModules, watchState } from "./driver/watch"
import { moduleCacheKey, moduleCacheRoot } from "./driver/build-cache"
import {
  anyCallsSqlite,
  anyReadsTrustStore,
  libraryFileNames,
  LinkSet,
  linkSetLines,
  makeRulePaths,
  runBinaryName,
  runCacheKey,
  runCacheRoot,
  runtimeCacheKey,
  runtimeCacheRoot,
  runtimeEntryUnits,
  sha256Hex,
  sqliteCacheKey,
  sqliteFingerprint,
  sqliteUnits,
} from "./driver/run-cache"

/**
 * The help, painted for the stream it goes to: `--help` answers on stdout and
 * a usage error on stderr, and either may be a terminal while the other is a
 * pipe. `src/driver/cli-style.ts` holds the text and `std/cli.ts` the colour policy. An agent's
 * help also names the rules card shipped with the package, by the path it can
 * read, so the package is looked for only then, and through `findPackage`: the
 * owner checks a compile runs keep a card in a package this user may not trust
 * from being handed to an agent as its rules. Those checks are processes, and
 * a person's help never pays for them.
 */
const usageText = (fd: i32): string => {
  const agent = agentDriven()
  let guide = ""
  if (agent) {
    guide = "docs/AI.md in the nish package (its root was not found or was refused)"
    const root = findPackage().root
    if (root.length > 0) {
      const card = realPath(`${root}/docs/AI.md`)
      guide = card ?? `docs/AI.md in the nish package (not in ${root})`
    }
  }
  return helpText(styleFor(fd, agent), guide)
}

/**
 * The link recipes `scripts/build.sh` knows, in the order stage0 lists them
 * (`PROFILES` in stage0's `src/index.ts`). A module constant is a scalar here, so the
 * set is a predicate and the list is the string the message needs.
 */
const PROFILE_NAMES: string = "speed, size, debug, wasi"

const isProfile = (name: string): boolean =>
  name === "speed" || name === "size" || name === "debug" || name === "wasi"

/**
 * The one x86-64 level `--cpu` accepts (docs/LANGUAGE.md, "The CPU level"):
 * the link compiles the program and the runtime for it, and the constant-time
 * check reads its assembly (CT-16). Every other level is refused rather than
 * passed to clang unread. `native` is refused for a measured reason, which
 * `NATIVE_REFUSED` gives: the check does not pass at every CPU it names.
 */
const CPU_LEVEL: string = "x86-64-v3"

/**
 * The wasm32 level, for a page or for WASI: `scripts/build.sh --cpu simd128`
 * compiles the C and the runtime with it, and the `.ll` has to say so on each
 * function, or LLVM inlines no such C function into Nish.
 */
const CPU_SIMD128: string = "simd128"

/** The levels a refusal of `--cpu` names. */
const CPU_LEVELS: string = "x86-64-v3, or simd128 for wasm32"

/**
 * Why `--cpu native` is refused (docs/security/ct-verification.md, CT-16):
 * read under clang 18 at `-march=znver2`, `znver3`, `znver4` and
 * `sapphirerapids`, the `ct_asm_chacha20poly1305` fixture holds a branch the
 * checker refuses, so a native build on those CPUs could ship assembly the
 * check does not pass.
 */
const NATIVE_REFUSED: string =
  "under clang 18 the constant-time check (CT-16) refuses the assembly made for some CPUs native names (znver2 to znver4, sapphirerapids)"

/**
 * `mkdir -p`: the directory and every parent it needs. `mkdirSync` makes one
 * level and answers whether it is there afterwards, so this is the walk up and
 * back down that Node's `{ recursive: true }` hides.
 *
 * Answers false for the first level that could not be made, which the caller
 * turns into its own message: the compiler has no exceptions and the path is
 * the useful half of the diagnostic.
 */
const makeDirectory = (dir: string): boolean => {
  if (dir.length === 0 || dir === "." || dir === "/") {
    return true
  }
  const parent = dirname(dir)
  if (parent !== dir && !makeDirectory(parent)) {
    return false
  }
  return mkdirSync(dir).isOk()
}

/**
 * The name of a scratch entry under `parent`, `tmp-`, the clock and the
 * attempt, then `suffix`. The clock alone is not unique: two processes sharing
 * a cache read it in the same tick (CI's macOS runners do), so each name is
 * taken by an exclusive create and a taken one is never reused.
 */
const scratchName = (parent: string, attempt: i32, suffix: string): string =>
  `${parent}/tmp-${hexOfI64(monotonicNanos(), 16)}-${attempt}${suffix}`

/**
 * A new directory under `parent` that this process made and no other shares:
 * `mkdir` refuses a name already there (EEXIST, 17), so of two processes that pick
 * one name exactly one gets it and the other tries the next. "" when none
 * could be made.
 */
const makeScratchDirectory = (parent: string): string => {
  if (!makeDirectory(parent)) {
    return ""
  }
  for (let attempt: i32 = 0; attempt < 16; attempt++) {
    const dir = scratchName(parent, attempt, "")
    const made = mkdirSyncMode(dir, 0o700)
    if (made.isOk()) {
      return dir
    }
    if (made.error !== 17) {
      return ""
    }
  }
  return ""
}

/**
 * A new empty file under `parent`, ending in `suffix`, that this process
 * created and no other shares, as `makeScratchDirectory` takes a directory.
 * "" when none could be made.
 */
const makeScratchFile = (parent: string, suffix: string): string => {
  for (let attempt: i32 = 0; attempt < 16; attempt++) {
    const file = scratchName(parent, attempt, suffix)
    const made = createFileSync(file, "", 0o600)
    if (made.isOk()) {
      return file
    }
    if (made.error !== 17) {
      return ""
    }
  }
  return ""
}

/** `makeDirectory(dirname(file))`, reported once and the same way everywhere. */
const makeDirectoryFor = (file: string): boolean => {
  const dir = dirname(file)
  if (makeDirectory(dir)) {
    return true
  }
  console.error(`compile: cannot create directory ${dir}`)
  return false
}

/**
 * Where each module's IR goes, in module order — the same rules as
 * `planOutputs` in stage0's `src/index.ts`:
 *
 *   -o <dir>/     one `.ll` per module, named by its stem
 *   -o <file.ll>  the one module's IR; two or more modules is refused, with
 *                 their names, rather than silently picking one
 *   --link <exe>  `<exe>.ll` for a single module, `<exe>.modules/` otherwise,
 *                 so the intermediates land beside the binary
 *   (none)        `<module>.ll` beside each source
 *
 * Answers an empty array when it refused, having said why.
 *
 * `-o <dir>` *without* the trailing slash is a directory too when one is
 * already there, which is stage0's rule and needed the `stat` that
 * `isDirectorySync` now is (WP14 §7a). The trailing slash still names a
 * directory that does not exist yet, which is why both tests are here and in
 * that order: the spelling first, because it is an answer about the string and
 * not about the file system, and it is the one every caller in the tree writes.
 */
const planOutputs = (
  stems: string[],
  paths: string[],
  written: string[],
  output: string,
  link: string
): string[] => {
  const out: string[] = []
  if (output.length > 0) {
    if (output.endsWith("/")) {
      return perModule(stems, output.substring(0, output.length - 1))
    }
    if (isDirectorySync(output)) {
      return perModule(stems, output)
    }
    if (stems.length === 1) {
      out.push(output)
      return out
    }
    const which = written.length === stems.length ? "" : ", and one the compiler adds"
    console.error(
      `compile: ${stems.length} modules would be written (${written.join(", ")}${which}); pass \`-o <dir>/\` to write one .ll per module`
    )
    return out
  }
  if (link.length > 0) {
    // Keep intermediates next to the binary rather than next to the sources.
    if (stems.length === 1) {
      out.push(`${link}.ll`)
      return out
    }
    return perModule(stems, `${link}.modules`)
  }
  for (const path of paths) {
    out.push(path.endsWith(".ts") ? `${path.substring(0, path.length - 3)}.ll` : `${path}.ll`)
  }
  return out
}

const perModule = (stems: string[], dir: string): string[] => {
  const out: string[] = []
  for (const stem of stems) {
    out.push(`${dir}/${stem}.ll`)
  }
  return out
}

/**
 * The diagnostics of a failed compilation, in whichever of stage0's two shapes
 * was asked for: `--json` is one flat object per line on **stdout**, every
 * error and no excerpt, for an editor to read; the default is the human report
 * on stderr, capped where stage0 caps it.
 */
const report = (compilation: Compilation, json: boolean): void => {
  if (!json) {
    writeError(`${compilation.sink.styledFormat(20, diagnosticStyle())}\n`)
    return
  }
  for (const diagnostic of compilation.sink.sorted()) {
    console.log(diagnostic.json())
  }
}

/**
 * How a diagnostic report on stderr is painted: the policy `--help` follows
 * (`styleFor`), for a person at a terminal and never for an agent. It is asked
 * only when there is a report to print, because on a terminal it forks
 * `/bin/sh` for `tput`, and a clean compile pays nothing for it.
 */
const diagnosticStyle = (): Style => styleFor(2, agentDriven())

/**
 * The style the warning reports of one run share, built by the first of them
 * that prints and kept for the rest, so a run with all three classes of
 * warning still asks the terminal once.
 */
class WarningStyle {
  style: Style | null

  constructor() {
    this.style = null
  }

  get(): Style {
    const known = this.style
    if (known !== null) {
      return known
    }
    const made = diagnosticStyle()
    this.style = made
    return made
  }
}

/**
 * The WP15 §8 performance warnings, in the same two shapes and on the same two
 * streams stage0 prints them on (`reportPerformance` in stage0's `src/index.ts`): the
 * human report on **stderr**, capped where the error report is capped, or one
 * flat object per warning on **stdout** under `--json`. Neither touches the
 * exit code, and `--no-warn-performance` silences both.
 *
 * Only a compilation that checked cleanly gets here, which is the rule and not
 * an accident of placement: advice about code that does not compile is noise,
 * and the caller returns before this on an error.
 */
const reportPerformance = (
  compilation: Compilation,
  enabled: boolean,
  json: boolean,
  style: WarningStyle
): void => {
  if (enabled) {
    reportWarnings(compilation.sink.warnings, "performance", json, style)
  }
}

/**
 * The WP33 portability warnings, printed the way the performance ones are and
 * right after them. The list is empty unless `--warn-portability` ran the pass
 * (`Compilation.reportPortability`), so there is no flag to test here.
 */
const reportPortability = (compilation: Compilation, json: boolean, style: WarningStyle): void => {
  reportWarnings(compilation.sink.portability, "portability", json, style)
}

/**
 * The deprecation warnings, printed the way the other two classes are and
 * ahead of both. There is no flag to silence them and `nish run` prints them
 * too: each names a form a later release takes away, or one kept only for
 * ported code (a bare `number`), and the program's author is the reader who
 * has to hear it.
 */
const reportDeprecations = (compilation: Compilation, json: boolean, style: WarningStyle): void => {
  reportWarnings(compilation.sink.deprecations, "deprecation", json, style)
}

/**
 * One warning list: its objects on stdout under `--json`, else its report on
 * stderr, capped at the twenty the error report is; nothing when it is empty.
 */
const reportWarnings = (warnings: Diagnostic[], kind: string, json: boolean, style: WarningStyle): void => {
  if (warnings.length === 0) {
    return
  }
  if (json) {
    for (const warning of warnings) {
      console.log(warning.json())
    }
    return
  }
  writeError(`${formatList(warnings, kind, 20, style.get())}\n`)
}

/**
 * A failure that belongs to the command line rather than to the program: it
 * has no source span, so it cannot go through the sink. stage0 prints it with
 * an `error:` prefix on stderr, or as one flat object on stdout under
 * `--json`, and this answers in the same two shapes.
 */
const reportRootFailure = (message: string, json: boolean): void => {
  if (json) {
    const code = codeFor("error", message)
    console.log(
      `{"severity":"error","code":"${code}","doc":"${docFor(code)}","message":${jsonQuote(message)}}`
    )
    return
  }
  console.error(`error: ${message}`)
}

/**
 * A program that did not load: a root that could not be opened, or the
 * diagnostics of the module that failed to parse or Phase 0.
 */
const reportLoadFailure = (compilation: Compilation, json: boolean): void => {
  if (compilation.unreadableRoot.length > 0) {
    // stage0 answers a root it cannot open with the syscall it failed at,
    // on stderr with an `error:` prefix, or as one JSON object under
    // `--json` (stage0's `src/index.ts`). The errno itself stays stage0's: Node names
    // it, and `Compilation.discover` keeps only the path `readFileSync` failed on.
    reportRootFailure(`cannot open ${compilation.unreadableRoot}`, json)
  } else if (compilation.sink.hasErrors()) {
    report(compilation, json)
  }
}

/**
 * A `--link` failure: the C toolchain could not be used, so the run is wrong
 * rather than the program. stage0 shapes it the same way (`failureJson` in
 * stage0's `src/index.ts`) and both carry the band-0 code, so a reader parses one shape
 * whichever compiler it ran.
 */
const reportToolchainFailure = (message: string, json: boolean): void => {
  if (json) {
    console.log(
      `{"severity":"error","code":"${TOOLCHAIN}","doc":"${docFor(TOOLCHAIN)}","message":${jsonQuote(message)}}`
    )
    return
  }
  console.error(message)
}

/**
 * The install line for a C toolchain on each platform, the one this compiler is
 * running on marked with `>`, so the reader finds theirs without being told
 * which it is.
 */
const toolchainInstallHint = (): string => {
  const lines: string[] = []
  lines.push(`${platformMark("linux")} Ubuntu / Debian:  sudo apt-get install -y clang-18 lld-18 llvm-18`)
  lines.push(`${platformMark("linux")} Fedora:           sudo dnf install clang lld llvm`)
  lines.push(
    `${platformMark("darwin")} macOS:            brew install llvm@18   (or: xcode-select --install)`
  )
  lines.push(`${platformMark("win32")} Windows:          use WSL (Ubuntu) and follow the Ubuntu line`)
  return lines.join("\n")
}

/** `>` beside the install line for the platform this compiler is running on. */
const platformMark = (platform: string): string => (process.platform === platform ? ">" : " ")

/** The C compiler `scripts/build.sh` runs: `CC` when it is set and not empty, `clang` otherwise. */
const cCompiler = (): string => {
  const fromEnvironment = getenv("CC")
  return fromEnvironment !== null && fromEnvironment.length > 0 ? fromEnvironment : "clang"
}

/**
 * Whether the C compiler `scripts/build.sh` will use can be run at all: `CC`
 * when it is set and not empty, `clang` otherwise -- the rule the script itself
 * follows -- asked for `--version` with both streams discarded. Empty when it
 * answers 0, and otherwise the whole report, which names what was run, what it
 * answered, and how to install one. `asker` is the flag or command that
 * needed it, which opens the report.
 */
const missingToolchain = (asker: string): string => {
  const cc = cCompiler()
  const probe: string[] = []
  probe.push(cc)
  probe.push("--version")
  const status = spawnSyncTo(probe, "/dev/null", "/dev/null")
  if (status === 0) {
    return ""
  }
  const why = status < 0 ? `${cc} could not be run` : `\`${cc} --version\` exited with ${status}`
  const lines: string[] = []
  lines.push(`${asker}: no usable C compiler found (${why}).`)
  lines.push(
    `${CLI} needs clang (LLVM 18 recommended) on PATH, or CC=<compiler>, to build a binary. Install it with:`
  )
  lines.push(toolchainInstallHint())
  lines.push(
    `See docs/INSTALL.md. Without --link, ${CLI} still writes the LLVM IR (.ll) for you to build yourself.`
  )
  return lines.join("\n")
}

/**
 * The first eight bytes of the indexed profile `llvm-profdata merge` writes,
 * `\xfflprofi\x81`, and of the raw `.profraw` an instrumented binary writes,
 * `\x81rforpl\xff`. `llvm-profdata show` reads either, so the raw one, which
 * clang refuses as bad magic deep in the link, is told apart here.
 */
const INDEXED_PROFILE_MAGIC: readonly i32[] = [255, 108, 112, 114, 111, 102, 105, 129]
const RAW_PROFILE_MAGIC: readonly i32[] = [129, 114, 102, 111, 114, 112, 108, 255]

/** Whether `bytes` starts with the eight bytes of `magic`. */
const startsWithMagic = (bytes: u8[], magic: readonly i32[]): boolean => {
  if (bytes.length < magic.length) {
    return false
  }
  // `i < bytes.length` repeats the test above where the prover sees it, so the
  // read keeps no bounds check (NL9007).
  let i = 0
  while (i < magic.length && i < bytes.length) {
    if (toI32(bytes[i]) !== magic[i]) {
      return false
    }
    i = i + 1
  }
  return true
}

/**
 * The `/bin/sh` script `pgoProblem` asks a profile's type with: exit 0 for a
 * regular file, `PROFILE_KIND_DIRECTORY` for a directory, and
 * `PROFILE_KIND_OTHER` for anything else. `$1` is the profile's real path, an operand, never script text.
 */
const PROFILE_KIND_SCRIPT: string = 'if [ -d "$1" ]; then exit 4; fi; if [ -f "$1" ]; then exit 0; fi; exit 5'

/** The status `PROFILE_KIND_SCRIPT` exits with for a directory. */
const PROFILE_KIND_DIRECTORY: i32 = 4

/** The status `PROFILE_KIND_SCRIPT` exits with for a FIFO, device or socket. */
const PROFILE_KIND_OTHER: i32 = 5

/**
 * Why a `--pgo-generate` or `--pgo-use` line is refused, without the
 * `compile: ` prefix, or `""`. The flags shape the link, so they need one;
 * only the speed and size recipes optimise, so only they take a profile; and
 * a profile is trained on this machine, so the target is the host. A
 * `--pgo-use` file must be a regular file holding an indexed profile, not a
 * raw `.profraw`. `real` is `use` resolved once by the caller, or null.
 */
const pgoProblem = (
  flag: string,
  generate: boolean,
  use: string,
  real: string | null,
  link: string,
  profile: string,
  target: string
): string => {
  if (generate && use.length > 0) {
    return "--pgo-generate and --pgo-use cannot be used together: link the training binary with one, then the optimised one with the other"
  }
  if (link.length === 0) {
    return `${flag} needs --link: it shapes the binary the link builds, and the IR does not change`
  }
  if (profile !== "speed" && profile !== "size") {
    return `${flag} cannot be used with --profile ${profile}: only speed and size optimise, so only they take a profile`
  }
  if (target.length > 0) {
    const host = resolveTarget("host")
    if (host === null || host.triple !== target) {
      return `${flag} trains and builds for this machine, and the target is ${target}`
    }
  }
  if (use.length === 0) {
    return ""
  }
  const merge = "write one with `llvm-profdata merge -o <file>.profdata <runs>.profraw`"
  if (real === null) {
    return `--pgo-use: no profile at \`${use}\`; ${merge}`
  }
  // The resolved path's type, before anything opens it: a FIFO would block the
  // read below with no writer, and a device never ends. The question goes to
  // `/bin/sh`, as `distrustOf`'s does, because `lstatOwnerModeSync` is refused
  // on a wasm32 build and `src/` is also the web compiler. It fails closed: a
  // probe that cannot run, or answers with a status the script never exits
  // with, refuses the profile as one whose type could not be checked.
  const kind = spawnSyncTo(["/bin/sh", "-c", PROFILE_KIND_SCRIPT, "sh", real], "/dev/null", "/dev/null")
  if (kind === PROFILE_KIND_DIRECTORY) {
    return `--pgo-use: \`${use}\` is a directory, not a profile; ${merge}`
  }
  if (kind === PROFILE_KIND_OTHER) {
    return `--pgo-use: \`${use}\` is not a regular file, so not a profile; ${merge}`
  }
  if (kind !== 0) {
    return `--pgo-use: the type of \`${use}\` could not be checked, because \`/bin/sh\` did not answer; the profile is refused`
  }
  const read = readBytesSync(real)
  if (read.isErr()) {
    return `--pgo-use: \`${use}\` cannot be read; check its permissions`
  }
  const bytes = read.value
  if (startsWithMagic(bytes, RAW_PROFILE_MAGIC)) {
    return `--pgo-use: \`${use}\` is a raw profile a --pgo-generate binary wrote; merge it first: \`llvm-profdata merge -o <file>.profdata ${use}\``
  }
  if (!startsWithMagic(bytes, INDEXED_PROFILE_MAGIC)) {
    return `--pgo-use: \`${use}\` is not a profile \`llvm-profdata merge\` writes; ${merge}`
  }
  return ""
}

/**
 * Why a `--lib` line is refused, without the `compile: ` prefix, or `""` (WP99
 * S14). `--lib` says what `--link` writes, and a library is native code that a
 * C program links, so what builds no native link, or shapes a process's own
 * `main`, does not go with it. The header is required because the checks on
 * what C can call (`acceptsSidecars`, `src/interop/abi.ts`) run for the file
 * that declares it; the line that lacks only that is told so last.
 */
const libraryProblem = (link: string, profile: string, opts: Options, pgo: boolean): string => {
  if (opts.emitTs.length > 0) {
    return "`--lib` cannot be used with --emit-ts, which writes the program as TypeScript and links nothing"
  }
  if (link.length === 0) {
    return "--lib needs --link <file>, the library it writes"
  }
  if (profile === "wasi" || opts.target.startsWith("wasm")) {
    return "--lib writes a native library; a wasm module already is one a host loads"
  }
  if (opts.target === WINDOWS_TRIPLE || isAndroidTriple(opts.target)) {
    return `--lib does not write a library for ${opts.target} yet`
  }
  if (opts.sandbox !== 0) {
    return "`--sandbox` cannot be used with --lib: a library has no `main`, and the process that loads it is not the compiler's to confine"
  }
  if (pgo) {
    return "`--lib` cannot be used with --pgo-generate or --pgo-use, which train a program"
  }
  return opts.emitHeader.length === 0
    ? "--lib needs --emit-header <file.h>, which declares the functions the library exports"
    : ""
}

/** The byte that separates the names of one `--allow` or `--deny` value. */
const COMMA: i32 = 44

/**
 * WP36: one `--allow` or `--deny` value, `fs.read,exit`, as a mask
 * (`src/capabilities/capabilities.ts`), or -1 once it has printed why the line is refused,
 * which is exit 2 like every usage error (docs/wp36-capability-policy.md §2).
 * A name is exactly one `--emit-capabilities` prints. A directory scope is
 * kept in `scopes` as written, `<flag> <name>=<dir>`, and grants no bit here:
 * only `--sandbox` holds a program to a directory, and it may come later on
 * the line, so `capabilityScopes` decides once the whole line is read.
 */
const capabilityListMask = (flag: string, list: string, scopes: string[]): i32 => {
  let mask = 0
  for (const name of splitByte(list, COMMA)) {
    const scope = name.indexOf("=")
    const whole = scope >= 0 ? name.slice(0, scope) : name
    const index = capabilityIndex(whole)
    if (index < 0) {
      console.error(
        `compile: \`${flag} ${name}\` names no capability; the names are ${everyCapabilityName()}`
      )
      return -1
    }
    if (scope >= 0) {
      continue
    }
    if ((optInCapabilities() & (1 << index)) !== 0 && flag === "--allow") {
      console.error(
        `compile: \`--allow unsafe\` is refused: importing \`${unsafeModule()}\` is the opt-in to it, so a policy can only deny it (\`--deny unsafe\`)`
      )
      return -1
    }
    mask = mask | (1 << index)
  }
  // Kept in a loop of its own: a store in the one above would hold every
  // pass's memory, the refusals' included, to the caller's.
  for (const name of splitByte(list, COMMA)) {
    if (name.indexOf("=") >= 0) {
      scopes.push(`${flag} ${name}`)
    }
  }
  return mask
}

/**
 * WP37 §2: the directory scopes `capabilityListMask` kept, judged once the
 * line is read. Without `--sandbox` the first is refused as it always was:
 * the compiler cannot prove which path a program opens, and nothing at run
 * time would hold it to one. With it, `--allow fs.read=<dir>` and
 * `--allow fs.write=<dir>` grant the capability and become Landlock rules
 * beneath the directory, which is resolved here to the absolute, symlink-free
 * path the rule is written for, and must exist. A capability `--allow` also
 * grants whole keeps no scope, since the whole grant is wider. Answers the
 * bits the scopes grant, or -1 after the refusal.
 */
const capabilityScopes = (scopes: string[], whole: i32, opts: Options): i32 => {
  let mask = 0
  for (const entry of scopes) {
    const space = entry.indexOf(" ")
    const flag = entry.slice(0, space)
    const name = entry.slice(space + 1)
    const equals = name.indexOf("=")
    const capability = name.slice(0, equals)
    const dir = name.slice(equals + 1)
    const scopable = flag === "--allow" && (capability === "fs.read" || capability === "fs.write")
    if (opts.sandbox === 0) {
      console.error(
        `compile: \`${entry}\` scopes a capability to a directory, which the compiler cannot prove and nothing enforces: grant \`${capability}\` whole, or leave it out`
      )
      return -1
    }
    if (!scopable) {
      console.error(
        `compile: \`${entry}\` scopes a capability to a directory, which \`--sandbox\` does only for \`--allow fs.read\` and \`--allow fs.write\`: grant \`${capability}\` whole, or leave it out`
      )
      return -1
    }
    const real: string | null = dir.length === 0 ? null : realPath(dir)
    if (real === null || !isDirectorySync(real)) {
      console.error(
        `compile: \`${entry}\` names no directory; a scope is a directory that exists when the program is built`
      )
      return -1
    }
    const bit = 1 << capabilityIndex(capability)
    mask = mask | bit
    if ((whole & bit) === 0) {
      if (capability === "fs.read") {
        opts.sandboxRead.push(real)
      } else {
        opts.sandboxWrite.push(real)
      }
    }
  }
  return mask
}

/** The words one guess away from `nish break`, which get a riddle rather than a missing file. */
const nearMiss = (word: string): boolean =>
  word === "brick" || word === "bricks" || word === "breakout" || word === "game" || word === "play"

/**
 * The compiler's own path, for a program that runs it again (the watch
 * supervisor, the update notice's check): `argv[0]` when it names a path, else
 * where `$PATH` finds it, or empty when neither does.
 */
const selfPath = (): string =>
  process.argv[0].indexOf("/") >= 0 ? process.argv[0] : programOnPath(process.argv[0])

/**
 * The commands the update notice is never shown after: `nish run`, whose
 * stderr is the program's; `nish upgrade`, which says the same thing itself;
 * `nish break`; anything with `--json`, whose stderr a tool reads; and a usage
 * error or a crash, whose stderr should say only what went wrong.
 */
const noticeSuppressed = (status: i32): boolean => {
  if (status !== 0 && status !== 1) {
    return true
  }
  const command = process.argv[1]
  if (command === "run" || command === "upgrade" || command === "break") {
    return true
  }
  for (const arg of process.argv) {
    if (arg === "--json") {
      return true
    }
  }
  return false
}

/**
 * `nish upgrade [<version>] [--check]` (`src/driver/upgrade.ts`): refuses what it can
 * without the network, then builds the release helper and runs it from a
 * scratch directory beside it, removed afterwards.
 */
const upgrade = (): i32 => {
  const self = selfPath()
  const real = self.length === 0 ? "" : realPath(self)
  const plan = planUpgrade(process.argv, 2, real ?? self)
  if (plan.status >= 0) {
    return plan.status
  }
  const pkg = findPackage()
  if (pkg.wasRefused()) {
    reportToolchainFailure(`upgrade: no package root this user may trust (${pkg.where()})`, false)
    return 3
  }
  const tool = cachedTool(pkg, "release", RELEASE_HELPER_SOURCE, "the release helper", false)
  if (tool.status !== 0) {
    return tool.status
  }
  const scratch = `${tool.dir}/upgrade-${hexOfI64(monotonicNanos(), 16)}`
  if (!makeDirectory(scratch)) {
    reportToolchainFailure(`upgrade: cannot create ${scratch}`, false)
    return 3
  }
  const status = runUpgrade(plan, tool.binary, scratch)
  spawnSync(["rm", "-rf", "--", scratch])
  return status
}

export const main = (): i32 => {
  const status = commandMain()
  if (updateNotice(noticeSuppressed(status))) {
    startNoticeCheck(selfPath())
  }
  return status
}

const commandMain = (): i32 => {
  if (process.argv.length < 2) {
    console.error(usageText(2))
    return 2
  }
  // `nish break` is left out of the help, the guide and `llms.txt` on
  // purpose. Its only pointers are the wall under the help's title and the
  // riddle the near-miss words get. It plays the brick breaker in
  // `src/break*.ts`, and refuses a pipe with exit 1. A file named `break` in
  // the working directory wins, as any other file would.
  if (process.argv.length === 2 && process.argv[1] === "break" && realPath("break") === null) {
    return playBreak()
  }
  if (process.argv.length === 2 && nearMiss(process.argv[1]) && realPath(process.argv[1]) === null) {
    console.error(`no file named ${process.argv[1]}. every loop needs one, though.`)
    return 1
  }
  // `nish upgrade` is a documented command, so unlike `break` it wins over a
  // file named `upgrade` in the working directory, as `run` does.
  if (process.argv[1] === "upgrade") {
    return upgrade()
  }
  // `nish c-import` writes a module from a C header (src/tools/c-import/c-import.ts).
  if (process.argv[1] === "c-import") {
    return process.argv.length > 2 && process.argv[2] === "--sync"
      ? cImportSync(process.argv, privateCacheRoot(), diagnosticStyle())
      : cImport(process.argv)
  }
  // `nish proto` writes message classes from a .proto file (src/tools/proto/cli.ts).
  if (process.argv[1] === "proto") {
    return protoCommand(process.argv)
  }
  if (process.argv[1] === "schema") {
    return schemaCommand(process.argv)
  }
  const opts = new Options()
  opts.unlabelledBuiltin = simulatedUnlabelledBuiltin()
  opts.statelessInstance = simulatedStatelessInstance()
  // `nish run [flags] <file.ts> [args ...]`: the flags before the file are the
  // compiler's and everything after it is the program's, so a script is run by
  // the same line a shebang writes. The debug recipe is the default because a
  // script is relinked on every edit, and its link is the fast one.
  const runMode = process.argv.length >= 2 && process.argv[1] === "run"
  // The first flag seen that asks for a product — IR at a chosen path, a
  // binary, a sidecar or a dump — which neither `run` nor `--fix` writes, and
  // the first of the others `run` refuses (`--target`, `--fix`). Both are
  // refused once the whole line is read rather than wherever they appeared.
  // `--fix` rewrites the sources and emits and links nothing, so it refuses a
  // flag that shapes what a compile emits or links (`--target`, `-g`,
  // `--threads`, `--runtime-decls`, `--plain`) as it refuses a product, rather
  // than dropping it: whatever such a flag changes, the checker's answer to a
  // wasm `--target` included, is for the compile that follows the fix.
  // `irFlag` keeps the first of those apart from `notForRun`, which `--fix`
  // itself may already hold. `--no-stack-alloc` is not one: the escape
  // analysis the check runs for its arena diagnostics reads it, so it can
  // change what `--fix` reports.
  let productFlag = ""
  let notForRun = ""
  let irFlag = ""
  let fix = false
  let runArgsFrom = process.argv.length
  const roots: string[] = []
  let output = ""
  let link = ""
  let profile = runMode ? "debug" : "speed"
  // `--cpu`: empty for the baseline CPU, else one of CPU_LEVELS.
  // CPU_LEVEL is driver-level like the profile: it changes the link, never a
  // byte of the IR. CPU_SIMD128 also marks every function (`opts.simd128`).
  let cpu = ""
  // `--pgo-generate` and `--pgo-use <file>`: link an instrumented binary, or
  // one optimised with a merged profile. Driver-level like `--cpu`: the IR
  // does not move; build.sh puts the flag on every unit and the link.
  // `pgoUse` is the profile's real path once the line is read, because
  // build.sh compiles SQLite from inside its own directory.
  let pgoGenerate = false
  let pgoUse = ""
  // `--debug-arena`: link the runtime whose arena traps a stale reference.
  // Driver-level like `--cpu`: it changes the runtime, never the IR.
  let debugArena = false
  let json = false
  let emitChecked = false
  let emitAst = false
  // WP35: the report file, and whether to print the one-line summary. Both are
  // driver-level, like the warnings: they change no byte of the IR.
  let capabilitiesFile = ""
  let capabilitiesLine = false
  let emitCargo = ""
  // WP36: the first policy flag seen, for the refusals that name it, and what
  // the `--allow`s granted between them (an allowlist is their union).
  let policyFlag = ""
  let allowed = 0
  // WP37: the directory scopes, as written, for `capabilityScopes`.
  const scopes: string[] = []
  // WP15 §8: on by default on both sides, and driver-level rather than an
  // `Options` field, because it changes no byte of the IR.
  let warnPerformance = true
  // `nish run --watch` (`src/driver/watch.ts`), and the state file of the rebuild a
  // watch starts, which builds into the cache and writes it instead of running.
  let watch = false
  let watchStateFile = ""
  let arg = runMode ? 2 : 1
  while (arg < process.argv.length) {
    const value = process.argv[arg]
    if (value === "--number-mode") {
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --number-mode needs a value (i32 or f64)")
        return 2
      }
      const mode = process.argv[arg]
      if (mode !== "i32" && mode !== "f64") {
        // stage0 refuses an unknown mode rather than falling back to i32
        // (stage0's `src/index.ts`), and a silent fallback is the worst of the three
        // outcomes: the program compiles, in the other arithmetic.
        console.error(`compile: --number-mode must be i32 or f64, not \`${mode}\``)
        return 2
      }
      opts.numberMode = mode === "f64" ? NUMBER_MODE_F64 : NUMBER_MODE_I32
      opts.numberModeFlag = true
    } else if (value === "-o" || value === "--output") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: -o needs a file or a directory")
        return 2
      }
      output = process.argv[arg]
    } else if (value === "--link") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --link needs an output name")
        return 2
      }
      link = process.argv[arg]
    } else if (value === "--lib") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --lib needs `static` or `shared`")
        return 2
      }
      opts.lib = process.argv[arg]
      if (opts.lib !== "static" && opts.lib !== "shared") {
        console.error(`compile: unknown library kind \`${opts.lib}\` (static or shared)`)
        return 2
      }
    } else if (value === "--profile") {
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error(`compile: --profile needs one of ${PROFILE_NAMES}`)
        return 2
      }
      profile = process.argv[arg]
      if (!isProfile(profile)) {
        // Refused before anything is compiled, as stage0 refuses it: the
        // recipe is not known and the compile would be spent for nothing.
        console.error(`compile: unknown profile \`${profile}\` (${PROFILE_NAMES})`)
        return 2
      }
    } else if (value === "--cpu") {
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error(`compile: --cpu needs a level; the ones accepted are ${CPU_LEVELS}`)
        return 2
      }
      cpu = process.argv[arg]
      if (cpu === "native") {
        console.error(
          `compile: --cpu native is refused: ${NATIVE_REFUSED}; the ones accepted are ${CPU_LEVELS}`
        )
        return 2
      }
      if (cpu !== CPU_LEVEL && cpu !== CPU_SIMD128) {
        console.error(`compile: unknown cpu level \`${cpu}\`; the ones accepted are ${CPU_LEVELS}`)
        return 2
      }
    } else if (value === "--pgo-generate") {
      notForRun = notForRun.length === 0 ? value : notForRun
      pgoGenerate = true
    } else if (value === "--pgo-use") {
      notForRun = notForRun.length === 0 ? value : notForRun
      arg = arg + 1
      // An empty value, an unset `$VAR`, is refused here: every later check
      // keys on a non-empty `pgoUse`, so it would be a plain link.
      if (arg >= process.argv.length || process.argv[arg].length === 0) {
        console.error(
          "compile: --pgo-use needs a profile, the .profdata `llvm-profdata merge` writes from the runs of a --pgo-generate binary"
        )
        return 2
      }
      pgoUse = process.argv[arg]
    } else if (value === "--target") {
      notForRun = notForRun.length === 0 ? value : notForRun
      irFlag = irFlag.length === 0 ? value : irFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --target needs a triple")
        return 2
      }
      const spec = process.argv[arg]
      const resolved = resolveTarget(spec)
      if (resolved === null) {
        console.error(
          `compile: unsupported target \`${spec}\`; supported: host, ${supportedTargets().join(", ")}`
        )
        return 2
      }
      // The canonical triple, not the spelling that was typed: `host` and the
      // aliases are resolved once here, as stage0 resolves them once in its
      // own flag loop, so the emitter never asks the machine anything.
      opts.target = resolved.triple
    } else if (value === "--emit-header") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --emit-header needs a file")
        return 2
      }
      opts.emitHeader = process.argv[arg]
    } else if (value === "--emit-hpp") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --emit-hpp needs a file")
        return 2
      }
      opts.emitHpp = process.argv[arg]
    } else if (value === "--emit-rust") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length || process.argv[arg].length === 0) {
        console.error("compile: --emit-rust needs a file")
        return 2
      }
      opts.emitRust = process.argv[arg]
    } else if (value === "--emit-cargo") {
      notForRun = notForRun.length === 0 ? value : notForRun
      arg = arg + 1
      if (arg >= process.argv.length || process.argv[arg].length === 0) {
        console.error("compile: --emit-cargo needs a file")
        return 2
      }
      emitCargo = process.argv[arg]
    } else if (value === "--emit-dts") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --emit-dts needs a file")
        return 2
      }
      opts.emitDts = process.argv[arg]
    } else if (value === "--emit-link") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length || process.argv[arg].length === 0) {
        console.error("compile: --emit-link needs a file")
        return 2
      }
      opts.emitLink = process.argv[arg]
    } else if (value === "--host") {
      arg = arg + 1
      if (arg >= process.argv.length || process.argv[arg].length === 0) {
        console.error("compile: --host needs a file")
        return 2
      }
      opts.hosts.push(process.argv[arg])
    } else if (value === "--emit-ts") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      // An empty value would read as the flag left off, so it is refused
      // rather than compiling natively in its place.
      if (arg >= process.argv.length || process.argv[arg].length === 0) {
        console.error("compile: --emit-ts needs a directory")
        return 2
      }
      opts.emitTs = process.argv[arg]
    } else if (value === "--emit-napi") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --emit-napi needs a file")
        return 2
      }
      opts.emitNapi = process.argv[arg]
    } else if (value === "--emit-napi-async") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --emit-napi-async needs a file")
        return 2
      }
      opts.emitNapiAsync = process.argv[arg]
    } else if (value === "--emit-panics") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --emit-panics needs a file")
        return 2
      }
      opts.emitPanics = process.argv[arg]
    } else if (value === "--emit-fault-evals") {
      // A test seam, not on `--help`: each answer the compile-time run of a
      // fault guard gives is appended to the file (`src/contracts/fault-eval.ts`).
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --emit-fault-evals needs a file")
        return 2
      }
      if (!makeDirectoryFor(process.argv[arg])) {
        return 2
      }
      if (!emitFaultEvals(process.argv[arg])) {
        console.error("compile: --emit-fault-evals needs a file name of at most 4096 characters")
        return 2
      }
      writeTextFile(process.argv[arg], "")
    } else if (value === "--deny-panics") {
      // The default spelled out, kept for the scripts that pass it.
      opts.denyPanics = true
      opts.denyPanicsFlag = true
    } else if (value === ALLOW_PANICS_FLAG) {
      // The opposite of `--deny-panics`, and the last of the two wins: neither
      // moves a byte of the IR, so either reading builds the same binary,
      // unlike two `--sandbox` modes. A `noPanic` list still holds under it.
      // Nothing else relaxes the default: `nish run`, `--emit-ts` and
      // `--compat` refuse what a plain compile refuses, since each is a way
      // to run the same program.
      opts.denyPanics = false
      opts.denyPanicsFlag = false
    } else if (value === DENY_MISUSE_FLAG) {
      // Refuses a `misuse` site the scope otherwise allows; it widens no
      // scope, so under `--allow-panics` it holds only the `noPanic` list.
      opts.denyMisuse = true
    } else if (value === "--deny-retention") {
      opts.denyRetention = true
    } else if (value === "--explain-memory") {
      opts.explainMemory = true
    } else if (value === "--explain-layout") {
      opts.explainLayout = true
    } else if (value === "--compact") {
      arg = arg + 1
      const mode = arg < process.argv.length ? process.argv[arg] : ""
      if (mode !== "on" && mode !== "off") {
        console.error("compile: --compact needs on or off")
        return 2
      }
      opts.compact = mode === "on"
    } else if (value === "--emit-arena") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --emit-arena needs a file")
        return 2
      }
      opts.emitArena = process.argv[arg]
    } else if (value === "--emit-capabilities") {
      productFlag = productFlag.length === 0 ? value : productFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error("compile: --emit-capabilities needs a file")
        return 2
      }
      capabilitiesFile = process.argv[arg]
    } else if (value === "--capabilities") {
      capabilitiesLine = true
    } else if (value === "--allow" || value === "--deny") {
      policyFlag = policyFlag.length === 0 ? value : policyFlag
      arg = arg + 1
      if (arg >= process.argv.length) {
        console.error(`compile: ${value} needs a list of capabilities, such as fs.read,exit`)
        return 2
      }
      const mask = capabilityListMask(value, process.argv[arg], scopes)
      if (mask < 0) {
        return 2
      }
      if (value === "--allow") {
        allowed = allowed | mask
        opts.allowCapabilities = allowed
      } else {
        opts.denyCapabilities = opts.denyCapabilities | mask
      }
    } else if (value === "--update-capability-lock") {
      // Judged on the analysed program, as a policy is, so `--fix` and
      // `--emit-ast` refuse it with the policy flags.
      policyFlag = policyFlag.length === 0 ? value : policyFlag
      opts.updateCapabilityLock = true
    } else if (value === "--fix") {
      notForRun = notForRun.length === 0 ? value : notForRun
      fix = true
    } else if (value === "--plain") {
      irFlag = irFlag.length === 0 ? value : irFlag
      opts.optimizeAttributes = false
    } else if (value === "--deterministic") {
      opts.deterministic = true
    } else if (value === "--embed-tzdata") {
      opts.embedTzdata = 1
    } else if (value === "--embed-tzdata=named") {
      opts.embedTzdata = 2
    } else if (value === "--compat") {
      opts.compat = true
      opts.compatFlag = true
      opts.compatFeatures = compatFeatureNames()
    } else if (value.startsWith("--compat=")) {
      // Exactly the features named. A name this compiler has not built is
      // refused rather than dropped: the build would otherwise succeed in a
      // narrower dialect than the one that was asked for.
      const asked = splitByte(value.substring("--compat=".length, value.length), COMMA)
      for (const name of asked) {
        if (!compatHasFeature(name)) {
          console.error(
            `compile: \`${value}\` names \`${name}\`, which is no feature of the compatibility dialect: ${compatKnownText()}, and a bare \`--compat\` allows every one`
          )
          return 2
        }
      }
      opts.compat = true
      opts.compatFlag = true
      opts.compatFeatures = asked
    } else if (value === "--strict-exports") {
      opts.strictExports = true
    } else if (value === "--no-strict-exports") {
      opts.strictExports = false
    } else if (value === "--unchecked-indexing") {
      // Removed with the rest of the whole-program unsafety switches: the
      // opt-out of one check is written at the access, through `nish:unsafe`,
      // and the refusal names it rather than letting an old build script mean
      // something it no longer can.
      console.error(
        `compile: \`--unchecked-indexing\` is gone: every index is checked; write an access meant to skip its check as \`uncheckedGet\` or \`uncheckedSet\` from \`nish:unsafe\`; ${helpHint()}`
      )
      return 2
    } else if (value === "--nsw" || value === "--wrapping") {
      // Signed overflow used to be `nsw`, undefined behaviour the optimiser
      // could assume away, and `--wrapping` made it a defined wrap for a whole
      // program. It is a checked panic now, and no flag changes that: the
      // opt-in to a wrap is written at the operation, and the refusal says so.
      console.error(
        `compile: \`${value}\` is gone: signed overflow is checked and panics; write an operation meant to wrap as \`wrappingAdd\`, \`wrappingSub\` or \`wrappingMul\` from \`nish:unsafe\`; ${helpHint()}`
      )
      return 2
    } else if (value === "--no-stack-alloc") {
      opts.stackAlloc = false
    } else if (value === "--debug-arena") {
      debugArena = true
    } else if (value === "--threads") {
      irFlag = irFlag.length === 0 ? value : irFlag
      opts.threads = true
    } else if (value === "--memories") {
      // WP59 S3: the wasm memories a page module links with, NISH_WASM_MEMORIES
      // as a flag; scripts/build.sh takes the same --memories, and refuses IR
      // marked `; nish.memories 2` linked with one.
      arg = arg + 1
      const count: string = arg < process.argv.length ? process.argv[arg] : ""
      if (count !== "1" && count !== "2") {
        console.error("compile: --memories takes 1 (one memory, the Safari fallback) or 2")
        return 2
      }
      opts.memories = count === "2" ? 2 : 1
    } else if (value === "--no-warn-performance") {
      warnPerformance = false
    } else if (value === "--warn-portability") {
      opts.warnPortability = true
    } else if (value === "--runtime-decls") {
      irFlag = irFlag.length === 0 ? value : irFlag
      opts.runtimeDecls = true
    } else if (value === "--range-reference") {
      // Not in the usage: the test hook `Options.rangeReference` describes.
      opts.rangeReference = true
    } else if (value === "--no-elision") {
      // Not in the usage: the test hook `Options.noElision` describes, which
      // takes the attributes and the stack allocations with it.
      irFlag = irFlag.length === 0 ? value : irFlag
      opts.noElision = true
      opts.optimizeAttributes = false
      opts.stackAlloc = false
    } else if (value === "-g") {
      irFlag = irFlag.length === 0 ? value : irFlag
      opts.debugInfo = true
    } else if (value === "--json") {
      json = true
      opts.json = true
    } else if (value === "--emit-checked") {
      productFlag = productFlag.length === 0 ? value : productFlag
      emitChecked = true
    } else if (value === "--emit-ast") {
      productFlag = productFlag.length === 0 ? value : productFlag
      emitAst = true
    } else if (value === "-h" || value === "--help") {
      // A request that succeeded, not a refusal: stdout and exit 0, so a
      // script can ask for the help without reading the run as a failure. A
      // bare `nish` and a command line with no input print the usage on
      // stderr and return 2; an unknown flag returns 2 with one line.
      console.log(usageText(1))
      return 0
    } else if (value === "-v" || value === "--version") {
      // The line stage0 prints. stage1 cannot read `package.json`, so the
      // version is a constant in `src/driver/branding.ts` and a check in
      // `tests/run.js` fails if the two ever disagree.
      console.log(`${CLI} ${VERSION}`)
      return 0
    } else if (value === "--sandbox" || value.startsWith("--sandbox=")) {
      // WP37 §2: a mode the note does not name is refused rather than read
      // as strict, so a misspelt `best-effort` never builds the wrong binary.
      let mode = 0
      if (value === "--sandbox") {
        mode = 1
      } else if (value === "--sandbox=best-effort") {
        mode = 2
      } else {
        console.error(
          `compile: unknown sandbox mode \`${value.slice(10)}\`; write \`--sandbox\` or \`--sandbox=best-effort\``
        )
        return 2
      }
      // Two modes on one line are refused rather than the last winning, since
      // either reading builds a binary the other did not ask for.
      if (opts.sandbox !== 0 && opts.sandbox !== mode) {
        console.error("compile: `--sandbox` and `--sandbox=best-effort` cannot both be given; write one")
        return 2
      }
      opts.sandbox = mode
      irFlag = irFlag.length === 0 ? value : irFlag
    } else if (value === "--watch") {
      if (!runMode) {
        console.error(
          `compile: --watch is a flag of \`${CLI} run\`, which rebuilds and restarts the program when a source changes; ${helpHint()}`
        )
        return 2
      }
      watch = true
    } else if (runMode && value.startsWith("--watch-build=")) {
      // Not for people: the rebuild a watch starts, which builds what this
      // line names into the run cache and writes `watchState` to the file.
      watchStateFile = value.substring("--watch-build=".length)
    } else if (value.startsWith("-")) {
      console.error(`compile: unknown flag \`${value}\`; ${helpHint()}`)
      return 2
    } else {
      // Every positional is a root, as it is for stage0: a program whose
      // modules do not all reach the entry by `import` is named by listing
      // them. The first one is the entry.
      roots.push(value)
      if (runMode) {
        // `run` takes one file, and what follows it is the program's argv,
        // flags included: `nish run tool.ts --help` asks the tool.
        runArgsFrom = arg + 1
        break
      }
    }
    arg = arg + 1
  }
  if (roots.length === 0) {
    console.error(usageText(2))
    return 2
  }
  // WP99 S16. Everything the build script will name itself is refused, and then
  // stood in for, so the checks below and the program are read as its build
  // reads them. Nothing is written under a name set here.
  if (emitCargo.length > 0 && !runMode) {
    let refused = ""
    if (productFlag.length > 0) {
      refused = productFlag
    } else if (opts.target.length > 0) {
      refused = "--target"
    } else if (json) {
      refused = "--json"
    } else if (fix) {
      refused = "--fix"
    } else if (capabilitiesLine) {
      refused = "--capabilities"
    } else if (opts.updateCapabilityLock) {
      refused = "--update-capability-lock"
    }
    if (refused.length > 0) {
      console.error(
        `compile: \`${refused}\` cannot be used with --emit-cargo, whose module builds the library itself: cargo gives it the target and the directory, and it names the files`
      )
      return 2
    }
    opts.lib = "static"
    opts.emitHeader = "library.h"
    opts.emitRust = "library.rs"
    link = "library.a"
  }
  // The debug arena is a runtime, so it needs a link; it maps pages and
  // catches SIGSEGV, which wasm has neither of.
  if (debugArena) {
    if (!runMode && link.length === 0) {
      console.error(
        `compile: --debug-arena changes the runtime a binary links, so it needs --link or \`${CLI} run\``
      )
      return 2
    }
    if (profile === "wasi") {
      console.error(
        "compile: --debug-arena maps pages and catches SIGSEGV, so it cannot be used with --profile wasi"
      )
      return 2
    }
  }
  // After the loop, because `--profile` and `--target` may follow `--cpu`.
  // Each level is one machine's, so a build for another is refused rather than
  // handed to a clang that would fail on it.
  if (cpu === CPU_SIMD128) {
    // A named target decides before the profile does: `--profile wasi` beside a
    // native one writes native IR, which has no such feature.
    if (opts.target.length > 0 && !opts.target.startsWith("wasm")) {
      console.error(`compile: --cpu ${cpu} is a wasm32 level, and the target is ${opts.target}`)
      return 2
    }
    if (opts.target.length === 0 && profile !== "wasi") {
      console.error(
        `compile: --cpu ${cpu} is a wasm32 level, so it needs --target wasm32, --target wasm32-wasi or --profile wasi`
      )
      return 2
    }
    // Without `--profile wasi`, `--link` makes a native executable whatever
    // the target, and a page's module is linked by scripts/build.sh.
    if (link.length > 0 && profile !== "wasi") {
      console.error(`compile: --cpu ${cpu} cannot be used with --link unless --profile wasi is given`)
      return 2
    }
    opts.simd128 = true
  } else if (cpu.length > 0) {
    if (profile === "wasi") {
      console.error(`compile: --cpu ${cpu} is an x86-64 level, so it cannot be used with --profile wasi`)
      return 2
    }
    let triple = opts.target
    if (triple.length === 0) {
      const host = resolveTarget("host")
      triple = host === null ? "" : host.triple
    }
    if (!triple.startsWith("x86_64-")) {
      const what = triple.length === 0 ? "this host has no triple" : `the target is ${triple}`
      console.error(`compile: --cpu ${cpu} is an x86-64 level, and ${what}`)
      return 2
    }
  }
  // `--emit-ts` answers in place of `emit`, so a product only `emit` or the
  // dumps write would be dropped without a word; it is refused instead. `-o`
  // is refused later, once the program is known to be writable: a refusal
  // (NL4010, NL4011) is a finding about the program, and the corpus harnesses
  // that provoke it pass `-o` to every compile. The portability pass is what
  // tells a reader where the TypeScript will not behave as the native build
  // does (wp33 §5.2), so it is turned on.
  if (opts.emitTs.length > 0) {
    let clash = ""
    if (link.length > 0) {
      clash = "--link"
    } else if (emitAst) {
      clash = "--emit-ast"
    } else if (emitChecked) {
      clash = "--emit-checked"
    } else if (opts.emitHeader.length > 0) {
      clash = "--emit-header"
    } else if (opts.emitHpp.length > 0) {
      clash = "--emit-hpp"
    } else if (opts.emitRust.length > 0) {
      clash = "--emit-rust"
    } else if (opts.emitDts.length > 0) {
      clash = "--emit-dts"
    } else if (opts.emitLink.length > 0) {
      clash = "--emit-link"
    } else if (opts.emitNapi.length > 0) {
      clash = "--emit-napi"
    } else if (opts.emitNapiAsync.length > 0) {
      clash = "--emit-napi-async"
    }
    if (clash.length > 0) {
      console.error(
        `compile: \`${clash}\` cannot be used with --emit-ts, which writes the program as TypeScript and emits no IR`
      )
      return 2
    }
    opts.warnPortability = true
  }
  // The file is what a page's build links, and `--link` and `--profile wasi`
  // read the entries themselves. A dump stops before there is anything to
  // link, so its file would never be written.
  if (opts.emitLink.length > 0 && !runMode) {
    let problem = ""
    if (emitAst || emitChecked) {
      problem = `cannot be used with ${emitAst ? "--emit-ast" : "--emit-checked"}, which emits no IR to link`
    } else if (link.length > 0) {
      problem = "cannot be used with --link, which links what `nish.link` names itself"
    } else if (profile === "wasi" || !buildsPageModule(opts)) {
      problem = "is for a page's module, so it needs --target wasm32 or --emit-dts"
    }
    if (problem.length > 0) {
      console.error(`compile: \`--emit-link\` ${problem}`)
      return 2
    }
  }
  if (runMode) {
    if (notForRun.length > 0 || productFlag.length > 0) {
      const refused = productFlag.length > 0 ? productFlag : notForRun
      console.error(
        `run: \`${refused}\` cannot be used with \`${CLI} run\`, which builds the program into its cache and runs it; compile with \`${CLI} <file.ts>\` to write it`
      )
      return 2
    }
    if (profile === "wasi") {
      console.error(`run: \`${CLI} run\` builds a native binary, so it cannot use --profile wasi`)
      return 2
    }
    // Advice about the IR is for the compile a reader asked for; a script
    // prints it on every run, into the stream the script's own errors use.
    // `--warn-portability` is left alone: it is off unless the line asks.
    warnPerformance = false
  }
  // After the `run` refusals, which cover both flags under `run` through
  // `notForRun`, and after the loop, so flag order does not matter. build.sh
  // lets the last `--pgo-*` win and drops them under debug and wasi; a flag
  // that does nothing is refused here instead.
  const pgoFlag = pgoUse.length > 0 ? "--pgo-use" : "--pgo-generate"
  const pgoReal: string | null = pgoUse.length > 0 ? realPath(pgoUse) : null
  if (pgoGenerate || pgoUse.length > 0) {
    const problem = pgoProblem(pgoFlag, pgoGenerate, pgoUse, pgoReal, link, profile, opts.target)
    if (problem.length > 0) {
      console.error(`compile: ${problem}`)
      return 2
    }
  }
  const pgoFlags: string[] = []
  if (pgoGenerate) {
    pgoFlags.push("--pgo-generate")
  } else if (pgoReal !== null) {
    pgoUse = pgoReal
    pgoFlags.push("--pgo-use")
    pgoFlags.push(pgoUse)
  }
  // After the `run` refusals, which already cover `--fix` under `run`, so
  // that this one is only ever about a compile.
  if (fix && (productFlag.length > 0 || irFlag.length > 0 || opts.explainMemory || opts.explainLayout)) {
    let refused = productFlag.length > 0 ? productFlag : irFlag
    if (refused.length === 0) {
      refused = opts.explainMemory ? "--explain-memory" : "--explain-layout"
    }
    console.error(
      `compile: \`${refused}\` cannot be used with --fix, which rewrites the sources and writes no IR; fix first, then compile`
    )
    return 2
  }
  // WP99 S14. After the `run` and `--fix` refusals, which cover `--lib` too.
  if (opts.lib.length > 0) {
    const problem = libraryProblem(link, profile, opts, pgoFlags.length > 0)
    if (problem.length > 0) {
      console.error(`compile: ${problem}`)
      return 2
    }
  }
  // WP99 S18. After `--emit-ts`, whose refusal says more about the line.
  if (opts.emitHpp.length > 0) {
    let problem = ""
    if (opts.emitHeader.length === 0) {
      problem = "--emit-hpp needs --emit-header <file.h>, the C header it includes"
    } else if (outputPlace(opts.emitHpp) === outputPlace(opts.emitHeader)) {
      problem = "--emit-hpp and --emit-header name one file; give the C++ header its own"
    }
    if (problem.length > 0) {
      console.error(`compile: ${problem}`)
      return 2
    }
  }
  // WP99 S16. The header is asked for because it alone says what `ffi` holds in C.
  if (opts.emitRust.length > 0) {
    if (opts.emitHeader.length === 0) {
      console.error("compile: --emit-rust needs --emit-header <file.h>, the C header it declares in Rust")
      return 2
    }
    const flags: string[] = [
      "--emit-header",
      "--emit-hpp",
      "--emit-dts",
      "--emit-napi",
      "--emit-napi-async",
      "--emit-panics",
      "--emit-arena",
      "--emit-capabilities",
      "--emit-link",
      "--link",
    ]
    const files: string[] = [
      opts.emitHeader,
      opts.emitHpp,
      opts.emitDts,
      opts.emitNapi,
      opts.emitNapiAsync,
      opts.emitPanics,
      opts.emitArena,
      capabilitiesFile,
      opts.emitLink,
      link,
    ]
    const place = outputPlace(opts.emitRust)
    let at = 0
    while (at < flags.length && at < files.length) {
      const flag = flags[at]
      const file = files[at]
      if (file.length > 0 && outputPlace(file) === place) {
        console.error(`compile: --emit-rust and ${flag} name one file; give the Rust file its own`)
        return 2
      }
      at = at + 1
    }
    const unnamed: string[] = []
    if (opts.emitDts.length > 0) {
      unnamed.push(wasmLoaderPath(opts.emitDts))
    }
    if (opts.lib.length > 0 && link.length > 0) {
      unnamed.push(libExportsPath(link))
    }
    if (rustOverOutput(opts.emitRust, unnamed)) {
      return 2
    }
  }
  // WP37 §2: the sandbox is installed by the entry wrapper, so a line that
  // writes no wrapper, or a module whose `main` is not the one that runs,
  // would drop it without a word.
  if (opts.sandbox !== 0) {
    let refused = ""
    if (emitAst) {
      refused = "--emit-ast"
    } else if (emitChecked) {
      refused = "--emit-checked"
    } else if (opts.emitTs.length > 0) {
      refused = "--emit-ts"
    }
    if (refused.length > 0) {
      console.error(
        `compile: \`--sandbox\` cannot be used with ${refused}, which writes no program to confine`
      )
      return 2
    }
    if (opts.emitNapi.length > 0 || opts.emitNapiAsync.length > 0) {
      const napi = opts.emitNapi.length > 0 ? "--emit-napi" : "--emit-napi-async"
      console.error(
        `compile: \`--sandbox\` cannot be used with ${napi}: an addon has no \`main\`, and the process that loads it is not the compiler's to confine`
      )
      return 2
    }
    // A wasm module is confined by its host, so a wasm build takes the flag
    // and emits no call. A darwin build has no Landlock and no seccomp to
    // install, and a binary that claims a sandbox it lacks is worse than a
    // refusal; the host counts when no `--target` names another machine.
    if (profile !== "wasi" && !opts.target.startsWith("wasm")) {
      let triple = opts.target
      if (triple.length === 0) {
        const host = resolveTarget("host")
        triple = host === null ? "" : host.triple
      }
      if (triple.indexOf("-apple-darwin") >= 0 || triple === WINDOWS_TRIPLE) {
        reportRootFailure(
          `--sandbox confines a Linux process; ${triple} has no Landlock and no seccomp, so build without --sandbox`,
          json
        )
        return 2
      }
      // Android's kernel is Linux, but its own rules already confine an app
      // and decide which of these calls it may make, so nothing here says the
      // sandbox would hold.
      if (isAndroidTriple(triple)) {
        reportRootFailure(
          `--sandbox confines a Linux process and is not supported on ${triple}, where Android confines each app itself, so build without --sandbox`,
          json
        )
        return 2
      }
    }
  }
  // `--capabilities` is no product, so `run` takes it, but `--fix` answers
  // before the checker the line is read from: refused rather than dropped.
  if (fix && capabilitiesLine) {
    console.error(
      "compile: `--capabilities` cannot be used with --fix, which answers before the program is analysed; fix first, then ask"
    )
    return 2
  }
  // A policy is judged on the analysed program, which `--fix` never reaches.
  if (fix && policyFlag.length > 0) {
    console.error(
      `compile: \`${policyFlag}\` cannot be used with --fix, which answers before the program is analysed; fix first, then compile`
    )
    return 2
  }
  if (scopes.length > 0) {
    const scoped = capabilityScopes(scopes, allowed, opts)
    if (scoped < 0) {
      return 2
    }
    allowed = allowed | scoped
    opts.allowCapabilities = allowed
  }
  // A capability both granted and refused is a line that contradicts itself,
  // and either reading of it would be a guess.
  const both = opts.denyCapabilities & allowed
  if (both !== 0) {
    console.error(
      `compile: \`${capabilityNames(both)[0]}\` is both allowed and denied on the command line; a policy says one or the other`
    )
    return 2
  }
  // `--emit-ast` answers before the checker runs, and a capability is a fact
  // about a checked program, so the two would otherwise meet in silence.
  // After `run`'s own refusals, which name the flag `run` cannot take.
  if (emitAst && (capabilitiesFile.length > 0 || capabilitiesLine || policyFlag.length > 0)) {
    let refused = capabilitiesLine ? "--capabilities" : "--emit-capabilities"
    if (policyFlag.length > 0) {
      refused = policyFlag
    }
    console.error(
      `compile: \`${refused}\` reports on a checked program, and --emit-ast stops before the check`
    )
    return 2
  }
  // The panic sites are settled after the whole-program proofs, so they are a
  // fact about a checked program too, and the file would never be written,
  // nor a site refused. Only a scope the line asked for is refused: the
  // default one is skipped without a word, as every other check is.
  if (emitAst && (opts.emitPanics.length > 0 || opts.denyPanicsFlag || opts.denyMisuse)) {
    let flag = opts.denyMisuse ? "--deny-misuse" : "--emit-panics"
    if (opts.denyPanicsFlag) {
      flag = "--deny-panics"
    }
    console.error(`compile: \`${flag}\` reports on a checked program, and --emit-ast stops before the check`)
    return 2
  }
  if (emitAst) {
    opts.denyPanics = false
  }
  // The retention warnings and the arena placements come from the body checks
  // and the whole-program facts, which `--emit-ast` never reaches, so there
  // would be nothing to deny or to write.
  if (
    emitAst &&
    (opts.denyRetention || opts.emitArena.length > 0 || opts.explainMemory || opts.explainLayout)
  ) {
    let flag = opts.explainMemory ? "--explain-memory" : "--emit-arena"
    if (opts.explainLayout && !opts.explainMemory) {
      flag = "--explain-layout"
    }
    if (opts.denyRetention) {
      flag = "--deny-retention"
    }
    console.error(`compile: \`${flag}\` reports on a checked program, and --emit-ast stops before the check`)
    return 2
  }
  // `--json` promises a stderr of diagnostic objects, one per line, and the
  // memory and layout reports are prose.
  if (json && (opts.explainMemory || opts.explainLayout)) {
    const flag = opts.explainMemory ? "--explain-memory" : "--explain-layout"
    console.error(`compile: \`${flag}\` prints a report for people, and --json keeps stderr to diagnostics`)
    return 2
  }
  opts.capabilityReport = capabilitiesFile.length > 0
  // What the build hands on decides who else may call the program's exports
  // (`hostVisible` in `src/checker/visibility.ts`), so the checker is told.
  //
  // `run` links the program itself as surely as `--link` does, and the binary
  // is only ever started by the run, so it is a closed build too. The path is
  // not known until the IR is, because the IR is what names the cache entry,
  // and the checker only asks whether there is one.
  // A library is linked here and called from a host this build never sees, so
  // it is an open build (WP99 S14).
  const linkText = runMode ? `${CLI} run` : link
  opts.link = opts.lib.length > 0 ? "" : linkText
  opts.profile = profile
  // WP24 A1: an asynchronous export allocates on a libuv worker while the JS
  // thread keeps going, so the arena has to be thread-local on both sides --
  // and its storage class is decided per module, not only in the runtime. A
  // module compiled without `--threads` reads `@nish_arena` as a plain global
  // when it allocates inline, which neither the shim's own `#error` nor the
  // link can see: a non-TLS reference against the runtime's `_Thread_local`
  // definition links without complaint in the `-shared -fPIC` napi build. So
  // it is refused where both facts are known, rather than turned on silently.
  if (opts.emitNapiAsync.length > 0 && !opts.threads) {
    console.error("compile: --emit-napi-async requires --threads (its exports allocate on a worker thread)")
    return 2
  }

  // WP78: a `--link` for another machine is a cross link: Linux to the other
  // Linux architecture or to Windows, with lld and a sysroot, or to Android,
  // with its NDK (WP120 S1), and macOS to the other macOS architecture, against
  // the SDK (docs/guide/using-nish/cross-compiling.md). The rest are refused
  // here, before anything compiles, naming what is missing; `--target` alone
  // still writes the IR for any triple.
  const cross = crossLinkFor(link, profile, opts.target)
  if (cross.problem.length > 0) {
    reportRootFailure(cross.problem, json)
    return 2
  }
  // WP79 S2: the Windows runtime has the one arena, so the debug arena is
  // refused before anything compiles. The thread-local arenas came with S3b.
  if (cross.triple === WINDOWS_TRIPLE && debugArena) {
    reportRootFailure(
      `--link --target ${WINDOWS_TRIPLE}: --debug-arena is not yet ported to Windows; build without it, or drop --link to write only the IR`,
      json
    )
    return 2
  }
  // `--link` needs a C compiler, and a missing one is a problem with the run
  // rather than with the program, so it is found out before anything is
  // compiled or written: one clear sentence with the install line for this
  // platform, instead of `scripts/build.sh` failing after the IR is on disk.
  // `run` asks the same question only when it has a link to do
  // (`buildIntoCache`): a cached binary needs no C compiler, and the probe is
  // most of what a run that finds one costs.
  // An Android link runs the NDK's own compiler, which `crossLinkFor` found.
  if (link.length > 0 && !isAndroidTriple(cross.triple)) {
    const problem = missingToolchain("--link")
    if (problem.length > 0) {
      reportToolchainFailure(problem, json)
      return 3
    }
  }
  // The `.profraw` files an instrumented binary writes are of no use without
  // `llvm-profdata merge`, and a profile is read by the LLVM that wrote it, so
  // the tool is asked for before anything compiles (docs/security/cli.md,
  // CLI-13). `show` reads the whole profile and refuses one another LLVM
  // wrote, with the tool's own reason on stderr.
  if (pgoGenerate || pgoUse.length > 0) {
    if (programOnPath("llvm-profdata").length === 0) {
      reportToolchainFailure(
        `${pgoFlag}: llvm-profdata is not on PATH; a profile-guided build needs it to merge and read profiles. Ubuntu's llvm-18 package installs it as llvm-profdata-18: link that onto PATH as llvm-profdata.`,
        json
      )
      return 3
    }
    if (pgoUse.length > 0 && spawnSyncTo(["llvm-profdata", "show", pgoUse], "/dev/null", "") !== 0) {
      console.error(
        `compile: --pgo-use: llvm-profdata cannot read \`${pgoUse}\` (above); merge it again with this LLVM`
      )
      return 2
    }
  }

  // Where `nish/<module>` is resolved from and `scripts/build.sh` is run
  // from, worked out once here because this is the only place `process.argv`
  // is legal, and only now that the command line is known to compile
  // something, because the owner checks are processes (`findPackage`; an
  // agent's help is the one other caller, in `usageText`). A
  // compiler with no package beside it is still handed a root, the one it
  // would have had, so that `Compilation` does not fall back to the working
  // directory and compile a `std/` the checkout it was run in supplied
  // (docs/security/cli.md, CLI-2). The import then fails naming where the
  // library should have been. A package this user may not trust is refused
  // before anything is compiled, since `nish/<module>` would otherwise be read
  // from it or, with it refused, from nowhere without a word.
  const pkg = findPackage()
  if (pkg.wasRefused()) {
    reportToolchainFailure(
      `${runMode ? "run" : "compile"}: no package root this user may trust (${pkg.where()}); install the compiler where only you or root can write its package`,
      json
    )
    return 3
  }
  opts.packageRoot = pkg.library
  // `nish run nish/<module>` runs a program of the standard library. A path
  // that is there is still a path, so no program that ran before is hidden.
  let stdProgram = ""
  if (
    runMode &&
    roots[0].startsWith(STD_PREFIX) &&
    !roots[0].endsWith(".ts") &&
    realPath(roots[0]) === null
  ) {
    stdProgram = roots[0]
    const program = stdModulePath(pkg.library, stdProgram)
    if (!isStdModuleName(stdProgram.substring(STD_PREFIX.length)) || realPath(program) === null) {
      console.error(
        `run: \`${stdProgram}\` is not a file here or a module of the standard library (it has: ${stdModuleNames()})`
      )
      return 2
    }
    roots[0] = program
  }
  if (watch) {
    return runWatch(pkg, roots[0], runArgsFrom, json)
  }

  // The exit-70 path on demand (`src/ice.ts`), at the point stage0 raised
  // its own: the command line is valid and nothing is compiled yet. It is the
  // real report, `--json` object included, so what the hook shows is what a
  // broken invariant would.
  if (simulatedInternalError()) {
    return internalErrorFor(`simulated internal compiler error while compiling ${roots[0]}`, json)
  }

  // `--fix` (`src/diagnostics/fix.ts`): rewrite the named files until no fix applies, then
  // answer what is left exactly as a run without the flag would — the same
  // report, the same warnings, the same exit code — less the IR.
  if (fix) {
    const outcome = fixProgram(opts, roots, warnPerformance)
    if (!outcome.loaded) {
      reportLoadFailure(outcome.compilation, json)
      return 1
    }
    if (!outcome.checked) {
      report(outcome.compilation, json)
      return 1
    }
    const warningStyle = new WarningStyle()
    reportDeprecations(outcome.compilation, json, warningStyle)
    reportPerformance(outcome.compilation, warnPerformance, json, warningStyle)
    reportPortability(outcome.compilation, json, warningStyle)
    return 0
  }

  const compilation = new Compilation(opts)
  // The tree is printed from what parsed and validated, so pass 1's refusals
  // do not stop the load — stage0 records them and reaches its dump first.
  compilation.dumpOnly = emitAst
  compilation.cRecordRoot = namesCImports(compilation, roots) ? privateCacheRoot() : ""
  const loaded = compilation.loadAll(roots, false)
  // A watch needs the modules even of a build that fails, so that fixing an
  // imported one rebuilds; the build that succeeds writes its binary over this.
  if (runMode && watchStateFile.length > 0) {
    writeTextFile(watchStateFile, watchState(compilation, "", isCheckout(pkg)))
  }
  if (!loaded) {
    reportLoadFailure(compilation, json)
    return 1
  }
  // `--emit-ast` needs only the parsed and Phase 0 validated modules, so it
  // answers before `check` and writes no IR — the same point in the pipeline
  // stage0 answers it from. The tree is this compiler's own, not a mirror of
  // stage0's (`ast-text.ts` says why), so the two goldens differ by design.
  //
  // *Validated*, though, is the half that used to be missing: loading reported
  // a Phase 0 refusal into the sink and answered true anyway, so a program
  // with `any` in it dumped a tree and exited 0 here while stage0 printed the
  // refusal, dumped nothing and exited 1. `loadAll` answers false for that now,
  // so the failure is reported above and this is only ever reached with a
  // validated program — a dump flag does not turn a refused program into a
  // compiling one (WP19 §A3, `tests/cases/dump_ast_reject`).
  if (emitAst) {
    for (const unit of compilation.modules) {
      write(astText(unit.file, unit.name))
    }
    return 0
  }
  if (!compilation.check()) {
    report(compilation, json)
    // A refusal after the facts are found, `--deny-retention`'s above all,
    // is when the report is wanted most: it says why each refused loop
    // keeps its memory.
    if (opts.explainMemory && compilation.factsSettled) {
      console.error(compilation.explainMemoryText())
    }
    return 1
  }
  const warningStyle = new WarningStyle()
  reportDeprecations(compilation, json, warningStyle)
  reportPerformance(compilation, warnPerformance, json, warningStyle)
  // `--emit-ts` writes its modules in memory here, ahead of the portability
  // report: a generic it writes as a throwing stub is one of those warnings.
  const ts = opts.emitTs.length > 0 ? emitTypeScript(compilation) : new EmittedProgram()
  reportPortability(compilation, json, warningStyle)
  // `--link` needs an entry point, and stage0 says so before it emits
  // anything rather than letting the linker answer `undefined reference to
  // main` two steps later. It is asked before the capability line too, so a
  // run that will not start prints the refusal alone (WP35): the line is
  // promised for a program about to run. The checked dump writes no binary
  // and needs no entry, as it never has.
  if (
    !emitChecked &&
    (opts.link.length > 0 || opts.emitTs.length > 0) &&
    compilation.entry().checker.program.entryMain === null
  ) {
    if (stdProgram.length > 0) {
      console.error(`run: \`${stdProgram}\` is a library module to import, not a program: it has no \`main\``)
      return 1
    }
    let asker = "--link"
    if (runMode) {
      asker = "run"
    } else if (opts.emitTs.length > 0) {
      asker = "--emit-ts"
    }
    console.error(
      `${asker}: the entry module ${compilation.entry().name} must declare \`export const main = (): i32 => ...\` (or \`(): void\`)`
    )
    return 1
  }
  // WP37 §2: IR alone is confined from its `main` too, and a module with none
  // would be written with no wrapper to install the sandbox. `--link` and
  // `run` were answered just above.
  if (opts.sandbox !== 0 && compilation.entry().checker.program.entryMain === null) {
    console.error(
      `compile: \`--sandbox\` confines a program from its \`main\`, and the entry module ${compilation.entry().name} declares none`
    )
    return 2
  }
  // WP40: computed by the check, which has passed every policy by here, so
  // a refused build writes no lockfile.
  if (opts.updateCapabilityLock && compilation.capabilityLockText.length > 0) {
    if (rustOverOutput(opts.emitRust, [compilation.capabilityLockPath])) {
      return 2
    }
    writeTextFile(compilation.capabilityLockPath, compilation.capabilityLockText)
    console.error(`wrote ${compilation.capabilityLockPath}`)
  }
  // The memory report goes to stderr with the warnings, read off the facts
  // the check settled, and ahead of the capability line, which stays the last
  // thing before the program's own output.
  if (opts.explainMemory) {
    console.error(compilation.explainMemoryText())
  }
  if (opts.explainLayout) {
    console.error(compilation.explainLayoutText())
  }
  // WP35: read off the checked program, so answered here, before the dump
  // returns and before `run` starts the program -- the line is the last
  // thing on stderr before the program's own output.
  if (capabilitiesLine) {
    console.error(capabilitySummary(compilation))
  }
  if (capabilitiesFile.length > 0) {
    if (!makeDirectoryFor(capabilitiesFile)) {
      return 1
    }
    writeCapabilityReport(compilation, capabilitiesFile, cpu)
    console.error(`wrote ${capabilitiesFile}`)
  }
  // The panic sites are read off the checked program, as the capabilities are,
  // so they are written here, before the dump returns: `--emit-checked` with
  // `--emit-panics` writes both. Not a WP8 sidecar: the file describes the
  // checks rather than the ABI, so it does not change the build the way they
  // do (`buildModeOf`), and it needs no external function list.
  if (opts.emitPanics.length > 0) {
    if (!makeDirectoryFor(opts.emitPanics)) {
      return 1
    }
    writeTextFile(opts.emitPanics, compilation.panicsText())
    console.error(`wrote ${opts.emitPanics}`)
  }
  // The arena placements are the whole-program facts read back, written here
  // for the reason the panic sites are.
  if (opts.emitArena.length > 0) {
    if (!makeDirectoryFor(opts.emitArena)) {
      return 1
    }
    writeTextFile(opts.emitArena, compilation.arenaText())
    console.error(`wrote ${opts.emitArena}`)
  }
  // The checked dump is what pass 2 leaves behind, so it is written here
  // rather than after `emit`: nothing about the IR changes it.
  if (emitChecked) {
    write(checkedText(compilation))
    return 0
  }
  // `--emit-ts` writes the checked program back out as TypeScript and never
  // emits IR. Every module is written in memory first, so a refusal in the
  // last one leaves no half-written directory behind; a write that fails
  // part-way does leave the files before it.
  if (opts.emitTs.length > 0) {
    if (ts.internal.length > 0) {
      return internalErrorFor(ts.internal, json)
    }
    if (ts.unwritable.length > 0) {
      console.error(`compile: ${ts.unwritable}`)
      return 2
    }
    if (ts.refused) {
      report(compilation, json)
      return 1
    }
    if (output.length > 0) {
      console.error(
        "compile: `-o` cannot be used with --emit-ts, which writes the program as TypeScript and emits no IR"
      )
      return 2
    }
    // A file that already exists is resolved through its links and compared
    // with every module the program read, so `--emit-ts .` beside the sources
    // is refused before anything is written rather than writing over them.
    // Paths are compared, not inodes, so a hard link to a source in the
    // output directory is not caught: nothing here reads a file's inode.
    for (const file of ts.files) {
      const target = realPath(joinPath([opts.emitTs, file.path]))
      if (target === null) {
        continue
      }
      for (const unit of compilation.modules) {
        const source = realPath(unit.path)
        if (source !== null && source === target) {
          console.error(
            `compile: --emit-ts would write over ${unit.path}, a module of the program; write it to another directory`
          )
          return 2
        }
      }
    }
    for (const file of ts.files) {
      const path = joinPath([opts.emitTs, file.path])
      if (!makeDirectoryFor(path)) {
        return 1
      }
      writeTextFile(path, file.text)
    }
    console.error(`wrote ${opts.emitTs}`)
    return 0
  }
  // A sidecar that cannot describe the program is refused before any IR is
  // emitted or written, so a failed compile leaves nothing behind that the
  // header was meant to go with. No sidecar flag, no question asked (WP18 G8).
  const anySidecar =
    opts.emitHeader.length > 0 ||
    opts.emitDts.length > 0 ||
    opts.emitNapi.length > 0 ||
    opts.emitNapiAsync.length > 0
  const fns: ExternalFunction[] = anySidecar ? externalFunctions(compilation) : []
  if (anySidecar && !acceptsSidecars(compilation, fns, cDeclared(compilation, fns))) {
    report(compilation, json)
    return 1
  }
  if (opts.emitHpp.length > 0 && !acceptsHpp(compilation, fns)) {
    report(compilation, json)
    return 1
  }
  // WP48: `--emit-dts` alone describes types to `tsc`, which never reads a link,
  // and `--emit-header` hands a C host compact classes as opaque handles. Only
  // an N-API addon is refused, also beside `--emit-header`: it runs in Node's
  // process, which Nish does not own.
  let hostFlag = ""
  if (opts.emitNapi.length > 0) {
    hostFlag = "--emit-napi"
  } else if (opts.emitNapiAsync.length > 0) {
    hostFlag = "--emit-napi-async"
  }
  if (hostFlag.length > 0 && !refuseCompactSidecars(compilation, fns, hostFlag)) {
    report(compilation, json)
    return 1
  }
  const emitted = compilation.emit()
  const arenaRange = hasCompactClass(compilation)
  const links = new LinkSet()
  links.sqlite = anyCallsSqlite(emitted)
  // Read on every compile, not only one that links: a link a package may not
  // have is refused by a compile to IR and by `--json` too, so a check that
  // never links still sees it.
  const linksHere = runMode || link.length > 0
  const page = !linksHere && linksPageModule(opts)
  if (!readLinkSet(compilation, linkPlace(opts.target, profile, linksHere, page), links)) {
    report(compilation, json)
    return 1
  }
  // A page is linked by `scripts/build.sh`, which this compile does not start,
  // so what it needs is written for it, and never left out without a word.
  const pageLink: string[] = page ? linkArguments(links) : []
  opts.linksC = pageLink.length > 0
  if (opts.linksC && opts.emitLink.length === 0) {
    console.error(
      "compile: this page links what `nish.link` names, and nothing would tell its build: pass `--emit-link <file>`, and `--link-file <file>` to scripts/build.sh"
    )
    return 2
  }
  for (const argument of pageLink) {
    if (argument.indexOf("\n") >= 0 || argument.indexOf("\r") >= 0) {
      console.error(
        "compile: --emit-link writes one argument a line, and a path `nish.link` names holds a line break"
      )
      return 2
    }
  }
  if (writesOverModule(compilation, "--emit-cargo", emitCargo)) {
    return 2
  }
  if (writesOverModule(compilation, "--emit-rust", opts.emitRust)) {
    return 2
  }
  if (emitCargo.length > 0) {
    if (headerSymbols(compilation, fns).length === 0) {
      console.error(NO_EXPORTS)
      return 1
    }
    if (!makeDirectoryFor(emitCargo)) {
      return 1
    }
    const name = cargoName(basenameWithout(roots[0], ".ts"))
    writeTextFile(emitCargo, generateCargo(compilation, name, argumentsWithout("--emit-cargo")))
    console.error(`wrote ${emitCargo}`)
    return 0
  }
  // A cargo build script reads these from the bindings, one a line.
  let directives: string[] = []
  if (opts.emitRust.length > 0 && opts.lib === "static") {
    if (links.sources.length > 0) {
      if (!makeDirectoryFor(opts.emitRust)) {
        return 1
      }
      readLinkIncludes(
        links,
        pkg.root,
        dirname(opts.emitRust),
        profile,
        cpu,
        opts.debugInfo,
        opts.threads,
        debugArena,
        arenaRange,
        cross
      )
    }
    const darwin = linkPlace(opts.target, profile, true, false).darwin
    directives = cargoDirectives(
      linkedFiles(compilation, links, isCheckout(pkg)),
      links,
      darwin,
      darwin && anyReadsTrustStore(emitted)
    )
    for (const directive of directives) {
      if (directive.indexOf("\n") >= 0 || directive.indexOf("\r") >= 0) {
        console.error(
          "compile: --emit-rust writes one path a line for cargo, and one this library is built from holds a line break"
        )
        return 2
      }
    }
  }
  if (runMode && watchStateFile.length > 0) {
    const cached = cachedBinary(
      emitted,
      pkg,
      basenameWithout(roots[0], ".ts"),
      profile,
      cpu,
      opts.debugInfo,
      opts.threads,
      debugArena,
      arenaRange,
      links,
      json
    )
    if (cached.status === 0) {
      writeTextFile(watchStateFile, watchState(compilation, cached.binary, isCheckout(pkg)))
    }
    return cached.status
  }
  if (runMode) {
    return runProgram(
      emitted,
      pkg,
      basenameWithout(roots[0], ".ts"),
      profile,
      cpu,
      opts.debugInfo,
      opts.threads,
      debugArena,
      arenaRange,
      links,
      json,
      runArgsFrom
    )
  }
  const stems: string[] = []
  const paths: string[] = []
  // The modules with a source file, which are the ones a message names.
  const written: string[] = []
  // One entry per module that writes a `.ll`: `std/collections.ts` writes
  // none, so a one-file program that names `Map` is still one module (WP32).
  for (const module of emitted) {
    stems.push(module.stem)
    paths.push(module.name)
    if (!module.generated) {
      written.push(module.name)
    }
  }
  const outputs = planOutputs(stems, paths, written, output, link)
  if (outputs.length === 0) {
    return 1
  }
  if (rustOverOutput(opts.emitRust, outputs)) {
    return 2
  }

  // `planOutputs` answers one path per stem, so the two lengths agree; the
  // loop names both so `src/analysis/bounds.ts` proves each index.
  let i = 0
  while (i < emitted.length && i < outputs.length) {
    const file = outputs[i]
    if (!makeDirectoryFor(file)) {
      return 1
    }
    writeTextFile(file, emitted[i].ir)
    // stderr, as stage0 writes it: stdout belongs to `--json` and to the
    // dumps, and a build script that reads either must find nothing else there.
    console.error(`wrote ${file}`)
    i = i + 1
  }
  if (anySidecar && !writeSidecars(compilation, fns, directives)) {
    return 1
  }
  if (opts.emitLink.length > 0) {
    if (!makeDirectoryFor(opts.emitLink)) {
      return 1
    }
    writeTextFile(opts.emitLink, pageLink.length === 0 ? "" : `${pageLink.join("\n")}\n`)
    console.error(`wrote ${opts.emitLink}`)
  }
  if (link.length === 0) {
    return 0
  }
  // Each module's IR goes to `linkProgram`, whose gate lets only the debug
  // recipe link its objects from the module cache, as `nish run` does (WP21
  // S4): the IR is the whole of what a module's object depends on, package and
  // all. Speed and size compile every module, and `pgoProblem` refuses a
  // profile-guided debug link, so that gate is the only one.
  const irs: string[] = []
  for (const module of emitted) {
    irs.push(module.ir)
  }
  // build.sh cannot tell an export from a dependency module's function, which
  // is external in the IR too, so it is handed the names the header declares.
  let libExports = ""
  if (opts.lib.length > 0) {
    const symbols = headerSymbols(compilation, fns)
    if (symbols.length === 0) {
      console.error(NO_EXPORTS)
      return 1
    }
    if (!makeDirectoryFor(link)) {
      return 1
    }
    libExports = libExportsPath(link)
    writeTextFile(libExports, `${symbols.join("\n")}\n`)
  }
  const status = linkProgram(
    outputs,
    irs,
    pkg,
    link,
    profile,
    cpu,
    opts.debugInfo,
    opts.threads,
    debugArena,
    arenaRange,
    cross,
    links,
    "",
    pgoFlags,
    opts.memories,
    opts.lib,
    libExports,
    json,
    false
  )
  if (libExports.length > 0) {
    const clean: string[] = ["rm", "-f", "--", libExports]
    spawnSync(clean)
  }
  return status
}

/** The list of exports a library is linked from, which is removed once it is. */
const libExportsPath = (link: string): string => `${link}.exports`

/** What a library with nothing a C host can call is told. */
const NO_EXPORTS: string = "compile: --lib: the program exports no function a C host can call"

/** This command line's arguments less `flag` and the value after it. */
const argumentsWithout = (flag: string): string[] => {
  const out: string[] = []
  let i = 1
  while (i < process.argv.length) {
    if (process.argv[i] === flag) {
      i = i + 1
    } else {
      out.push(process.argv[i])
    }
    i = i + 1
  }
  return out
}

/**
 * Adds the file of each library of `links` that a library directory from `at`
 * on holds. One that is not there is the system's, and naming it would have
 * cargo build every time.
 */
const addLibraryFiles = (out: string[], links: LinkSet, names: string[], at: i32): void => {
  if (at < 0 || at >= links.libraryDirs.length) {
    return
  }
  const dir = links.libraryDirs[at]
  const read = readdirSync(dir)
  if (read.isOk()) {
    const held = read.value.filter((name) => names.indexOf(name) >= 0)
    pushAll(
      out,
      held.map((name): string => `${dir}/${name}`)
    )
  }
  addLibraryFiles(out, links, names, at + 1)
}

/**
 * What a library is built from, for a build that watches it: the program's
 * modules, manifests, capability lock and the headers it imports, and what
 * `links` compiles and links.
 * An installed compiler's own library changes only with its `package.json`. A
 * list of headers that could not be had becomes a path that never exists, which
 * cargo takes as always changed.
 */
const linkedFiles = (compilation: Compilation, links: LinkSet, checkout: boolean): string[] => {
  const root = compilation.libraryRoot()
  const out = watchedModules(compilation, checkout)
  const compiler = `${root}/package.json`
  if (readFileSync(compiler).isOk()) {
    out.push(compiler)
  }
  const manifest = compilation.rootManifest()
  if (manifest !== null) {
    out.push(manifest.path)
  }
  const lock = compilation.capabilityLockPath
  if (lock.length > 0 && readFileSync(lock).isOk()) {
    out.push(lock)
  }
  pushAll(
    out,
    linkPackages(compilation).map((dependency): string => joinPath([dependency.dir, "package.json"]))
  )
  pushAll(
    out,
    links.sources.map((source): string => source.path)
  )
  pushAll(out, links.includes)
  // A header with no C file beside its module is in no source's list.
  for (const use of compilation.cUses) {
    pushAll(out, use.files)
  }
  pushAll(out, links.prebuilt)
  addLibraryFiles(out, links, libraryFileNames(links), 0)
  if (links.includesUnlisted) {
    out.push(`${root}/unlisted-includes`)
  }
  return out
}

/** `:`, the byte `$PATH` is cut on. */
const COLON: i32 = 58

/**
 * The script `programOnPath` hands `/bin/sh`: the 1-based position of the
 * first operand that is executable and not a directory, as the exit status, or
 * 0 for none. The paths are operands, never text in the script.
 */
const ON_PATH_SCRIPT: string =
  'i=0; for p do i=$((i + 1)); if [ -x "$p" ] && [ ! -d "$p" ]; then exit "$i"; fi; done; exit 0'

/** How many `$PATH` entries one probe asks about: an exit status holds 0 to 255. */
const ON_PATH_MAX: i32 = 250

/**
 * The file `argv[0]` names, when `argv[0]` names no directory — a command found
 * on `$PATH` arrives as the bare word the user typed, so there is nothing to
 * take the parent of and nothing to hand `realpathSync`.
 *
 * The shell ran the first executable of that name on `$PATH`, so the first
 * entry holding an executable file of that name is the one that ran, and that
 * is the question `test -x` asks, as the shell asks it. A readable file is not
 * the same answer: a `nish` with no execute bit earlier on `$PATH` was skipped
 * by the shell, and taking its package would trust a directory the compiler
 * was not run from (docs/security/cli.md, CLI-9). A directory passes `-x` too,
 * and the shell skips it, so it is skipped here.
 *
 * One `/bin/sh` answers for every entry (`ON_PATH_SCRIPT`), by absolute path
 * so that no `$PATH` is trusted to find it. The language's
 * `isExecutableSync` asks the same question in-process, but it is refused on a
 * wasm32 build and `src/` is also the web compiler, which links to wasm32. A
 * probe that cannot run answers nothing, so no package is taken: it fails
 * closed.
 *
 * It answers the file rather than the root because the caller needs both
 * answers the file gives — the parent of its directory, and the parent of the
 * directory its *real* path is in, which are different directories exactly when
 * a link is what `$PATH` found. Empty when no entry has it, and when `PATH` is
 * unset, so the caller falls through to `.`.
 *
 * An empty `$PATH` entry means the working directory, which is POSIX.
 */
const programOnPath = (program: string): string => {
  const pathVar = getenv("PATH")
  if (pathVar === null) {
    return ""
  }
  const entries = splitByte(pathVar, COLON)
  const probe: string[] = ["/bin/sh", "-c", ON_PATH_SCRIPT, "sh"]
  const files: string[] = []
  let i = 0
  while (i < entries.length && i < ON_PATH_MAX) {
    const dir = entries[i].length === 0 ? "." : entries[i]
    files.push(`${dir}/${program}`)
    probe.push(`${dir}/${program}`)
    i = i + 1
  }
  const found = spawnSyncTo(probe, "/dev/null", "/dev/null")
  return found >= 1 && found <= files.length ? files[found - 1] : ""
}

/**
 * The script `distrustOf` hands `/bin/sh`, with the directory, `1` when root
 * may own it, and `1` when its group may not write it as operands. One
 * `/bin/ls -ldn` answers the type, the mode and the owner's uid without
 * following a link, and the answer is its exit status (`DISTRUST_*`). Output
 * that does not have the shape of a mode string and a numeric uid exits 4, as
 * a failed `ls` does: a probe that cannot be read is no proof. `-O` is the
 * shell's own test of the effective uid, so no `id` runs. `set -f` keeps a
 * path's `*` from being expanded when the line is split.
 */
const DISTRUST_SCRIPT: string =
  "set -f\n" +
  "p=$1 r=$2 g=$3\n" +
  '[ -e "$p" ] || [ -h "$p" ] || exit 3\n' +
  'line=$(/bin/ls -ldn -- "$p") || exit 4\n' +
  "set -- $line\n" +
  "case $1 in [-dlbcps][-r][-w][-xsS][-r][-w][-xsS][-r][-w][-xtT]*) ;; *) exit 4 ;; esac\n" +
  'case $3 in "" | *[!0-9]*) exit 4 ;; esac\n' +
  "case $1 in d*) ;; *) exit 5 ;; esac\n" +
  '[ -O "$p" ] || { [ "$r" = 1 ] && [ "$3" = 0 ]; } || exit 6\n' +
  "case $1 in ????????w*) exit 8 ;; esac\n" +
  'case $1 in ?????w*) if [ "$g" = 1 ]; then exit 7; fi ;; esac\n' +
  "exit 0\n"

/** The answers `DISTRUST_SCRIPT` exits with; any other status is a probe that failed. */
const DISTRUST_ABSENT: i32 = 3
const DISTRUST_NOT_DIRECTORY: i32 = 5
const DISTRUST_OWNER: i32 = 6
const DISTRUST_GROUP_WRITABLE: i32 = 7
const DISTRUST_ALL_WRITABLE: i32 = 8

/**
 * Why the compiler may not trust what `dir` holds, as the rest of a sentence
 * that starts with `dir`, or empty when it may, or when there is nothing at
 * `dir` at all, which only the caller can judge. A directory is trusted when
 * it is a directory rather than a link to one, this user owns it (or root does,
 * when `rootMayOwn`), and every user cannot write it, nor its group when
 * `groupMayNotWrite`: whoever else can write it can put a file in it for this
 * user to run (docs/security/cli.md, CLI-7 and CLI-9).
 *
 * The question goes to a process, `/bin/sh` running `DISTRUST_SCRIPT`, rather
 * than to the language's `lstatOwnerModeSync`: that builtin is refused on a
 * wasm32 build, and `src/` is also the web compiler. Both tools are named by
 * absolute path, so no `$PATH` is trusted, and `dir` reaches them as an
 * operand, never as script text. **It fails closed**: a probe that cannot be
 * started, that fails, or whose answer does not parse, refuses the directory,
 * and says that it could not be checked.
 */
const distrustOf = (dir: string, rootMayOwn: boolean, groupMayNotWrite: boolean): string => {
  const probe: string[] = [
    "/bin/sh",
    "-c",
    DISTRUST_SCRIPT,
    "sh",
    dir,
    rootMayOwn ? "1" : "0",
    groupMayNotWrite ? "1" : "0",
  ]
  const status = spawnSyncTo(probe, "/dev/null", "/dev/null")
  if (status === 0 || status === DISTRUST_ABSENT) {
    return ""
  }
  if (status === DISTRUST_NOT_DIRECTORY) {
    return "is not a directory (a symbolic link is not followed)"
  }
  if (status === DISTRUST_OWNER) {
    return rootMayOwn ? "is owned by neither this user nor root" : "is not owned by this user"
  }
  if (status === DISTRUST_GROUP_WRITABLE) {
    return "can be written by its group"
  }
  if (status === DISTRUST_ALL_WRITABLE) {
    return "can be written by every user"
  }
  return "could not be checked (the /bin/sh and /bin/ls probe of its owner and mode failed)"
}

/**
 * Where a file about to be written goes, the same for every spelling of it. It
 * and its directories need not exist: the ones that do are what is resolved.
 */
const outputPlace = (path: string): string => {
  const real = realPath(path)
  if (real !== null) {
    return real
  }
  const dir = dirname(path)
  return dir === path ? path : joinPath([outputPlace(dir), basename(path)])
}

/**
 * Whether `rust`, the file `--emit-rust` names or "", is one of `files`, which
 * this command writes without a flag that names them. It says so when it is.
 */
const rustOverOutput = (rust: string, files: string[]): boolean => {
  if (rust.length === 0) {
    return false
  }
  const place = outputPlace(rust)
  const at = files.map(outputPlace).indexOf(place)
  if (at < 0 || at >= files.length) {
    return false
  }
  console.error(
    `compile: --emit-rust would write over ${files[at]}, which this command writes too; give the Rust file its own`
  )
  return true
}

/**
 * Whether `path`, the file `flag` names or "", is a module the program read:
 * writing it would destroy the source. It says so when it is.
 */
const writesOverModule = (compilation: Compilation, flag: string, path: string): boolean => {
  if (path.length === 0) {
    return false
  }
  // Every module was read from a file that exists, so a new file is none of them.
  const place = realPath(path)
  if (place === null) {
    return false
  }
  for (const unit of compilation.modules) {
    const source = realPath(unit.path)
    if (source !== null && source === place) {
      console.error(
        `compile: ${flag} would write over ${unit.path}, a module of the program; write it to another file`
      )
      return true
    }
  }
  return false
}

/**
 * The package root: the directory holding `scripts/`, `runtime/` and `std/`.
 * stage0 reads it from `import.meta.dirname` (stage0's `src/version.ts`); this compiler
 * is a binary, so it derives it from the path it was invoked by —
 * `<prefix>/bin/nish` and `build/nish` both put it one level up — and falls
 * back to the working directory, which is what a checkout wants. Empty when
 * nothing has the script, so the caller can say where it looked.
 *
 * **`argv[0]` is not always a path, and it is not always the compiler's own
 * path either. Those are the two things this has to get right**, and each was a
 * release in which an ordinary install could not `--link` (wp19 §5a item 4).
 *
 * A command invoked by a path — `./build/nish`, `/usr/local/bin/nish` — carries
 * its directory, and the parent of that directory is the root. A command found
 * on `$PATH` carries the bare word instead, so `dirname` answers `.` and the
 * parent of the *working directory* gets searched: `--link` then fails against
 * wherever the user happened to be standing, while `--version` and `-o` keep
 * working, because only `--link` needs a file from the package. That is what
 * unpacking a release tarball onto `$PATH` is. `programOnPath` above is the
 * answer for that spelling.
 *
 * And either spelling may name a **symbolic link** rather than the compiler:
 * npm links every command as one (`node_modules/.bin/nish -> ../<pkg>/bin/nish`),
 * and so does an admin's `ln -s /opt/nish/bin/nish /usr/local/bin/nish`. The
 * parent of the *link's* directory is not the package, and a `$PATH` lookup
 * does not help, because the link is itself a perfectly good path. So the real
 * path of whatever was invoked is a candidate too, which is what `realpathSync`
 * is for — the builtin landed one release ahead of this call site, because
 * `src/` is compiled by the last released compiler and may only use what that
 * compiler has (the rolling freeze, wp19 G3).
 *
 * The candidates are tried in order and the first with `scripts/build.sh` in it
 * wins, and the order is where the care is. The unresolved spelling comes first,
 * so a compiler that is *not* reached through a link answers exactly the root it
 * answered before — spelled the way it was invoked rather than absolutely, which
 * is what keeps every `std/` path and every diagnostic where it was — and a link
 * is the only thing that adds a candidate at all.
 *
 * `.` is last, and is the fallback for a compiler beside no package
 * whatsoever, which is the checkout a developer is standing in: the bootstrap's
 * intermediate stages live two levels down, in `build/selfhost/`. **It is a
 * candidate only when the compiler's own real path is inside it.** It used to
 * be one unconditionally, and that made `--link` run whatever
 * `scripts/build.sh` the directory it was started in held: compiling a checkout
 * someone else wrote, with a binary copied out of its package, executed their
 * script (docs/security/cli.md, CLI-2). A compiler inside the tree it is run
 * in is that tree's own, so the tree is no less trusted than the binary.
 *
 * **And the root it settles on has to be a directory nobody else can fill**
 * (`findPackage`, which asks).
 *
 * It lives in the driver rather than beside the path helpers because
 * `process.argv` is legal only in a program with an entry `main`, and every
 * `src/` module is compiled on its own by `tests/run.js`. Everything that
 * needs the root is handed it through `Options.packageRoot`.
 */
const packageRootCandidates = (): string[] => {
  const candidates: string[] = []
  const program = process.argv[0]
  const invoked = program.indexOf("/") < 0 ? programOnPath(program) : program
  if (invoked.length > 0) {
    const asInvoked = `${dirname(invoked)}/..`
    candidates.push(asInvoked)
    // Only when it differs, so the ordinary install — a real path, no link in
    // it — keeps naming one directory in the diagnostic and keeps answering the
    // relative spelling it was invoked with.
    const real = realPath(invoked)
    if (real !== null) {
      const throughLink = `${dirname(real)}/..`
      if (throughLink !== asInvoked) {
        candidates.push(throughLink)
      }
      const here = realPath(".")
      if (here !== null && real.startsWith(`${here}/`)) {
        candidates.push(".")
      }
    }
  }
  return candidates
}

/** Where the package is, worked out once per process by `findPackage`. */
class PackageSearch {
  /** The root `scripts/build.sh` is run from, or empty when there is none to trust. */
  root: string
  /** The root `nish/<module>` is read from: never empty, because `Compilation` reads an empty root as the working directory. */
  library: string
  /** Every candidate looked in and not refused. */
  looked: string[]
  /** Every candidate refused, each with why. */
  refused: string[]

  constructor() {
    this.root = ""
    this.library = "/"
    this.looked = []
    this.refused = []
  }

  /** Where it looked and what it refused: the parenthesis of a diagnostic that says no package root was found. */
  where(): string {
    const parts: string[] = []
    if (this.looked.length > 0 || this.refused.length === 0) {
      parts.push(`looked in ${this.looked.join(" and ")}`)
    }
    if (this.refused.length > 0) {
      parts.push(`refused ${this.refused.join(" and ")}`)
    }
    return parts.join("; ")
  }

  /**
   * Whether the package was refused rather than missing: no candidate it may
   * trust holds it, and one was refused for its owner or mode. Every compile
   * then stops with that reason, because `std/` comes from the same root as
   * the script: without the refusal the library would resolve under `/`, and
   * the only error would be a module that is not there, saying nothing about
   * why (docs/security/cli.md, CLI-9).
   */
  wasRefused(): boolean {
    return this.root.length === 0 && this.refused.length > 0
  }
}

/**
 * One candidate onto `search`: its root when it holds `scripts/build.sh` and
 * the compiler may trust it, refused with why when it holds the script and may
 * not be trusted, and looked in otherwise. Only a candidate holding the script
 * is asked about, since the answer is a process.
 */
const considerRoot = (search: PackageSearch, dir: string): void => {
  const hasScript = readFileSync(`${dir}/scripts/build.sh`).isOk()
  const distrust = hasScript ? distrustOf(dir, true, false) : ""
  if (distrust.length > 0) {
    search.refused.push(`${dir}, which ${distrust}`)
  } else if (hasScript) {
    search.root = dir
  } else {
    search.looked.push(dir)
  }
}

/**
 * The package root and the library root, from `packageRootCandidates` in
 * order: the first candidate with `scripts/build.sh` in it that the compiler
 * may trust, or, with none, the root the compiler's own path implies, or `/`
 * when it has none either.
 *
 * **Every root it settles on has to be a directory nobody else can fill.** The
 * root is the parent of the compiler's directory, so a compiler kept at
 * `/tmp/x/nish` would trust `/tmp/scripts/build.sh` and `/tmp/std/`, which any
 * user can create (docs/security/cli.md, CLI-9). A root that is not owned by
 * this user or by root, or that every user can write, is refused, and its name
 * and why go into the diagnostic that says where the compiler looked. A root
 * its *group* can write is still one: whoever can write the root can already
 * replace the `bin/` that holds the compiler, so refusing it would protect
 * nothing, and it would refuse every checkout made under the `0002` umask that
 * user-private groups give.
 *
 * Only a root it would use is asked about, since each answer is a process
 * (`distrustOf`): an ordinary compile asks once.
 */
const findPackage = (): PackageSearch => {
  const search = new PackageSearch()
  const candidates = packageRootCandidates()
  let i = 0
  while (i < candidates.length && search.root.length === 0) {
    considerRoot(search, candidates[i])
    i = i + 1
  }
  if (search.root.length > 0) {
    search.library = search.root
    return search
  }
  // No package: the library root is the one the compiler's own path implies,
  // asked about too, since a `std/` there is read as the library.
  if (search.refused.length === 0 && candidates.length > 0) {
    const distrust = distrustOf(candidates[0], true, false)
    if (distrust.length > 0) {
      // It was the first one looked in, and is now the one refused.
      const rest: string[] = []
      let j = 1
      while (j < search.looked.length) {
        rest.push(search.looked[j])
        j = j + 1
      }
      search.looked = rest
      search.refused.push(`${candidates[0]}, which ${distrust}`)
    } else {
      search.library = candidates[0]
    }
  }
  return search
}

/** A package whose `nish.link` a program may carry: its name and directory. */
class LinkPackage {
  name: string
  dir: string

  constructor(name: string, dir: string) {
    this.name = name
    this.dir = dir
  }
}

/**
 * WP66 S7: every C library and source the program's packages link, read
 * from each one's `nish.link` into `links`, or false with each refusal
 * reported. `links.sqlite` is the standard library's own entry, set by the
 * caller from the IR (`anyCallsSqlite`), so a program that calls
 * `std/sqlite.ts` links SQLite exactly as before.
 *
 * The root package's link is its own to ask for. A dependency's takes effect
 * only where the root's `nish.link.dependencies` grants that package that
 * library or source (WP40's rule), and anything else it asks for is NL3061.
 * That package is a directory, the one the root resolves the name to
 * (`rootPackageDirFor`), under whichever name the root has for it: another
 * package of the name is granted nothing. A dependency is every package the
 * program loaded a module of, by the resolver's record (`packageCopies`) and
 * by each module's own (`ModuleUnit.packageDir`) for one reached by a relative
 * import, so none is missed by the way it was reached.
 */
const readLinkSet = (compilation: Compilation, place: LinkPlace, links: LinkSet): boolean => {
  const root = compilation.rootManifest()
  let granted = new LinkManifest()
  const skip: string[] = []
  const library = realPath(compilation.libraryRoot())
  if (library !== null) {
    skip.push(library)
  }
  if (root !== null) {
    const rootDir = dirname(root.path)
    const realRoot = realPath(rootDir.length === 0 ? "." : rootDir)
    if (realRoot !== null) {
      skip.push(realRoot)
    }
    // A refused `nish` field was reported by `Compilation.check`, which
    // stops the build before this runs.
    const nish = manifestNish(root.text, PACKAGE_CONDITION)
    if (nish.problem.length === 0) {
      granted = manifestLink(root.text, nish.linkAt, nish.linkEnd, true)
      granted.granteeDirs = granted.grantees.map((grantee) => compilation.rootPackageDirFor(grantee))
      reportLinkProblems(compilation, root, granted)
      const site = new LinkSite(compilation, root, rootDir, realRoot, place)
      addLinkRequest(site, granted.own, granted.own, LINK_ENTRY, links)
    }
    // A table no module imports from yet is still refused where it is wrong.
    compilation.rootCImports(rootDir.length === 0 ? "." : rootDir)
  }
  readDependencyLinks(compilation, place, linkPackages(compilation), 0, granted, skip, links)
  for (const use of compilation.cUses) {
    addCImport(compilation, place, use, links)
  }
  return !compilation.sink.hasErrors()
}

/**
 * `readLinkSet`'s reading of each of `packages` from `at` on: its `nish.link`
 * checked against `granted`, and what it may link added to `links`. `skip`
 * holds the real directories already read. Recursive rather than a loop, so
 * each package's manifest text is given back when its call returns (NL9011).
 */
const readDependencyLinks = (
  compilation: Compilation,
  place: LinkPlace,
  packages: LinkPackage[],
  at: i32,
  granted: LinkManifest,
  skip: string[],
  links: LinkSet
): void => {
  if (at < 0 || at >= packages.length) {
    return
  }
  const dependency = packages[at]
  const real = realPath(dependency.dir)
  const path = joinPath([dependency.dir, "package.json"])
  const read = readFileSync(path)
  if (real !== null && skip.indexOf(real) < 0 && read.isOk()) {
    const text = read.value
    skip.push(real)
    const source = new SourceFile(path, text)
    const nish = manifestNish(text, PACKAGE_CONDITION)
    if (nish.problem.length > 0) {
      // Fails closed: a field this reader cannot read may hold a link.
      if (text.indexOf("link") >= 0) {
        compilation.sink.report(source, nish.problemStart, nish.problemEnd, `${nish.problem}${LINK_SHAPE}`)
      }
    } else if (nish.linkAt >= 0) {
      const asked = manifestLink(text, nish.linkAt, nish.linkEnd, false)
      reportLinkProblems(compilation, source, asked)
      const grant = granted.grantFor(dependency.name, real)
      const label = compilation.dependencyLabel(dependency.name, real)
      for (const kind of linkKeys()) {
        refuseUngranted(compilation, source, label, kind, asked.own, grant)
      }
      const site = new LinkSite(compilation, source, dependency.dir, real, place)
      addLinkRequest(site, asked.own, grant, LINK_ENTRY, links)
    }
  }
  readDependencyLinks(compilation, place, packages, at + 1, granted, skip, links)
}

/**
 * The packages other than the root that the program loaded a module of, and
 * those a module was reached under, each directory once. A manifest is read at
 * the package's own directory: a file linked into it is spelled under another
 * package, by whichever import came first.
 */
const linkPackages = (compilation: Compilation): LinkPackage[] => {
  const out: LinkPackage[] = []
  const dirs: string[] = []
  for (const copy of compilation.packageCopies) {
    addLinkPackage(compilation, copy.name, copy.dir, copy.realDir, dirs, out)
  }
  for (const unit of compilation.modules) {
    if (unit.packageDir.length > 0 && dirs.indexOf(unit.packageDir) < 0) {
      const spelled = packageDirOf(unit.path)
      const own = spelled.length > 0 && compilation.identityOf(spelled) === unit.packageDir
      addLinkPackage(
        compilation,
        unit.packageName,
        own ? spelled : spellDir(compilation, unit.packageDir),
        unit.packageDir,
        dirs,
        out
      )
    }
  }
  for (const place of compilation.packagePlaces) {
    addLinkPackage(compilation, place.name, spellDir(compilation, place.dir), place.dir, dirs, out)
  }
  return out
}

/** The real directory `dir` as a message spells it: relative when the entry is. */
const spellDir = (compilation: Compilation, dir: string): string =>
  compilation.entry().path.startsWith("/") ? dir : relativePath(compilation.workingDir, dir)

/**
 * Add the package at the real directory `real`, spelled `dir`, unless `dirs`
 * has it: under the one name the program knows the directory by, or `name`.
 */
const addLinkPackage = (
  compilation: Compilation,
  name: string,
  dir: string,
  real: string,
  dirs: string[],
  out: LinkPackage[]
): void => {
  if (dirs.indexOf(real) < 0) {
    dirs.push(real)
    const known = compilation.dependencyAt(real)
    out.push(new LinkPackage(known === null ? name : known.name, dir))
  }
}

/** Each refusal `manifestLink` made of `source`'s `nish.link`, reported where it is written. */
const reportLinkProblems = (compilation: Compilation, source: SourceFile, link: LinkManifest): void => {
  for (const problem of link.problems) {
    compilation.sink.report(source, problem.start, problem.end, problem.message)
  }
}

/** What a dependency does with an entry of its list `kind`, as NL3061 says it. */
const linkVerb = (kind: string, entry: string): string => {
  if (kind === "libraries") {
    return "links the C library"
  }
  if (kind === "sources") {
    return entry.endsWith(".cpp") || entry.endsWith(".cc")
      ? "compiles the C++ source"
      : "compiles the C source"
  }
  if (kind === "libraryDirs") {
    return "looks for libraries in"
  }
  if (kind === "includeDirs") {
    return "looks for headers in"
  }
  if (kind === "defines") {
    return "compiles its C with the define"
  }
  if (kind === "pkgConfig") {
    return "takes its flags from the pkg-config package"
  }
  if (kind === "staticLibraries") {
    return "links the static library"
  }
  if (kind === "objects") {
    return "links the object file"
  }
  if (kind === "frameworks") {
    return "links the framework"
  }
  return kind === "rpath" ? "sets the run path" : "asks its `nish.link` for"
}

/** NL3061 for each entry of `asked`'s list `kind` (the `nish.link` of the dependency `label` names) that `grant`'s does not name. */
const refuseUngranted = (
  compilation: Compilation,
  source: SourceFile,
  label: string,
  kind: string,
  asked: LinkRequest,
  grant: LinkRequest
): void => {
  const list = asked.list(kind)
  const granted = grant.list(kind)
  if (list === null || granted === null) {
    return
  }
  let i = 0
  while (i < list.entries.length && i < list.offsets.length && i < list.ends.length) {
    const entry = list.entries[i]
    if (granted.entries.indexOf(entry) < 0) {
      compilation.sink.report(
        source,
        list.offsets[i],
        list.ends[i],
        `the dependency ${label} ${linkVerb(kind, entry)} \`${entry}\`${LINK_UNGRANTED}`
      )
    }
    i = i + 1
  }
}

/**
 * What the packages' `nish.link` asked for and the root granted, as the
 * arguments `scripts/build.sh` takes: a link passes them (WP66 S7) and
 * `--emit-link` writes them, one a line. `readLinkSet` checked each name and
 * path; build.sh checks the names again, since it is a script anyone may call.
 */
const linkArguments = (links: LinkSet): string[] => {
  const argv: string[] = []
  pushFlagValues(argv, "--link-lib", links.libraries)
  pushFlagValues(argv, "--link-dir", links.libraryDirs)
  for (const source of links.sources) {
    pushFlagValue(argv, "--link-source", source.path)
    pushAll(argv, source.flags)
  }
  pushFlagValues(argv, "--link-prebuilt", links.prebuilt)
  pushFlagValues(argv, "--link-framework", links.frameworks)
  pushFlagValues(argv, "--link-rpath", links.rpaths)
  return argv
}

/** Where a compile's link would run, which decides what of a `nish.link` it can take. */
class LinkPlace {
  /** Whether this compile links at all: `--link` or `run`. */
  links: boolean
  /** Whether it is a page's module, which `scripts/build.sh` links from the file `--emit-link` writes. */
  page: boolean
  wasm: boolean
  darwin: boolean
  windows: boolean
  android: boolean
  /** The private directory a `pkg-config` answer is written in: null until the first asks for it, `""` when there is none. */
  scratchRoot: string | null

  constructor(links: boolean, page: boolean, wasm: boolean, triple: string) {
    this.links = links
    this.page = page
    this.wasm = wasm
    this.darwin = triple.indexOf("-apple-") >= 0
    this.windows = triple === WINDOWS_TRIPLE
    this.android = isAndroidTriple(triple)
    this.scratchRoot = null
  }
}

/** The place of a compile for `target`, or for this host when it is `""`. */
const linkPlace = (target: string, profile: string, links: boolean, page: boolean): LinkPlace => {
  const triple = target.length === 0 ? "host" : target
  const resolved = resolveTarget(triple)
  return new LinkPlace(
    links,
    page,
    profile === "wasi" || target.startsWith("wasm"),
    resolved === null ? triple : resolved.triple
  )
}

/** The package a `nish.link` is read for: its manifest, its directory as spelled and as it really is, and the place. */
class LinkSite {
  compilation: Compilation
  source: SourceFile
  dir: string
  realDir: string | null
  place: LinkPlace

  constructor(
    compilation: Compilation,
    source: SourceFile,
    dir: string,
    realDir: string | null,
    place: LinkPlace
  ) {
    this.compilation = compilation
    this.source = source
    this.dir = dir
    this.realDir = realDir
    this.place = place
  }
}

/**
 * Into `links`, what `asked` names that `grant` names too (for the root,
 * `grant` is `asked`), each entry by `linkEntry` and refused (NL3060) in its
 * words. What each source's compile reads then keys the run cache
 * (`readLinkIncludes`).
 */
const addLinkRequest = (
  site: LinkSite,
  asked: LinkRequest,
  grant: LinkRequest,
  tail: string,
  links: LinkSet
): void => {
  const flags: string[] = []
  for (const kind of linkKeys()) {
    const list = asked.list(kind)
    const granted = grant.list(kind)
    if (list !== null && granted !== null) {
      let i = 0
      while (i < list.entries.length && i < list.offsets.length && i < list.ends.length) {
        const entry = list.entries[i]
        if (granted.entries.indexOf(entry) >= 0) {
          const problem = linkEntry(site, kind, entry, flags, links)
          if (problem.length > 0) {
            site.compilation.sink.report(site.source, list.offsets[i], list.ends[i], `${problem}${tail}`)
          }
        }
        i = i + 1
      }
    }
  }
}

/**
 * What the link needs for one `c:` module (WP99 S12), into `links`: the
 * libraries its `nish.cImports` entry names, or the ones pkg-config answers
 * when it names none, and the C file that goes with the module. The loader
 * checked the root's grant before it wrote the module, so all of it is granted.
 */
const addCImport = (compilation: Compilation, place: LinkPlace, use: CImportUse, links: LinkSet): void => {
  const site = new LinkSite(compilation, use.site.source, use.site.dir, use.site.realDir, place)
  const asked = use.entry.asked
  const answered = new LinkSet()
  addLinkRequest(site, asked, asked, C_IMPORT_ENTRY, answered)
  for (const dir of answered.libraryDirs) {
    addOnce(links.libraryDirs, dir)
  }
  const own = asked.list("libraries")
  const libraries = use.entry.linkGiven && own !== null ? own.entries : answered.libraries
  for (const library of libraries) {
    addOnce(links.libraries, library)
  }
  if (use.companion.length > 0) {
    const flags: string[] = []
    pushFlagValues(flags, "--link-include", use.includeDirs)
    pushFlagValues(flags, "--link-define", use.defines)
    if (use.std.length > 0) {
      pushFlagValue(flags, "--link-std", use.std)
    }
    const companion = realPath(use.companion) ?? use.companion
    // The header's host imports are the page's own, as a hand-written source's are not.
    pushFlagValue(flags, "--link-host-imports", companion)
    links.addSource(companion, flags)
  }
}

/**
 * Whether a page's module can use `entry` of the list `kind`. The system's
 * libraries are native code, but C written for them names `m`, `c` and
 * `pthread` out of habit, and `scripts/build.sh` answers those three.
 */
const pageTakes = (kind: string, entry: string): boolean => {
  if (kind === "libraries") {
    return entry === "m" || entry === "c" || entry === "pthread"
  }
  return (
    kind === "sources" ||
    kind === "includeDirs" ||
    kind === "defines" ||
    kind === "objects" ||
    kind === "staticLibraries"
  )
}

/**
 * One granted entry of the list `kind` into `links`, or into `flags`, what the
 * package's own sources are compiled with; the answer is why it cannot be, or
 * `""`. Everything a link in this place cannot use is refused here rather than
 * left out of it: a WASI module links no native code, a page's takes C as
 * source or built for wasm32 and no library by name (`pageTakes`), only
 * macOS has frameworks, and a Windows binary has no run path. Any other
 * compile that does not link takes them all, so a macOS package can be
 * checked on Linux.
 */
const linkEntry = (site: LinkSite, kind: string, entry: string, flags: string[], links: LinkSet): string => {
  if (site.place.wasm && site.place.links) {
    return `\`${entry}\` in \`${kind}\` is native code's, and this link is a wasm module`
  }
  if (site.place.page && !pageTakes(kind, entry)) {
    return `\`${entry}\` in \`${kind}\` is native code's, and a page is a wasm module: name the library's C files in \`sources\``
  }
  if (kind === "libraries") {
    addOnce(links.libraries, entry)
    return ""
  }
  if (kind === "defines") {
    pushFlagValue(flags, "--link-define", entry)
    return ""
  }
  if (kind === "pkgConfig") {
    return site.place.links ? addPkgConfig(site.place, entry, flags, links) : ""
  }
  if (kind === "frameworks") {
    if (site.place.links && !site.place.darwin) {
      return `\`${entry}\` is a framework, which only a macOS link takes`
    }
    addOnce(links.frameworks, entry)
    return ""
  }
  if (kind === "rpath") {
    if (site.place.links && site.place.windows) {
      return `\`${entry}\` is a run path, which a Windows binary does not have`
    }
    if (site.place.links && site.place.android) {
      return `\`${entry}\` is a run path, which a static Android binary does not have`
    }
    addOnce(links.rpaths, entry)
    return ""
  }
  if (kind === "includeDirs" || kind === "libraryDirs") {
    const real = linkDirectory(site, entry)
    if (real === null) {
      return `\`${entry}\` is no directory, or a symbolic link carries it out of the package`
    }
    if (kind === "libraryDirs") {
      addOnce(links.libraryDirs, real)
    } else {
      pushFlagValue(flags, "--link-include", real)
    }
    return ""
  }
  return addLinkFile(site, kind, entry, flags, links)
}

/**
 * The real path of the `includeDirs` or `libraryDirs` entry `entry`, or null
 * when it is refused. An entry that says it is outside the package was asked
 * for as that, so it goes where it says; one that reads as inside has to be,
 * by its real path, or a symbolic link would hide what the grant is for.
 */
const linkDirectory = (site: LinkSite, entry: string): string | null => {
  const real = realPath(entry.startsWith("/") ? entry : joinPath([site.dir, entry]))
  const base = site.realDir
  if (real === null || base === null || !isDirectorySync(real)) {
    return null
  }
  return manifestLinkOutside(entry) || beneathAny(real, [base]) ? real : null
}

/**
 * The file `entry` of `sources`, `staticLibraries` or `objects` into `links`
 * as its real path, or why it is refused: that path has to be a file inside
 * the package, so a symbolic link cannot carry it out, and a prebuilt one has
 * to be what its name says (`isStaticLibrary`).
 */
const addLinkFile = (
  site: LinkSite,
  kind: string,
  entry: string,
  flags: string[],
  links: LinkSet
): string => {
  const real = realPath(joinPath([site.dir, entry]))
  const base = site.realDir
  if (
    base === null ||
    real === null ||
    !real.startsWith(`${base}/`) ||
    !manifestLinkSuffixes(kind).some((suffix) => entry.endsWith(suffix) && real.endsWith(suffix))
  ) {
    return `\`${entry}\` is no file inside the package`
  }
  if (kind === "sources") {
    return links.addSource(real, flags)
      ? ""
      : `\`${entry}\` is compiled for another package's \`nish.link\` with other \`defines\` or \`includeDirs\`, and one link holds it once`
  }
  const read = readFileSync(real)
  if (read.isErr()) {
    return `\`${entry}\` cannot be read`
  }
  if (kind === "staticLibraries" && !isStaticLibrary(read.value)) {
    return `\`${entry}\` is no static library: it is not an \`ar\` archive that holds its members`
  }
  if (kind === "objects" && !isObjectFile(read.value, site.place.page)) {
    return site.place.page
      ? `\`${entry}\` is no object file for wasm32, which is what a page links`
      : `\`${entry}\` is no object file`
  }
  addOnce(links.prebuilt, real)
  return ""
}

/**
 * What `pkg-config --cflags --libs <name>` answers, its include directories
 * and defines into `flags` and the rest into `links`, or why it is refused:
 * every word it prints is checked as an entry of the manifest is
 * (`pkgConfigFlags`), and one that fails takes the whole answer with it. The
 * tool is the one on `$PATH`, and it runs only for a compile that links. A
 * directory that does not exist is left out, as a C compiler ignores one: a
 * `.pc` file often names one its library never made.
 */
const addPkgConfig = (place: LinkPlace, name: string, flags: string[], links: LinkSet): string => {
  const root = pkgConfigRoot(place)
  const scratch = root.length === 0 ? "" : makeScratchFile(root, ".pc")
  if (scratch.length === 0) {
    return `pkg-config was not asked for \`${name}\`: there is no private directory for its answer (set HOME or XDG_CACHE_HOME)`
  }
  const answer = askPkgConfig(name, scratch)
  if (answer.problem.length > 0) {
    return answer.problem
  }
  for (const dir of answer.includeDirs) {
    if (isDirectorySync(dir)) {
      pushFlagValue(flags, "--link-include", dir)
    }
  }
  pushFlagValues(flags, "--link-define", answer.defines)
  for (const dir of answer.libraryDirs) {
    if (isDirectorySync(dir)) {
      addOnce(links.libraryDirs, dir)
    }
  }
  for (const library of answer.libraries) {
    addOnce(links.libraries, library)
  }
  return ""
}

/** The run cache's root, made private as a miss makes it and checked once a compile, or `""` when it cannot be. */
const pkgConfigRoot = (place: LinkPlace): string => {
  const known = place.scratchRoot
  if (known !== null) {
    return known
  }
  const made = privateCacheRoot()
  place.scratchRoot = made
  return made
}

/**
 * Whether the root package's manifest says `cImports` at all, so that only a
 * program with one makes the cache directory before it is loaded. The root's
 * grants say it too, so a dependency's import is never missed.
 */
const namesCImports = (compilation: Compilation, roots: string[]): boolean => {
  for (const root of roots) {
    const dir = compilation.manifestDirAbove(root)
    if (dir !== null) {
      const manifest = joinPath([dir, "package.json"])
      using _text = arena()
      const read = readFileSync(manifest)
      if (read.isOk() && read.value.indexOf('"cImports"') >= 0) {
        return true
      }
    }
  }
  return false
}

/** The run cache's root when it can be made this user's alone, or `""`. */
const privateCacheRoot = (): string => {
  const root = runCacheRoot()
  const usable = root.length > 0 && distrustOf(root, false, true).length === 0 && quietPrivateRoot(root)
  return usable ? root : ""
}

/** Push `flag` and its value onto `argv`. */
const pushFlagValue = (argv: string[], flag: string, value: string): void => {
  argv.push(flag)
  argv.push(value)
}

/** Push `flag` and a value onto `argv` for each of `values`. */
const pushFlagValues = (argv: string[], flag: string, values: string[]): void => {
  for (const value of values) {
    pushFlagValue(argv, flag, value)
  }
}

/**
 * `nish run`: the program's binary out of the cache, built into it first when
 * this IR has not been linked with this recipe before, then started with the
 * arguments that followed the file. Answers the program's own exit status, or
 * `128 + n` when a signal ended it, which is what a shell reports for either;
 * a status from before the program started is one of the compiler's bands.
 *
 * The binary is started as a child rather than exec'd in place, because the
 * language has no `exec` and `src/` may only use what the last release has.
 * Its stdin, stdout and stderr are this process's, so a pipe into or out of
 * the run reaches the program unchanged.
 *
 * Every run, a hit as much as a miss, first refuses a cache root it may not
 * trust (`refuseCacheRoot`): a hit starts whatever binary stands beside a
 * matching key, so whoever can write the root chooses the program.
 */
const runProgram = (
  emitted: EmittedModule[],
  pkg: PackageSearch,
  name: string,
  profile: string,
  cpu: string,
  debugInfo: boolean,
  threads: boolean,
  debugArena: boolean,
  arenaRange: boolean,
  links: LinkSet,
  json: boolean,
  argsFrom: i32
): i32 => {
  const cached = cachedBinary(
    emitted,
    pkg,
    name,
    profile,
    cpu,
    debugInfo,
    threads,
    debugArena,
    arenaRange,
    links,
    json
  )
  if (cached.status !== 0) {
    return cached.status
  }
  const argv: string[] = []
  argv.push(cached.binary)
  let i = argsFrom
  while (i < process.argv.length) {
    argv.push(process.argv[i])
    i = i + 1
  }
  const status = spawnSync(argv)
  if (status < 0) {
    reportToolchainFailure(
      `run: could not start ${cached.binary}; remove ${cached.entry} to build it again`,
      json
    )
    return 3
  }
  return status
}

/**
 * Into `links.includes`, every file `scripts/build.sh --link-depends` lists for
 * the compile of each of its sources with this recipe's flags (clang -M:
 * headers and included files of any name, the system's too), so an edit to
 * any of them is another key (docs/security/package-link.md, PL-6). A source
 * whose list cannot be had or read, or names a file that cannot be read, sets
 * `includesUnlisted`, and the run links afresh rather than trust a key that
 * may miss a read.
 */
const readLinkIncludes = (
  links: LinkSet,
  root: string,
  cacheRoot: string,
  profile: string,
  cpu: string,
  debugInfo: boolean,
  threads: boolean,
  debugArena: boolean,
  arenaRange: boolean,
  cross: CrossLink
): void => {
  for (const source of links.sources) {
    const scratch = makeScratchFile(cacheRoot, ".d")
    let paths: string[] | null = null
    if (scratch.length > 0) {
      const argv: string[] = ["bash", `${root}/scripts/build.sh`, "--link-depends", source.path]
      pushAll(argv, source.flags)
      pushRecipeFlags(argv, profile, cpu, debugInfo, threads, debugArena, arenaRange, cross)
      const status = spawnSyncTo(argv, scratch, "/dev/null")
      const read = readFileSync(scratch)
      if (status === 0 && read.isOk()) {
        paths = makeRulePaths(read.value)
      }
      const forget: string[] = ["rm", "-f", "--", scratch]
      spawnSync(forget)
    }
    if (paths === null) {
      links.includesUnlisted = true
    } else {
      for (const path of paths) {
        links.addInclude(path)
        // A listed path that cannot be read keys nothing: clang writes a
        // backslash in a directory name as `/`, so the name it lists is not
        // the file it read.
        if (readFileSync(path).isErr()) {
          links.includesUnlisted = true
        }
      }
    }
  }
}

/** A program in the run cache: its binary and entry, or the status a miss failed with. */
class CachedBinary {
  binary: string = ""
  entry: string = ""
  status: i32 = 0
}

/** The binary `emitted` links to, from the run cache, linked into it on a miss. */
const cachedBinary = (
  emitted: EmittedModule[],
  pkg: PackageSearch,
  name: string,
  profile: string,
  cpu: string,
  debugInfo: boolean,
  threads: boolean,
  debugArena: boolean,
  arenaRange: boolean,
  links: LinkSet,
  json: boolean
): CachedBinary => {
  const cached = new CachedBinary()
  const cacheRoot = runCacheRoot()
  if (cacheRoot.length === 0) {
    reportToolchainFailure(
      "run: no directory to keep the binary in: set HOME or XDG_CACHE_HOME to an absolute path",
      json
    )
    cached.status = 3
    return cached
  }
  // A linked source's include list is written to a scratch file in the root,
  // so a first run makes the root, private, before that file.
  if (refuseCacheRoot(cacheRoot, json) || (links.sources.length > 0 && !makePrivateRoot(cacheRoot, json))) {
    cached.status = 3
    return cached
  }
  const file = runBinaryName(name)
  readLinkIncludes(
    links,
    pkg.root,
    cacheRoot,
    profile,
    cpu,
    debugInfo,
    threads,
    debugArena,
    arenaRange,
    nativeLink()
  )
  // Hashed once, for this key and for the SQLite entry's below it.
  const sqliteLines = links.sqlite ? sqliteFingerprint(pkg.root, sqliteCflags()) : ""
  const key = runCacheKey(
    emitted,
    file,
    pkg.root,
    profile,
    cpu,
    debugInfo,
    threads,
    debugArena,
    arenaRange,
    cCompiler(),
    sqliteLines,
    linkSetLines(links)
  )
  cached.entry = `${cacheRoot}/${sha256Hex(key)}`
  cached.binary = `${cached.entry}/${file}`
  const keyFile = `${cached.entry}/key`
  const stored = readFileSync(keyFile)
  if (stored.isErr() || stored.value !== key || links.includesUnlisted) {
    cached.status = buildIntoCache(
      emitted,
      pkg,
      cacheRoot,
      cached.entry,
      keyFile,
      file,
      profile,
      cpu,
      debugInfo,
      threads,
      debugArena,
      arenaRange,
      links,
      sqliteLines,
      json
    )
    if (cached.status !== 0) {
      return cached
    }
    // Last, so that a key on disk always stands beside a whole binary.
    writeTextFile(keyFile, key)
  }
  return cached
}

/**
 * Whether the compiler runs from a checkout, where `std/` is source being
 * worked on, rather than from an install: a checkout has the compiler's own
 * sources beside its library.
 */
const isCheckout = (pkg: PackageSearch): boolean => realPath(`${pkg.root}/src/compile.ts`) !== null

/** A program of the compiler's own, built into the run cache: its directory and binary, or the status that failed. */
class CachedTool {
  dir: string = ""
  binary: string = ""
  entry: string = ""
  status: i32 = 0
}

/** `tool`, failed with status 3 after `reportToolchainFailure` says `message`. */
const toolFailed = (tool: CachedTool, message: string, json: boolean): CachedTool => {
  reportToolchainFailure(message, json)
  tool.status = 3
  return tool
}

/**
 * Builds `source`, a Nish program the compiler keeps as a string, into the run
 * cache as `nish-<name>` and answers its binary: the watch supervisor
 * (`src/driver/watch.ts`) and the release helper (`src/driver/upgrade.ts`). These are
 * programs rather than parts of the compiler because they need what a wasm
 * build of `src/` is refused, and the compiler links each for the machine it
 * runs on the first time it is needed. The source goes in a directory named
 * for its hash and this version, which the caller may also use for scratch
 * files, since the cache root is private to this user. `what` names it in the
 * internal error a source that does not compile is.
 */
const cachedTool = (
  pkg: PackageSearch,
  name: string,
  source: string,
  what: string,
  json: boolean
): CachedTool => {
  const tool = new CachedTool()
  const cacheRoot = runCacheRoot()
  if (cacheRoot.length === 0) {
    return toolFailed(
      tool,
      `${name}: no directory to keep the binary in: set HOME or XDG_CACHE_HOME to an absolute path`,
      json
    )
  }
  if (refuseCacheRoot(cacheRoot, json) || !makePrivateRoot(cacheRoot, json)) {
    tool.status = 3
    return tool
  }
  tool.dir = `${cacheRoot}/${name}-${sha256Hex(`${VERSION}\n${source}`)}`
  const file = `${tool.dir}/${name}.ts`
  if (!makeDirectory(tool.dir)) {
    return toolFailed(tool, `${name}: cannot create ${tool.dir}`, json)
  }
  const written = readFileSync(file)
  if (written.isErr() || written.value !== source) {
    // Beside it and renamed over it, so a run compiling it at the same time never reads half a file.
    const temp = `${file}.${wallClockNanos()}.tmp`
    if (writeFileSync(temp, source, 0o600).isErr() || renameSync(temp, file).isErr()) {
      unlinkSync(temp).isOk()
      return toolFailed(tool, `${name}: cannot write ${file}`, json)
    }
  }
  const opts = new Options()
  opts.packageRoot = pkg.library
  opts.link = `${CLI} run`
  opts.profile = "debug"
  // The compiler's own program, not the user's: like `src/`, which the
  // repository builds with the flag that relaxes the scope, it is not held to
  // no panic, and a user could not change it if it were refused.
  opts.denyPanics = false
  const compilation = new Compilation(opts)
  if (!compilation.loadAll([file], false) || !compilation.check()) {
    report(compilation, json)
    tool.status = internalErrorFor(`${what} did not compile`, json)
    return tool
  }
  const emitted = compilation.emit()
  // The compiler's own tools are std code, so the only link they can carry
  // is std/sqlite.ts's.
  const links = new LinkSet()
  links.sqlite = anyCallsSqlite(emitted)
  const built = cachedBinary(
    emitted,
    pkg,
    `${CLI}-${name}`,
    "debug",
    "",
    false,
    false,
    false,
    false,
    links,
    json
  )
  tool.binary = built.binary
  tool.entry = built.entry
  tool.status = built.status
  return tool
}

/**
 * `nish run --watch <file.ts> [args ...]`: builds the supervisor (`src/driver/watch.ts`)
 * into the run cache and runs it, handing it this line as the build command
 * each rebuild runs — the same flags and file, `--watch` swapped for
 * `--watch-build=<state>` — and the program's arguments. The supervisor's
 * status is this one's.
 *
 * The supervisor is told this process's pid, and stops when it is gone: a
 * Ctrl-C reaches both, but a hangup or a kill of this one alone has to stop
 * the program it started too.
 */
const runWatch = (pkg: PackageSearch, entry: string, argsFrom: i32, json: boolean): i32 => {
  const self = selfPath()
  if (self.length === 0) {
    reportToolchainFailure(`run: cannot find the compiler (${process.argv[0]}) to rebuild with`, json)
    return 3
  }
  const tool = cachedTool(pkg, "watch", WATCH_SUPERVISOR_SOURCE, "the watch supervisor", json)
  if (tool.status !== 0) {
    return tool.status
  }
  const dir = tool.dir
  const driver = `${dir}/driver-${hexOfI64(monotonicNanos(), 16)}`
  spawnSyncTo(["sh", "-c", "echo $PPID"], driver, "/dev/null")
  const pidRead = readFileSync(driver)
  const pid = pidRead.isErr() ? "" : splitByte(pidRead.value, 10)[0]
  if (pid.length === 0 || parseInt(pid) <= 1) {
    reportToolchainFailure(
      "run: cannot find this process's id to watch it with (sh -c 'echo $PPID' failed)",
      json
    )
    return 3
  }
  const state = `${driver}.state`
  const build: string[] = [self, "run"]
  for (let i = 2; i < argsFrom - 1; i++) {
    if (process.argv[i] !== "--watch") {
      build.push(process.argv[i])
    }
  }
  build.push(`--watch-build=${state}`)
  build.push(entry)
  const argv: string[] = [tool.binary, pid, state, entry, `${build.length}`]
  for (const word of build) {
    argv.push(word)
  }
  for (let i = argsFrom; i < process.argv.length; i++) {
    argv.push(process.argv[i])
  }
  const status = spawnSync(argv)
  spawnSync(["rm", "-f", "--", driver, state])
  if (status < 0) {
    reportToolchainFailure(
      `run: could not start ${tool.binary}; remove ${tool.entry} to build it again`,
      json
    )
    return 3
  }
  return status
}

/**
 * Reports and answers true when the cache root is not a directory this user
 * owns, or when its group or every user can write it (docs/security/cli.md,
 * CLI-7). CLI-4's `chmod 700` covers every root a miss makes, but a hit runs
 * no `chmod`, so a root another user made at this user's cache path — which
 * needs only a parent they can write — and filled with a key and a binary
 * would have its binary started. The question is one probe (`distrustOf`),
 * so a hit is the probe, a read and a spawn of the binary. A root that is not
 * there yet is no answer, and the miss that makes it asks again.
 *
 * Unlike the package root, root does not own this user's cache, and a root
 * its group can write is refused: a run never makes one, so it is a root from
 * before CLI-4 or one somebody else changed, and either way an entry in it may
 * not be this user's.
 */
const refuseCacheRoot = (cacheRoot: string, json: boolean): boolean => {
  const distrust = distrustOf(cacheRoot, false, true)
  if (distrust.length === 0) {
    return false
  }
  reportToolchainFailure(
    `run: refusing the cache root ${cacheRoot}, which ${distrust}; remove it, and the next run makes it again`,
    json
  )
  return true
}

/**
 * Makes the cache root, if it is not there, private to this user, and answers
 * whether it is: `buildIntoCache`'s first step, and a watch's before it writes
 * its supervisor's source there.
 */
const makePrivateRoot = (cacheRoot: string, json: boolean): boolean => {
  if (!makeDirectory(cacheRoot)) {
    reportToolchainFailure(`run: cannot create ${cacheRoot}`, json)
    return false
  }
  const privateRoot: string[] = ["chmod", "700", cacheRoot]
  if (spawnSyncTo(privateRoot, "/dev/null", "/dev/null") !== 0) {
    reportToolchainFailure(`run: cannot make ${cacheRoot} private to this user (chmod 700 failed)`, json)
    return false
  }
  // Again, now that the root is there: one made by someone else after the
  // caller looked is refused here, and `chmod` succeeds for root on any.
  return !refuseCacheRoot(cacheRoot, json)
}

/**
 * `makePrivateRoot` for a caller that does without the directory when it
 * cannot be had, so nothing is reported. `chmod` succeeds for root on any
 * directory, so the owner is asked after it as the run cache asks it (CLI-7):
 * a root another user made, or a link at its path, is not this user's, and
 * nothing in it is used.
 */
const quietPrivateRoot = (root: string): boolean => {
  if (!makeDirectory(root)) {
    return false
  }
  const chmod: string[] = ["chmod", "700", root]
  return spawnSyncTo(chmod, "/dev/null", "/dev/null") === 0 && distrustOf(root, false, true).length === 0
}

/**
 * One cache miss: the IR written and linked in a scratch directory of the
 * entry's own, and the binary moved into place with `mv`, which is one
 * `rename` inside a directory. Two runs that miss on the same program at once
 * therefore never write the file the other is linking or starting, and
 * whichever renames last leaves the same bytes behind. The scratch directory
 * goes either way, and a failed link is reported by `linkProgram` in its own
 * words, since that is the failure it is.
 *
 * The cache root is made `0700` first, by `chmod` since the language has no
 * call for it: `mkdirSync` makes it with the umask's mode, which commonly lets
 * every user on the machine read each key — the program's whole IR, string
 * literals included — and its binary. A root `chmod` cannot change is one this
 * user does not own, and a binary is never kept in it (docs/security/cli.md,
 * CLI-4). It is done on a miss and not on every run, because a hit has to
 * stay a read and a spawn, and every entry is made on a miss.
 *
 * Whatever key the entry holds is emptied before the new binary is moved in.
 * The entry's name is a SHA-256 of the key (CLI-8), so no other key is
 * expected to name it; but an entry left by a compiler that named entries
 * otherwise, or edited by hand, can hold one, and a run that stopped between
 * the `mv` and the caller's write of the new key would then leave the old key
 * beside a binary that is not its program (CLI-5). An empty key never equals
 * one, because every key starts with the compiler's name.
 */
const buildIntoCache = (
  emitted: EmittedModule[],
  pkg: PackageSearch,
  cacheRoot: string,
  cacheEntry: string,
  keyFile: string,
  name: string,
  profile: string,
  cpu: string,
  debugInfo: boolean,
  threads: boolean,
  debugArena: boolean,
  arenaRange: boolean,
  links: LinkSet,
  sqliteLines: string,
  json: boolean
): i32 => {
  const problem = missingToolchain("run")
  if (problem.length > 0) {
    reportToolchainFailure(problem, json)
    return 3
  }
  if (!makePrivateRoot(cacheRoot, json)) {
    return 3
  }
  const work = makeScratchDirectory(cacheEntry)
  if (work.length === 0) {
    console.error(`run: cannot create a scratch directory in ${cacheEntry}`)
    return 1
  }
  const outputs: string[] = []
  const irs: string[] = []
  for (const module of emitted) {
    const file = `${work}/${module.stem}.ll`
    writeTextFile(file, module.ir)
    outputs.push(file)
    irs.push(module.ir)
  }
  const built = `${work}/${name}`
  let status = linkProgram(
    outputs,
    irs,
    pkg,
    built,
    profile,
    cpu,
    debugInfo,
    threads,
    debugArena,
    arenaRange,
    nativeLink(),
    links,
    sqliteLines,
    [],
    0,
    "",
    "",
    json,
    true
  )
  if (status === 0) {
    writeTextFile(keyFile, "")
    const move: string[] = ["mv", "-f", "--", built, `${cacheEntry}/${name}`]
    if (spawnSync(move) !== 0) {
      reportToolchainFailure(`run: could not move the binary into ${cacheEntry}`, json)
      status = 3
    }
  }
  const clean: string[] = ["rm", "-rf", "--", work]
  spawnSync(clean)
  return status
}

/**
 * `--link`: hand the emitted IR and `runtime/runtime.c` to
 * `scripts/build.sh`, which is the same script stage0's `src/index.ts` spawns and the
 * only place either compiler knows what `uname` says or what `-O3 -flto` is
 * spelled on this platform. Answers the process exit code.
 *
 * The script's own stdout — one `<exe>: <n> bytes (<profile>)` line — is sent
 * to `/dev/null` and re-emitted here with stage0's `linked ` prefix, from the
 * size of the file it just wrote, so both compilers print the same line on the
 * same stream. Its stderr is inherited, so a clang diagnostic reaches the
 * caller as it happens rather than after the link has finished. `quiet` drops
 * that line for `run`, whose stderr belongs to the program it is about to
 * start.
 *
 * `irs` is the IR of each of `outputs`, in their order, when the caller wants
 * the module cache (`nish run`, and a debug `--link`), and empty otherwise;
 * see `stageModules`.
 * `pgo` is `--pgo-generate`, or `--pgo-use` and the profile's real path, for
 * build.sh, or empty; `nish run` refuses both flags, so it passes none.
 * `memories` is the compile's `--memories` (1 or 2), or 0 for none: build.sh
 * then picks the profile's default.
 * `lib` is the `--lib` kind and `libExports` the file naming what it exports,
 * or both empty for an executable.
 */
const linkProgram = (
  outputs: string[],
  irs: string[],
  pkg: PackageSearch,
  link: string,
  profile: string,
  cpu: string,
  debugInfo: boolean,
  threads: boolean,
  debugArena: boolean,
  arenaRange: boolean,
  cross: CrossLink,
  links: LinkSet,
  sqliteLines: string,
  pgo: string[],
  memories: i32,
  lib: string,
  libExports: string,
  json: boolean,
  quiet: boolean
): i32 => {
  const root = pkg.root
  if (root.length === 0) {
    reportToolchainFailure(
      `--link: cannot find scripts/build.sh (${pkg.where()}); run the compiler from a checkout or an installed package`,
      json
    )
    return 3
  }
  if (!makeDirectoryFor(link)) {
    return 1
  }
  const script = `${root}/scripts/build.sh`
  // A profile-guided link takes nothing from the cache and adds nothing to
  // it (docs/security/cli.md, CLI-13): the runtime and SQLite entries are
  // keyed without the profile, so an instrumented object would be handed to
  // a plain link, and build.sh refuses `--pgo-*` beside cached objects. Every
  // unit is compiled for this link alone, profile and all. The module cache
  // is the debug recipe's, which takes no profile. A library's units are
  // position-independent and joined into one object, so none of them is a
  // cached one either.
  const cached =
    pgo.length > 0 || lib.length > 0
      ? new CachedObjects("", "", "")
      : cachedRuntime(
          root,
          quiet ? [] : outputs,
          profile,
          cpu,
          debugInfo,
          threads,
          debugArena,
          arenaRange,
          cross,
          links.sqlite,
          sqliteLines,
          json
        )
  if (cached === null) {
    return 3
  }
  const runtime = cached.runtime
  // `bash -c 'exec "$@" >/dev/null' <argv0> bash <script> ...` runs the script
  // with its stdout dropped and nothing else changed; `$0` is the name the
  // shell would use in its own errors.
  const argv: string[] = []
  argv.push("bash")
  argv.push("-c")
  argv.push('exec "$@" >/dev/null')
  argv.push("nish")
  argv.push("bash")
  argv.push(script)
  for (const file of outputs) {
    argv.push(file)
  }
  if (runtime.length > 0) {
    argv.push("--runtime-from")
    argv.push(runtime)
  } else {
    argv.push(`${root}/runtime/runtime.c`)
  }
  // The module cache takes build.sh's `--module-objects`, which only a link
  // against the cached runtime has, and only the debug recipe uses it.
  let staged: StagedModules | null = null
  if (profile === "debug" && runtime.length > 0 && irs.length > 0 && irs.length === outputs.length) {
    staged = stageModules(outputs, irs, cached.key)
  }
  if (staged !== null) {
    argv.push("--module-objects")
    argv.push(staged.dir)
  }
  if (cached.sqlite.length > 0) {
    argv.push("--sqlite-from")
    argv.push(cached.sqlite)
  }
  pushAll(argv, linkArguments(links))
  argv.push("-o")
  argv.push(link)
  pushRecipeFlags(argv, profile, cpu, debugInfo, threads, debugArena, arenaRange, cross)
  // WP59 S3: a `--memories` the compile took goes to the link too, so a
  // one-shot `--link` lays the module out as its IR was emitted for.
  if (memories > 0) {
    argv.push("--memories")
    argv.push(`${memories}`)
  }
  for (const flag of pgo) {
    argv.push(flag)
  }
  if (lib.length > 0) {
    argv.push("--lib")
    argv.push(lib)
    argv.push("--lib-exports")
    argv.push(libExports)
  }
  const status = spawnSync(argv)
  // The objects build.sh compiled go into their entries, and the staging
  // directory goes either way: it holds nothing the caller asked for.
  if (staged !== null) {
    if (status === 0) {
      keepModules(staged)
    }
    const clean: string[] = ["rm", "-rf", "--", staged.dir]
    spawnSyncTo(clean, "/dev/null", "/dev/null")
  }
  if (status !== 0) {
    const why = status < 0 ? "could not run bash" : `exit ${status}`
    // An instrumented link needs compiler-rt's profile runtime, which
    // Ubuntu packages apart from clang; the failure may be another one, so
    // the hint is conditional.
    const hint =
      pgo.length > 0 && pgo[0] === "--pgo-generate"
        ? "; if the error names libclang_rt.profile, the instrumented link needs compiler-rt's profile runtime, which Ubuntu installs with libclang-rt-18-dev"
        : ""
    reportToolchainFailure(
      `--link: ${script} failed (${why}); the IR is in ${outputs.join(", ")}${hint}`,
      json
    )
    return 3
  }
  if (quiet) {
    return 0
  }
  const binary = readFileSync(link)
  if (binary.isOk()) {
    console.error(`linked ${link}: ${binary.value.length} bytes (${profile})`)
  }
  return 0
}

/**
 * Whether a program has a compact class, a class whose references are 32-bit
 * offsets into the arena's reserved range (WP48, docs/wp48-ref32-classes.md
 * §3.1), so its binary must link the range runtime (`--arena-range`). Stage 1
 * ships that runtime; stage 2's `Compilation.emit` sets `compactLinks` when a module
 * declares one on a target that compresses (not wasm32, not an ASAN build).
 */
const hasCompactClass = (compilation: Compilation): boolean => compilation.opts.compactLinks

/**
 * What a `--link` is built for, beyond the profile: the triple and sysroot
 * `scripts/build.sh` takes for a cross link (WP78), both empty for a link
 * for this machine, and the refusal when the link cannot be built here. A
 * macOS triple has no sysroot: build.sh asks `xcrun` for the SDK. An Android
 * one's is the NDK, which holds its compiler as well as its libc.
 */
class CrossLink {
  triple: string
  sysroot: string
  /** Why the link cannot be built on this host; empty when it can. */
  problem: string
  constructor(triple: string, sysroot: string, problem: string) {
    this.triple = triple
    this.sysroot = sysroot
    this.problem = problem
  }
}

/** Where Debian's and Ubuntu's mingw-w64 keeps its headers, under the `/usr` root. */
const MINGW_HEADERS: string = "/usr/x86_64-w64-mingw32/include"

/** Where an NDK for Linux keeps its clang, under the NDK's directory. */
const NDK_CLANG: string = "toolchains/llvm/prebuilt/linux-x86_64/bin/clang"

/** The C compiler a link for `cross` runs: the NDK's own for Android, `cCompiler`'s otherwise. */
const crossCompiler = (cross: CrossLink): string =>
  isAndroidTriple(cross.triple) ? `${cross.sysroot}/${NDK_CLANG}` : cCompiler()

/**
 * The link `--link --target` asks for on Android (WP120 S1): against the NDK
 * `ANDROID_NDK_HOME` names, or else the one `scripts/fetch-android.sh` put in
 * the package's `build/android/ndk`. The NDK brings its own clang and lld, so
 * neither is asked for on PATH.
 */
const androidLink = (target: string): CrossLink => {
  let place = getenv("ANDROID_NDK_HOME") ?? ""
  let why = ""
  if (place.length === 0) {
    const pkg = findPackage()
    if (pkg.root.length > 0) {
      place = `${pkg.root}/build/android/ndk`
    } else {
      why = `ANDROID_NDK_HOME is not set, and there is no package root to look for a fetched one in (${pkg.where()})`
    }
  }
  if (why.length === 0) {
    why = `${place} holds no ${NDK_CLANG}`
  }
  // Absolute, as every sysroot is: build.sh compiles from inside `runtime/`.
  const ndk = realPath(place)
  if (ndk === null || realPath(`${ndk}/${NDK_CLANG}`) === null) {
    return new CrossLink(
      "",
      "",
      `--link --target ${target} needs the Android NDK: set ANDROID_NDK_HOME to its directory, or, in a checkout of nish, fetch it with \`sh scripts/fetch-android.sh --accept-licenses\`, which accepts Google's licence; ${why}`
    )
  }
  return new CrossLink(target, ndk, "")
}

/** A link for this machine: no triple, no sysroot, nothing refused. */
const nativeLink = (): CrossLink => new CrossLink("", "", "")

/**
 * The cross link `--link` with `--target` asks for. A link for this machine,
 * for wasm32, or under `--profile wasi` is native: none of them takes a
 * sysroot. A macOS binary, for either architecture (WP78 S2), is linked on
 * macOS against its SDK, never from Linux; a Linux one is not yet linked from
 * macOS. Linux to the other Linux architecture needs `NISH_SYSROOT` and
 * `ld.lld`, and is refused without either rather than left to fail in build.sh.
 * A Windows one links on Linux against mingw-w64, `/usr` unless `NISH_SYSROOT`
 * names another root (WP79 S2). An Android one links on Linux with the NDK
 * (`androidLink`).
 */
const crossLinkFor = (link: string, profile: string, target: string): CrossLink => {
  const host = resolveTarget("host")
  const hostTriple = host === null ? "" : host.triple
  if (link.length === 0 || target.length === 0 || target === hostTriple) {
    return nativeLink()
  }
  if (profile === "wasi" || target.startsWith("wasm")) {
    return nativeLink()
  }
  if (target.indexOf("-apple-darwin") >= 0) {
    if (hostTriple.indexOf("-apple-darwin") >= 0) {
      return new CrossLink(target, "", "")
    }
    return new CrossLink(
      "",
      "",
      `--link --target ${target}: a macOS binary is linked on macOS, against its SDK; build it there, or drop --link to write only the IR. A GitHub Actions macOS runner can build it: https://nishlang.com/using-nish/releasing-binaries`
    )
  }
  const windows = target === WINDOWS_TRIPLE
  const android = isAndroidTriple(target)
  if (hostTriple.indexOf("-linux-") < 0) {
    let what = "a Linux binary is not yet linked on this host"
    if (windows) {
      what = "a Windows binary is linked on Linux, with mingw-w64"
    } else if (android) {
      what = "an Android binary is linked on Linux, with the NDK"
    }
    return new CrossLink(
      "",
      "",
      `--link --target ${target}: ${what}; build it on Linux, or drop --link to write only the IR`
    )
  }
  if (android) {
    return androidLink(target)
  }
  // WP79 S2: a Windows binary links against mingw-w64, whose root on Debian
  // and Ubuntu is \`/usr\`; that is the default when it holds mingw-w64's
  // headers, so the common install needs no variable.
  let sysroot = getenv("NISH_SYSROOT")
  if (windows && (sysroot === null || sysroot.length === 0) && isDirectorySync(MINGW_HEADERS)) {
    sysroot = "/usr"
  }
  const needs = windows
    ? `--link --target ${target} needs mingw-w64: install gcc-mingw-w64-x86-64 (Debian, Ubuntu), or set NISH_SYSROOT to the root holding x86_64-w64-mingw32/include`
    : `--link --target ${target} needs NISH_SYSROOT, the directory holding that triple's glibc and its headers: \`/\` on Debian and Ubuntu with the target's libc6-dev cross package installed`
  if (sysroot === null || sysroot.length === 0) {
    return new CrossLink("", "", needs)
  }
  // build.sh compiles the runtime and SQLite from inside `runtime/`, so a
  // relative sysroot would name another directory there: it is made absolute
  // here, once, and the cache keys hold the same path the compiles read.
  const real = realPath(sysroot)
  if (real === null || !isDirectorySync(real)) {
    return new CrossLink("", "", `${needs}; ${sysroot} is not a directory`)
  }
  if (programOnPath("ld.lld").length === 0) {
    return new CrossLink(
      "",
      "",
      `--link --target ${target} links with lld, and ld.lld is not on PATH; install lld`
    )
  }
  return new CrossLink(target, real, "")
}

/**
 * The flags that pick `scripts/build.sh`'s recipe, the same for the link and
 * for the runtime it compiles alone.
 */
const pushRecipeFlags = (
  argv: string[],
  profile: string,
  cpu: string,
  debugInfo: boolean,
  threads: boolean,
  debugArena: boolean,
  arenaRange: boolean,
  cross: CrossLink
): void => {
  argv.push("--profile")
  argv.push(profile)
  // `--cpu` reaches every unit build.sh compiles, the program's and the
  // runtime's, so the two halves of a binary are built for one level.
  if (cpu.length > 0) {
    argv.push("--cpu")
    argv.push(cpu)
  }
  // `-g` is passed on so runtime.c gets debug info too and build.sh does not
  // strip the binary, which is what keeps the DWARF the IR already carries.
  if (debugInfo) {
    argv.push("-g")
  }
  // `--threads` likewise: it compiles runtime.c with -DNISH_THREADS, which is
  // what makes its `nish_arena` thread-local. The two halves cannot disagree
  // silently — ELF refuses a non-TLS reference to a TLS definition — so a
  // mismatch is a link error rather than a program with two arenas.
  if (threads) {
    argv.push("--threads")
  }
  // `--debug-arena` changes only the runtime, which build.sh compiles with
  // -DNISH_ARENA_DEBUG: the IR is the same either way.
  if (debugArena) {
    argv.push("--debug-arena")
  }
  // `--arena-range` likewise changes only the runtime: -DNISH_ARENA_RANGE
  // carves its chunks from the compact-class range (WP48), which a program
  // with a compact class needs. `hasCompactClass` decides it.
  if (arenaRange) {
    argv.push("--arena-range")
  }
  // A cross link's triple and sysroot reach every compile and the link, so
  // the runtime and SQLite objects are built for the machine the program is.
  if (cross.triple.length > 0) {
    argv.push("--target")
    argv.push(cross.triple)
    if (cross.sysroot.length > 0) {
      argv.push("--sysroot")
      argv.push(cross.sysroot)
    }
  }
}

/**
 * The entries a link takes from the runtime cache: the runtime's, and the
 * compiled `runtime/sqlite/` for a program that calls SQLite. Either is empty
 * when the link compiles those units itself.
 */
class CachedObjects {
  runtime: string
  sqlite: string
  /** The runtime entry's key, which the module cache keys its recipe on; empty with no entry. */
  key: string
  constructor(runtime: string, sqlite: string, key: string) {
    this.runtime = runtime
    this.sqlite = sqlite
    this.key = key
  }
}

/** `NISH_SQLITE_CFLAGS`, which adds to SQLite's options; empty when unset. */
const sqliteCflags = (): string => {
  const flags = getenv("NISH_SQLITE_CFLAGS")
  return flags ?? ""
}

/**
 * The runtime cache: the directories holding the runtime compiled for this
 * recipe and, when `sqlite` says the program calls it, `runtime/sqlite/`
 * compiled for it (keyed on `sqliteLines`, the run key's `sqliteFingerprint`,
 * or on one computed here when that is empty), each compiled into its entry first when no link has needed
 * it before. Nearly all of a link was the runtime's translation units,
 * compiled again on every one; an entry is compiled once per key
 * (`runtimeCacheKey`) and every later link only compiles the program. A
 * directory is empty when the link should compile those units itself, as it
 * always did: the wasi profile, which the cache does not take, and a cache
 * root that is not there or cannot be made private, so a `--link` that works without the cache works without it, and an
 * entry the compile left nothing to fill. SQLite's entry is apart from the
 * runtime's (`sqliteCacheKey`), so the nine objects every link reads are not
 * compiled again when it changes. Null when either did not compile,
 * which is reported here as the link's failure, naming the IR in `outputs`:
 * empty under `run`, whose IR is in a scratch directory that is about to go.
 *
 * The root is made `0700` and its owner and mode checked on every link, hit
 * or miss, as the run cache's are (docs/security/cli.md, CLI-4, CLI-7 and
 * CLI-11), because a hit links whatever objects stand beside a matching key.
 * Every link also writes one file of its own into the root before it can look
 * anything up: the key holds what `cc --version` prints, the language reads a
 * process's output only through `spawnSyncTo` into a file, so that output goes
 * to `<root>/tmp-<hex>-<attempt>.cc`, a name created exclusively so two links
 * never share it, is read back, and the file is removed.
 *
 * A hit is the stored key equal to this one, byte for byte (CLI-8). A miss
 * compiles into a scratch directory of the entry's own, empties the entry's
 * key, moves the twenty objects in with one `mv` -- a `rename` each, inside one
 * directory -- and writes the key last, so a key on disk always stands beside
 * twenty whole objects of its own recipe (CLI-5). Two misses at once each compile
 * their own and move them over the other's; both sets are the same recipe's,
 * and an object is only ever replaced whole, so a link that reads one while
 * another lands reads a whole object either way.
 */
const cachedRuntime = (
  root: string,
  outputs: string[],
  profile: string,
  cpu: string,
  debugInfo: boolean,
  threads: boolean,
  debugArena: boolean,
  arenaRange: boolean,
  cross: CrossLink,
  sqlite: boolean,
  sqliteLines: string,
  json: boolean
): CachedObjects | null => {
  const none = new CachedObjects("", "", "")
  const cacheRoot = runtimeCacheRoot()
  if (!(profile === "debug" || profile === "speed" || profile === "size") || cacheRoot.length === 0) {
    return none
  }
  if (!quietPrivateRoot(cacheRoot)) {
    return none
  }
  const cc = crossCompiler(cross)
  const probe = makeScratchFile(cacheRoot, ".cc")
  if (probe.length === 0) {
    return none
  }
  const ask: string[] = [cc, "--version"]
  const answered = spawnSyncTo(ask, probe, "/dev/null")
  const versionRead = readFileSync(probe)
  const forget: string[] = ["rm", "-f", "--", probe]
  spawnSync(forget)
  const runtimeDir = realPath(`${root}/runtime`)
  if (answered !== 0 || versionRead.isErr() || runtimeDir === null) {
    return none
  }
  const version = versionRead.value
  const key = runtimeCacheKey(
    root,
    runtimeDir,
    profile,
    cpu,
    debugInfo,
    threads,
    debugArena,
    arenaRange,
    cross.triple,
    cross.sysroot,
    cc,
    version
  )
  const recipe: string[] = [`${root}/runtime/runtime.c`, "--runtime-objects"]
  const runtime = cachedEntry(
    root,
    cacheRoot,
    key,
    recipe,
    runtimeEntryUnits(cross.triple),
    "the runtime",
    outputs,
    profile,
    cpu,
    debugInfo,
    threads,
    debugArena,
    arenaRange,
    cross,
    json
  )
  if (runtime === null) {
    return null
  }
  if (!sqlite || runtime.length === 0) {
    return new CachedObjects(runtime, "", key)
  }
  const sqliteDir = realPath(`${root}/runtime/sqlite`)
  if (sqliteDir === null) {
    return new CachedObjects(runtime, "", key)
  }
  const sqliteKey = sqliteCacheKey(
    root,
    sqliteDir,
    profile,
    cpu,
    debugInfo,
    threads,
    cross.triple,
    cross.sysroot,
    cc,
    version,
    sqliteLines.length > 0 ? sqliteLines : sqliteFingerprint(root, sqliteCflags())
  )
  const sqliteRecipe: string[] = ["--sqlite-objects"]
  const objects = cachedEntry(
    root,
    cacheRoot,
    sqliteKey,
    sqliteRecipe,
    sqliteUnits(root),
    "runtime/sqlite/",
    outputs,
    profile,
    cpu,
    debugInfo,
    threads,
    // SQLite reads no arena: its objects are the same with either arena flag.
    false,
    false,
    cross,
    json
  )
  return objects === null ? null : new CachedObjects(runtime, objects, key)
}

/**
 * What `stageModules` left for `keepModules`: the directory build.sh reads
 * and writes each module's object in, and for every module it found no entry
 * for, the object build.sh will compile there, the entry it goes to, and the
 * key that entry gets.
 */
class StagedModules {
  dir: string
  objects: string[]
  entries: string[]
  keys: string[]
  constructor(dir: string) {
    this.dir = dir
    this.objects = []
    this.entries = []
    this.keys = []
  }
}

/**
 * One module of `stageModules`: its cached object joins `copy` when its entry
 * holds this key, and otherwise its object, entry and key join `staged`, to be
 * kept once the link succeeds.
 */
const stageModule = (
  staged: StagedModules,
  copy: string[],
  cacheRoot: string,
  recipe: string,
  output: string,
  ir: string
): void => {
  const stem = basenameWithout(output, ".ll")
  const key = moduleCacheKey(recipe, stem, ir)
  const entry = `${cacheRoot}/${sha256Hex(key)}`
  const stored = readFileSync(`${entry}/key`)
  if (stored.isOk() && stored.value === key) {
    copy.push(`${entry}/${stem}.o`)
  } else {
    staged.objects.push(`${staged.dir}/${stem}.o`)
    staged.entries.push(entry)
    staged.keys.push(key)
  }
}
/**
 * The module cache's lookup (src/driver/build-cache.ts): each of `outputs` whose IR,
 * in `irs`, has an entry under this recipe (`recipe`, the runtime entry's key)
 * gets that entry's object copied as `<stem>.o` into a staging directory,
 * which `scripts/build.sh --module-objects` links as it stands; every other
 * module is compiled there by the link, and `keepModules` moves its object
 * into a new entry once the link succeeded. The outputs are one directory's
 * `<stem>.ll` files, so the stems differ.
 *
 * The staging directory is a new one inside the cache root, made private by
 * `makeScratchDirectory` and removed by `linkProgram` after the link: never
 * the directory of the `.ll` files, which under `--link` is the caller's, where
 * an object already standing as `<stem>.o` would be linked as the module's and
 * kept as its entry. Inside the root, the moves into entries stay renames.
 *
 * The root is made, `chmod 700`'d and its owner and mode checked first, as the
 * runtime cache's is on every link (docs/security/cli.md, CLI-12), because a
 * hit links whatever object stands beside a matching key. Null, and the link
 * compiles every module as it did without the cache, when the root is not
 * there and cannot be made private to this user, when the copies could not be
 * run, or when no staging directory can be made.
 */
const stageModules = (outputs: string[], irs: string[], recipe: string): StagedModules | null => {
  const cacheRoot = moduleCacheRoot()
  if (recipe.length === 0 || cacheRoot.length === 0 || !quietPrivateRoot(cacheRoot)) {
    return null
  }
  const dir = makeScratchDirectory(cacheRoot)
  if (dir.length === 0) {
    return null
  }
  const staged = new StagedModules(dir)
  // One `sh` copies every hit. An object that will not copy, as when a cache
  // cleaner took it and left its key, has its key removed and whatever part of
  // it did copy deleted: this link compiles the module, which finds no
  // object in the staging directory, and the next one keeps it again, rather
  // than a failed copy turning the cache off for good or a truncated copy
  // being linked.
  const copy: string[] = [
    "sh",
    "-c",
    'd=$1; shift; for f; do cp -f -- "$f" "$d/" 2>/dev/null || rm -f -- "$d/${f##*/}" "${f%/*}/key"; done',
    "sh",
    dir,
  ]
  let i = 0
  while (i < outputs.length && i < irs.length) {
    stageModule(staged, copy, cacheRoot, recipe, outputs[i], irs[i])
    i = i + 1
  }
  if (copy.length > 5 && spawnSyncTo(copy, "/dev/null", "/dev/null") !== 0) {
    const clean: string[] = ["rm", "-rf", "--", dir]
    spawnSyncTo(clean, "/dev/null", "/dev/null")
    return null
  }
  return staged
}

/**
 * After a link that succeeded, each object build.sh compiled for a module
 * `stageModules` found no entry for is moved into that entry: its key emptied
 * first, the object moved in by one `mv` (a `rename`, since the staging
 * directory is inside the cache root), the key written last, so a
 * key on disk always stands beside a whole object of its own (CLI-5's rule).
 * The moves are one `sh` running one `mv` each, not one spawn per module, and
 * when any fails no key is written: those entries are then misses, compiled
 * again by the next link. A key that cannot be written ends the process, as
 * the run cache's does, and so never leaves an old key beside a new object.
 */
const keepModules = (staged: StagedModules): void => {
  if (staged.objects.length === 0) {
    return
  }
  const move: string[] = [
    "sh",
    "-c",
    'while [ $# -gt 0 ]; do mv -f -- "$1" "$2" || exit 1; shift 2; done',
    "sh",
  ]
  let i = 0
  while (i < staged.objects.length) {
    const entry = staged.entries[i]
    if (!makeDirectory(entry)) {
      return
    }
    writeTextFile(`${entry}/key`, "")
    move.push(staged.objects[i])
    move.push(`${entry}/`)
    i = i + 1
  }
  if (spawnSyncTo(move, "/dev/null", "/dev/null") !== 0) {
    return
  }
  i = 0
  while (i < staged.entries.length) {
    writeTextFile(`${staged.entries[i]}/key`, staged.keys[i])
    i = i + 1
  }
}

/**
 * The entry of the runtime cache that `key` names, filled first when it holds
 * no such key: `scripts/build.sh` run with `recipe`, a scratch directory and
 * the recipe flags compiles `units` into the scratch directory, and their
 * objects are moved in. Empty when the compile left nothing to move, and null
 * when it failed, which is reported here, naming `what` did not compile.
 */
const cachedEntry = (
  root: string,
  cacheRoot: string,
  key: string,
  recipe: string[],
  units: string[],
  what: string,
  outputs: string[],
  profile: string,
  cpu: string,
  debugInfo: boolean,
  threads: boolean,
  debugArena: boolean,
  arenaRange: boolean,
  cross: CrossLink,
  json: boolean
): string | null => {
  const cacheEntry = `${cacheRoot}/${sha256Hex(key)}`
  const keyFile = `${cacheEntry}/key`
  const stored = readFileSync(keyFile)
  if (stored.isOk() && stored.value === key) {
    return cacheEntry
  }
  const work = makeScratchDirectory(cacheEntry)
  if (work.length === 0) {
    return ""
  }
  const script = `${root}/scripts/build.sh`
  const argv: string[] = ["bash", script]
  for (const arg of recipe) {
    argv.push(arg)
  }
  argv.push(work)
  pushRecipeFlags(argv, profile, cpu, debugInfo, threads, debugArena, arenaRange, cross)
  const status = spawnSync(argv)
  // A compiler that answers 0 and writes no object (`CC=true`, which turns a
  // link into a no-op) leaves nothing to move, and the entry then gets no key:
  // the link compiles the units itself, as it would with no cache at all.
  let entry = ""
  if (status !== 0) {
    const why = status < 0 ? "could not run bash" : `exit ${status}`
    const where = outputs.length > 0 ? `; the IR is in ${outputs.join(", ")}` : ""
    reportToolchainFailure(`--link: ${script} failed (${why}) compiling ${what}${where}`, json)
  } else {
    writeTextFile(keyFile, "")
    const move: string[] = ["mv", "-f", "--"]
    for (const unit of units) {
      move.push(`${work}/${unit.slice(0, unit.length - 2)}.o`)
    }
    move.push(`${cacheEntry}/`)
    if (spawnSyncTo(move, "/dev/null", "/dev/null") === 0) {
      writeTextFile(keyFile, key)
      entry = cacheEntry
    }
  }
  const clean: string[] = ["rm", "-rf", "--", work]
  spawnSync(clean)
  return status === 0 ? entry : null
}

/**
 * The functions a C sidecar will declare a prototype for, which are the ones
 * whose C names must not clash: all of them when a header is written, and
 * otherwise only those the N-API shim bridges, since it declares nothing else.
 */
const cDeclared = (compilation: Compilation, fns: ExternalFunction[]): ExternalFunction[] => {
  const opts = compilation.opts
  if (opts.emitHeader.length > 0) {
    return fns
  }
  if (opts.emitNapi.length === 0 && opts.emitNapiAsync.length === 0) {
    return []
  }
  const out: ExternalFunction[] = []
  for (const fn of fns) {
    if (napiBridges(compilation.table, fn)) {
      out.push(fn)
    }
  }
  return out
}

/**
 * The WP8 sidecars, after the IR and in stage0's order: the header, the wasm
 * declarations, the loader that implements them, then the N-API shim. Each
 * reads the same signatures the IR was emitted from, and the one whole-program
 * fixpoint they share is run once, by the caller, rather than once per
 * generator: the caller needs the list first, to ask whether it can be
 * described at all. `directives` are the lines the Rust bindings end in. Only
 * called when at least one sidecar was asked for.
 *
 * The `wrote` lines go to stderr, as stage0's do, because a single-module
 * compile that named no output has the IR itself on stdout. Each sidecar's
 * directory is made the way the IR's is; false when one could not be.
 */
const writeSidecars = (compilation: Compilation, fns: ExternalFunction[], directives: string[]): boolean => {
  const opts = compilation.opts
  if (opts.emitHeader.length > 0) {
    if (!makeDirectoryFor(opts.emitHeader)) {
      return false
    }
    writeTextFile(opts.emitHeader, generateHeader(compilation, fns, opts.emitHeader))
    console.error(`wrote ${opts.emitHeader}`)
  }
  if (opts.emitHpp.length > 0) {
    if (!makeDirectoryFor(opts.emitHpp)) {
      return false
    }
    writeTextFile(opts.emitHpp, generateHpp(compilation, fns, opts.emitHpp))
    console.error(`wrote ${opts.emitHpp}`)
  }
  if (opts.emitRust.length > 0) {
    if (!makeDirectoryFor(opts.emitRust)) {
      return false
    }
    writeTextFile(opts.emitRust, generateRust(compilation, fns, directives))
    console.error(`wrote ${opts.emitRust}`)
  }
  if (opts.emitDts.length > 0) {
    if (!makeDirectoryFor(opts.emitDts)) {
      return false
    }
    writeTextFile(opts.emitDts, generateDts(compilation, fns, opts.emitDts))
    console.error(`wrote ${opts.emitDts}`)
    const loader = wasmLoaderPath(opts.emitDts)
    writeTextFile(loader, generateWasmLoader(compilation, fns, opts.emitDts))
    console.error(`wrote ${loader}`)
  }
  if (opts.emitNapi.length > 0) {
    if (!makeDirectoryFor(opts.emitNapi)) {
      return false
    }
    writeTextFile(opts.emitNapi, generateNapiShim(compilation, fns, false))
    console.error(`wrote ${opts.emitNapi}`)
  }
  if (opts.emitNapiAsync.length > 0) {
    if (!makeDirectoryFor(opts.emitNapiAsync)) {
      return false
    }
    writeTextFile(opts.emitNapiAsync, generateNapiShim(compilation, fns, true))
    console.error(`wrote ${opts.emitNapiAsync}`)
  }
  return true
}
