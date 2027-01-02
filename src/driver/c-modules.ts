/**
 * The modules the build writes for `c:` imports (WP99 S12). A program names a C
 * library in `nish.cImports` of its `package.json` and imports `c:<name>`; the
 * loader asks this file for the module, which `nish c-import`'s generator
 * writes from the real header for the target being built.
 *
 * The module is cached in `.nish/c/<target>/` of the root package, and a cached
 * one is used only when its bytes are the bytes this compiler wrote for the same
 * inputs: every file clang read, every flag, the target, clang's version and the
 * compiler's, and the package's own C where a memory fact rests on it. That
 * record is kept in the user's private cache directory and not beside the
 * module, so a repository that ships a `.nish` directory ships nothing the
 * build believes (docs/security/c-import.md).
 */

import { CLI, C_SCHEME, VERSION } from "./branding"
import { realPath } from "./files"
import { askPkgConfig, PkgConfigFlags } from "./link-inputs"
import {
  C_IMPORT_ENTRY,
  C_IMPORT_FAILED,
  C_IMPORT_UNGRANTED,
  CImportEntry,
  CImportsManifest,
  LINK_UNGRANTED,
  LinkRequest,
  manifestLinkOutside,
} from "./manifest"
import { addFileLines, fileFingerprint, makeRulePaths, sha256Hex } from "./run-cache"
import { SourceFile } from "../diagnostics/diagnostics"
import { pushAll } from "../interop/abi"
import { dirname, joinPath } from "../support/paths"
import { StringSet } from "../support/map"
import { splitByte, StringBuilder } from "../support/strings"
import {
  CImportArgs,
  clangText,
  generateCModule,
  importCompiler,
  MemoryClaim,
  runClang,
  scratchBeside,
  takeFlag,
  unsafePath,
} from "../tools/c-import/c-import"
import { companionPath } from "../tools/c-import/companion"

/** The most bytes read of clang's list of the files it opened, or of its version. */
const LISTING_MAX: i64 = 16777216

/** The most bytes read of the LLVM IR of one C file, which is several times the size of the C. */
const SOURCE_IR_MAX: i64 = 268435456

/** What a package's C files define when they are compiled with `flags`, or clang's error. */
class DefinedForm {
  flags: string
  names: StringSet
  why: string

  constructor(flags: string) {
    this.flags = flags
    this.names = new StringSet()
    this.why = ""
  }
}

/** One package whose modules import `c:` names: its manifest's table, and what the root lets it ask for. */
export class CImportSite {
  /** The `package.json`, or `std/c-imports.json` for the library's own. */
  source: SourceFile
  /** The package's directory as the loader spelled it, and its real path. */
  dir: string
  realDir: string
  /** The package, as `PackageOwner` names it. */
  ownerName: string
  ownerDir: string
  /** A dependency as a refusal names it, or empty for the root package and the library, which grant themselves. */
  label: string
  table: CImportsManifest
  /** The package's own `nish.link`, whose include directories and defines its headers are read with. */
  link: LinkRequest
  /** What the root grants a dependency; unread when `label` is empty. */
  grant: LinkRequest
  /** The directory its modules are written in, as a path below the root package's. */
  cacheDir: string
  /** Why every import of it is refused, or empty. */
  refused: string
  /** What its C files were found to be made from (`proofOf`) and to define, which all of its imports ask. */
  proof: string
  defined: DefinedForm[]

  constructor(source: SourceFile, dir: string, realDir: string, ownerName: string, ownerDir: string) {
    this.source = source
    this.dir = dir
    this.realDir = realDir
    this.ownerName = ownerName
    this.ownerDir = ownerDir
    this.label = ""
    this.table = new CImportsManifest()
    this.link = new LinkRequest()
    this.grant = new LinkRequest()
    this.cacheDir = ""
    this.refused = ""
    this.proof = ""
    this.defined = []
  }

  /** Whether the package may name `entry` in the list `key` of its own accord or by the root's grant. */
  allows(key: string, entry: string): boolean {
    if (this.label.length === 0) {
      return true
    }
    const granted = this.grant.list(key)
    return granted !== null && granted.entries.indexOf(entry) >= 0
  }
}

/** One `c:` module the build wrote, for the link to add its libraries and its C file. */
export class CImportUse {
  site: CImportSite
  entry: CImportEntry
  /** The module's path, which is its name too. */
  path: string
  /** The C or C++ file that goes with it, or empty. */
  companion: string
  /** Every file the module is made from: the header, what it includes and the overrides. */
  files: string[]
  /** The directories, defines and standard the header was read with, which that file is compiled with too. */
  includeDirs: string[]
  defines: string[]
  std: string

  constructor(site: CImportSite, entry: CImportEntry, path: string) {
    this.site = site
    this.entry = entry
    this.path = path
    this.companion = ""
    this.files = []
    this.includeDirs = []
    this.defines = []
    this.std = ""
  }
}

/** Where and for what the modules of one compilation are written. */
export class CModulePlace {
  /** The root package's directory as spelled, which every cache directory is below. */
  rootDir: string
  /** `--target` as given, or `host`, and its triple. */
  target: string
  triple: string
  /** The private directory the records are kept in, or empty for none: then every module is written anew. */
  recordRoot: string

  constructor(rootDir: string, target: string, triple: string, recordRoot: string) {
    this.rootDir = rootDir
    this.target = target
    this.triple = triple
    this.recordRoot = recordRoot
  }
}

/** Where the modules of the package filed under `part` (empty for the root) are written, as a path below the root package's directory. */
export const cModuleDir = (target: string, part: string): string => joinPath([".nish", "c", target, part])

/**
 * Makes `below`, a directory under the package's, and each one above it, and
 * answers why it cannot. Each has to be a real directory: a repository that
 * ships `.nish` as a symbolic link would otherwise choose where the build
 * writes.
 */
const makeDirsBelow = (rootDir: string, realRoot: string, below: string): string => {
  const above = dirname(below)
  if (above !== "." && above.length < below.length) {
    const why = makeDirsBelow(rootDir, realRoot, above)
    if (why.length > 0) {
      return why
    }
  }
  const spelled = joinPath([rootDir, below])
  // One that is there already is an error here and the directory wanted below.
  const made = mkdirSyncMode(spelled, 493)
  const real = realPath(spelled)
  if (real === null || (made.isErr() && !isDirectorySync(real))) {
    return `the directory ${spelled} cannot be made`
  }
  return real === joinPath([realRoot, below])
    ? ""
    : `${spelled} is a symbolic link, and the build writes only inside the package`
}

/** Makes the cache directory `dir`, a path below the root package's, and answers why it cannot. */
const makeCacheDir = (rootDir: string, dir: string): string => {
  const root = realPath(rootDir)
  if (root === null) {
    return `the directory ${rootDir} cannot be read`
  }
  return makeDirsBelow(rootDir, root, dir)
}

/** Whether the real path `path` is `dir` or below it. */
const insideOf = (path: string, dir: string): boolean => path === dir || path.startsWith(`${dir}/`)

/** The entries of the list `key` of `request`, which is empty for a key it does not read. */
const entriesOf = (request: LinkRequest, key: string): string[] => {
  const none: string[] = []
  const list = request.list(key)
  return list === null ? none : list.entries
}

/** `dir` of an `includeDirs` list as its real path, or null when it is no directory the package may name. */
const includeDirectory = (site: CImportSite, dir: string): string | null => {
  const real = realPath(dir.startsWith("/") ? dir : joinPath([site.dir, dir]))
  if (real === null || !isDirectorySync(real)) {
    return null
  }
  return manifestLinkOutside(dir) || insideOf(real, site.realDir) ? real : null
}

/** The file `name` of the package, as a real path inside it, or null. */
const packageFile = (site: CImportSite, name: string): string | null => {
  const real = realPath(joinPath([site.dir, name]))
  return real !== null && insideOf(real, site.realDir) ? real : null
}

/**
 * What the root package has not granted of `entry`, as the whole refusal, or
 * empty. It is asked before anything is run: neither clang nor pkg-config sees
 * a dependency's flags the root did not agree to.
 */
const cImportUngranted = (site: CImportSite, entry: CImportEntry): string => {
  if (site.label.length === 0) {
    return ""
  }
  const scheme = `${C_SCHEME}${entry.name}`
  if (site.grant.cImports.entries.indexOf(entry.name) < 0) {
    return `the dependency ${site.label} imports the C module \`${scheme}\`${C_IMPORT_UNGRANTED}`
  }
  for (const name of entriesOf(entry.asked, "pkgConfig")) {
    if (!site.allows("pkgConfig", name)) {
      return `the dependency ${site.label} asks pkg-config for \`${name}\` for \`${scheme}\`${LINK_UNGRANTED}`
    }
  }
  for (const name of entriesOf(entry.asked, "libraries")) {
    if (!site.allows("libraries", name)) {
      return `the dependency ${site.label} links the C library \`${name}\` for \`${scheme}\`${LINK_UNGRANTED}`
    }
  }
  for (const dir of entriesOf(entry.asked, "includeDirs")) {
    if (manifestLinkOutside(dir) && !site.allows("includeDirs", dir)) {
      return `the dependency ${site.label} looks for headers in \`${dir}\` for \`${scheme}\`${LINK_UNGRANTED}`
    }
  }
  return ""
}

/** Why `path` cannot be written in the module or given to clang, or empty. */
const pathProblem = (path: string): string =>
  unsafePath(path)
    ? `the path ${path} holds a quote, a backslash, a comment delimiter or a byte that is not printable ASCII${C_IMPORT_FAILED}`
    : ""

/** Stores one flag in `args` the way `nish c-import` does, and answers why it cannot be. */
const addFlag = (args: CImportArgs, flag: string, value: string): string => {
  const unsafe = flag === "-D" ? "" : pathProblem(value)
  if (unsafe.length > 0) {
    return unsafe
  }
  const why = takeFlag(args, flag, value)
  return why.length === 0 ? "" : `${why}${C_IMPORT_ENTRY}`
}

/** `addFlag` for each of `values`, up to the first refusal. */
const addFlags = (args: CImportArgs, flag: string, values: string[]): string => {
  for (const value of values) {
    const why = addFlag(args, flag, value)
    if (why.length > 0) {
      return why
    }
  }
  return ""
}

/** The include directories and defines of the package's `nish.link`, which its C files are compiled with, into `args`. */
const addLinkFlags = (args: CImportArgs, site: CImportSite): string => {
  for (const dir of entriesOf(site.link, "includeDirs")) {
    // One the root did not grant, or that is missing, is the link's to refuse.
    const real = includeDirectory(site, dir)
    const mine = !manifestLinkOutside(dir) || site.allows("includeDirs", dir)
    if (real !== null && mine && args.includeDirs.indexOf(real) < 0) {
      const why = addFlag(args, "-I", real)
      if (why.length > 0) {
        return `the package's \`nish.link\` has an include directory the build cannot use: ${why}`
      }
    }
  }
  for (const define of entriesOf(site.link, "defines")) {
    const why = takeFlag(args, "-D", define)
    if (why.length > 0) {
      return `${why}, and the headers of \`nish.cImports\` are read with the \`defines\` of the package's \`nish.link\`${C_IMPORT_FAILED}`
    }
  }
  return ""
}

/**
 * The include directories, defines and standard the header is read with, into
 * `args`: the package's own `nish.link` first, as its C files are compiled with
 * them, then the entry's, then what pkg-config answers.
 */
const addReadFlags = (
  args: CImportArgs,
  site: CImportSite,
  entry: CImportEntry,
  answer: PkgConfigFlags
): string => {
  const shared = addLinkFlags(args, site)
  if (shared.length > 0) {
    return shared
  }
  for (const dir of entriesOf(entry.asked, "includeDirs")) {
    const real = includeDirectory(site, dir)
    if (real === null) {
      return `\`${dir}\` of \`includeDirs\` is not a directory ${manifestLinkOutside(dir) ? "here" : "in the package"}${C_IMPORT_ENTRY}`
    }
    const why = args.includeDirs.indexOf(real) < 0 ? addFlag(args, "-I", real) : ""
    if (why.length > 0) {
      return why
    }
  }
  const found = answer.includeDirs.filter((dir) => isDirectorySync(dir))
  const fromPkgConfig = addFlags(args, "-I", found)
  if (fromPkgConfig.length > 0) {
    return fromPkgConfig
  }
  for (const defines of [entriesOf(entry.asked, "defines"), answer.defines]) {
    const why = addFlags(args, "-D", defines)
    if (why.length > 0) {
      return why
    }
  }
  if (entry.std.length > 0) {
    const why = addFlag(args, "--std", entry.std)
    if (why.length > 0) {
      return why
    }
  }
  return entry.cxx ? addFlag(args, "--lang", "c++") : ""
}

/** The first error in what clang printed, or its first line when it printed none. */
const firstError = (text: string): string => {
  const at = text.indexOf("error:")
  const from = at < 0 ? text : text.slice(at)
  const end = from.indexOf("\n")
  return end < 0 ? from : from.slice(0, end)
}

/** What clang said about a header before any of it was bound. */
class HeaderScan {
  /** The header's path as clang opened it. */
  header: string
  /** Every file it read, the header among them. */
  files: string[]
  problem: string

  constructor() {
    this.header = ""
    this.files = []
    this.problem = ""
  }
}

/**
 * The command of `args` up to the source file: the compiler, the target, the
 * directories, the defines and the standard. `words` are more flags.
 */
const readCommand = (args: CImportArgs, triple: string, words: string[]): string[] => {
  const argv: string[] = [importCompiler(), `--target=${triple}`]
  pushAll(argv, words)
  for (const dir of args.includeDirs) {
    argv.push("-I")
    argv.push(dir)
  }
  for (const define of args.defines) {
    argv.push("-D")
    argv.push(define)
  }
  if (args.std.length > 0) {
    argv.push(`-std=${args.std}`)
  }
  return argv
}

/**
 * Finds the header and every file it includes: clang's own include search and
 * its own list, so the key holds exactly what the module is made from. A file
 * of the package by the header's name wins over the include path.
 */
const scanHeader = (
  args: CImportArgs,
  site: CImportSite,
  entry: CImportEntry,
  triple: string,
  scratch: string
): HeaderScan => {
  const out = new HeaderScan()
  const own = packageFile(site, entry.header)
  out.problem = own === null ? "" : pathProblem(own)
  if (out.problem.length > 0) {
    return out
  }
  const stub = `${scratch}/entry.${args.cxx ? "cc" : "c"}`
  const included: string = own === null ? `<${entry.header}>` : `"${own}"`
  if (writeFileSync(stub, `#include ${included}\n`).isErr()) {
    out.problem = `${stub} cannot be written${C_IMPORT_FAILED}`
    return out
  }
  const argv = readCommand(args, triple, [])
  argv.push("-M")
  argv.push("-x")
  argv.push(args.cxx ? "c++" : "c")
  argv.push("--")
  argv.push(stub)
  const run = runClang(argv, scratch, LISTING_MAX, false)
  if (run.status === -1) {
    out.problem = `${importCompiler()} could not be started; install clang${C_IMPORT_FAILED}`
    return out
  }
  if (run.status !== 0) {
    out.problem = `clang cannot read \`${entry.header}\` (${firstError(clangText(run.err))})${C_IMPORT_FAILED}`
    return out
  }
  const none: string[] = []
  const listed = makeRulePaths(clangText(run.out)) ?? none
  // The package's file is opened by its real path, which a link's name is no part of. One the
  // include path finds is opened by its directory and the whole name, not the last part of it:
  // another header's own `sub/one.h` is no answer to `<one.h>` while a link is.
  const wanted = own ?? `/${entry.header}`
  const stubReal = realPath(stub) ?? stub
  for (const path of listed) {
    if (path !== stub && path !== stubReal) {
      out.files.push(path)
      // Clang lists files as it opens them, and it opens the one the stub includes before what that includes.
      if (out.header.length === 0 && (own === null ? path.endsWith(wanted) : path === wanted)) {
        out.header = path
      }
    }
  }
  if (out.header.length === 0) {
    out.problem = `clang's list of the files \`${entry.header}\` includes cannot be read${C_IMPORT_FAILED}`
  }
  return out
}

/**
 * The path the `include` item `item` stands for: the package's own file or
 * directory of that name, or else the one the header includes under it. Empty
 * when there is neither, which a build refuses: the list says what is bound,
 * and a name that binds nothing is a mistake.
 */
const includedPath = (site: CImportSite, item: string, files: string[]): string => {
  const name = item.endsWith("/") ? item.slice(0, item.length - 1) : item
  const own = packageFile(site, name)
  if (own !== null) {
    return own
  }
  const inner = `/${name}/`
  for (const path of files) {
    if (path.endsWith(`/${name}`)) {
      return path
    }
    let at = path.indexOf(inner)
    let last = -1
    // The innermost directory of the name: an outer one may be where the library is checked out.
    while (at >= 0) {
      last = at
      at = path.indexOf(inner, at + 1)
    }
    if (last >= 0) {
      return path.slice(0, last + inner.length - 1)
    }
  }
  return ""
}

/** The header, the paths bound beside it and the overrides file, into `args`. */
const addSources = (args: CImportArgs, site: CImportSite, entry: CImportEntry, scan: HeaderScan): string => {
  args.header = scan.header
  for (const item of entry.include.entries) {
    const path = includedPath(site, item, scan.files)
    if (path.length === 0) {
      return `\`${item}\` of \`include\` is nothing \`${entry.header}\` includes and no file of the package${C_IMPORT_ENTRY}`
    }
    const why = addFlag(args, "--include", path)
    if (why.length > 0) {
      return why
    }
  }
  if (entry.overrides.length > 0) {
    const path = packageFile(site, entry.overrides)
    if (path === null || isDirectorySync(path)) {
      return `\`${entry.overrides}\` of \`overrides\` is not a file in the package${C_IMPORT_ENTRY}`
    }
    args.overrides = path
  }
  return ""
}

/** What the module is made from, hashed: two equal keys are one module. */
const moduleKey = (
  args: CImportArgs,
  entry: CImportEntry,
  triple: string,
  scan: HeaderScan,
  answer: PkgConfigFlags,
  version: string
): string => {
  const key = new StringBuilder()
  key.add(`${CLI} ${VERSION}\n`)
  for (const word of readCommand(args, triple, [])) {
    key.add(`word ${word.length} ${word}\n`)
  }
  // `-I` says where a header is read from, not whose word it is: the same one from `includeDirs` is not trusted.
  for (const dir of answer.includeDirs) {
    key.add(`trusted ${dir.length} ${dir}\n`)
  }
  key.add(`clang ${version.length} ${version}\n`)
  key.add(`target ${args.target}\nout ${args.out.length} ${args.out}\n`)
  key.add(`header ${args.header.length} ${args.header}\nlang ${args.cxx ? "c++" : "c"}\n`)
  key.add(`repeated ${args.repeated.length} ${args.repeated}\n`)
  key.add(`name ${entry.name}\n`)
  addFileLines(key, "read", scan.files, 0)
  if (args.overrides.length > 0) {
    const overrides: string[] = [args.overrides]
    addFileLines(key, "overrides", overrides, 0)
  }
  return sha256Hex(key.toText())
}

/** The `proof` of a module that trusts no memory fact on the package's own word. */
const NO_PROOF: string = "-"

/** The record of what was written: the key, `proofOf` the package's C, and the hash of each file's text. */
const recordText = (key: string, proof: string, module: string, companion: string): string =>
  `key ${key}\nproof ${proof}\nmodule ${module}\ncompanion ${companion}\n`

/** The text of the file at `path`, or empty when it cannot be read. */
const textOf = (path: string): string => {
  const read = readFileSync(path)
  return read.isErr() ? "" : read.value
}

/** Writes `text` in `scratch` and moves it over `path`, so a build beside this one never reads half a module. */
const placeFile = (scratch: string, path: string, text: string): string => {
  const made = `${scratch}/module`
  return writeFileSync(made, text).isErr() || renameSync(made, path).isErr()
    ? `${path} cannot be written${C_IMPORT_FAILED}`
    : ""
}

/** The C and C++ files of the package's `nish.link.sources` that are there, as real paths. A missing one is the link's to refuse. */
const ownSources = (site: CImportSite): string[] => {
  const sources: string[] = []
  for (const name of entriesOf(site.link, "sources")) {
    const real = packageFile(site, name)
    if (real !== null && !isDirectorySync(real)) {
      sources.push(real)
    }
  }
  return sources
}

/** The directories clang searches for `<...>` with no `-I`, as real paths: where the system's headers are. */
const systemDirs = (triple: string, scratch: string): string[] => {
  const argv: string[] = [importCompiler(), `--target=${triple}`, "-E", "-v", "-x", "c", "/dev/null"]
  const dirs: string[] = []
  let listed = false
  for (const line of splitByte(clangText(runClang(argv, scratch, LISTING_MAX, false).err), 10)) {
    if (line.startsWith("#include <")) {
      listed = true
    } else if (!line.startsWith(" ")) {
      listed = false
    } else if (listed) {
      const end = line.endsWith("\r") ? line.length - 1 : line.length
      const real = realPath(line.slice(1, end))
      if (real !== null) {
        dirs.push(real)
      }
    }
  }
  return dirs
}

/** Whether a file that declares a function is the package's word and not the system's or a library pkg-config found. */
const ownWord = (site: CImportSite, files: string[], system: string[], found: string[]): boolean => {
  for (const file of files) {
    const real = realPath(file) ?? ""
    const trusted = system.some((dir) => insideOf(real, dir)) || found.some((dir) => insideOf(real, dir))
    if (insideOf(real, site.realDir) || !trusted) {
      return true
    }
  }
  return false
}

/**
 * Whether a define cannot put a word of its own in a system header: a bare name
 * or a whole number. `-D__wur=__attribute__((returns_nonnull))` is not one.
 */
const inertDefine = (define: string): boolean => {
  const at = define.indexOf("=")
  if (at < 0) {
    return true
  }
  for (let i = at + 1; i < define.length; i++) {
    const c = define.charCodeAt(i)
    if (c < 48 || c > 57) {
      return false
    }
  }
  return at + 1 < define.length
}

/** One set of flags, as a message quotes it and as an argument list takes it. */
class ProofForm {
  flags: string
  words: string[]

  constructor(flags: string) {
    this.flags = flags
    // Split once here: each form's flags go on a command for every source file, twice.
    this.words = splitByte(flags, 32)
  }
}

/**
 * The ways the package's C is asked what it defines. A link of this module may
 * use any flag of `scripts/build.sh`, so each macro that one of them moves is
 * there in one form and missing from another: `__OPTIMIZE__`,
 * `__OPTIMIZE_SIZE__`, `NDEBUG`, `_FORTIFY_SOURCE`, `__PIE__`, `__AVX2__`,
 * `__GCC_HAVE_DWARF2_CFI_ASM` and the `NISH_` ones, and for wasm
 * `__wasm_simd128__`, `__wasm_bulk_memory__` and `__wasm_sign_ext__`. What
 * every link adds (`__SSP_STRONG__`, `__CET__`, `__wasi__`) is in all of them.
 * `tests/c-import/build.js` compares them with what `scripts/build.sh` runs.
 */
const proofForms = (triple: string): ProofForm[] => {
  if (triple.startsWith("wasm")) {
    // A page's C is compiled for WASI, whose one macro beside this target's is `__wasi__`.
    return [
      new ProofForm("-Oz -mbulk-memory -D__wasi__=1"),
      new ProofForm("-O2 -mcpu=mvp -mno-bulk-memory -D__wasi__=1"),
      new ProofForm("-Oz -mbulk-memory -msimd128 -D__wasi__=1"),
    ]
  }
  let every = "-pthread -fstack-protector-strong"
  let arch = ""
  if (triple.startsWith("x86_64")) {
    every = `${every} -fcf-protection=full`
    arch = " -march=x86-64-v3"
  } else if (triple.startsWith("aarch64") || triple.startsWith("arm64")) {
    every = `${every} -mbranch-protection=${triple.indexOf("android") >= 0 ? "pac-ret" : "standard"}`
  }
  const release = `${every} -DNDEBUG -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=3 -fno-asynchronous-unwind-tables -fno-unwind-tables`
  return [
    new ProofForm(`-O0 ${every}`),
    new ProofForm(`-O3 ${release}`),
    new ProofForm(`-Oz ${release} -fPIC -DNISH_THREADS=1 -DNISH_ARENA_DEBUG=1 -DNISH_ARENA_RANGE=1${arch}`),
  ]
}

/** The flags of the package's own `nish.link`, which its C files are compiled with. */
const sourceFlags = (site: CImportSite): CImportArgs => {
  const flags = new CImportArgs()
  // A flag it cannot take refused the header before this.
  addLinkFlags(flags, site)
  return flags
}

/**
 * Add what one of the package's C files defines to `out`, or answer why clang
 * cannot say. Its own function, because the performance ratchet counts what it
 * allocates as a loop's when it is written inside the loop over the files (NL9011).
 */
const addDefinitions = (
  out: DefinedForm,
  own: CImportArgs,
  form: ProofForm,
  source: string,
  triple: string,
  scratch: string
): string => {
  const argv = readCommand(own, triple, form.words)
  pushAll(argv, ["-w", "-S", "-emit-llvm", "-Xclang", "-disable-llvm-passes", "-o-", "--", source])
  const run = runClang(argv, scratch, SOURCE_IR_MAX, false)
  if (run.status !== 0) {
    return `clang cannot compile ${source} to see what it defines (${firstError(clangText(run.err))})${C_IMPORT_FAILED}`
  }
  for (const line of splitByte(clangText(run.out), 10)) {
    const at = line.startsWith("define ") ? line.indexOf("@") : -1
    const end = at < 0 ? -1 : line.indexOf("(", at)
    // These three are the file's own copy, which no other file's call reaches.
    const kept =
      line.startsWith("define internal ") ||
      line.startsWith("define private ") ||
      line.startsWith("define available_externally ")
    if (end > at && !kept) {
      out.names.add(line.slice(at + 1, end))
    }
  }
  return ""
}

/** The files clang reads to compile `source` with the flags of `form`, or null when it cannot list them. */
const filesRead = (
  own: CImportArgs,
  form: ProofForm,
  source: string,
  triple: string,
  scratch: string
): string[] | null => {
  const argv = readCommand(own, triple, form.words)
  pushAll(argv, ["-w", "-M", "--", source])
  const run = runClang(argv, scratch, LISTING_MAX, false)
  return run.status === 0 ? makeRulePaths(clangText(run.out)) : null
}

/** What the package's C files define when they are compiled with the flags of `form`. */
const definedAs = (site: CImportSite, form: ProofForm, triple: string, scratch: string): DefinedForm => {
  for (const known of site.defined) {
    if (known.flags === form.flags) {
      return known
    }
  }
  const out = new DefinedForm(form.flags)
  site.defined.push(out)
  const own = sourceFlags(site)
  for (const source of ownSources(site)) {
    out.why = addDefinitions(out, own, form, source, triple, scratch)
    if (out.why.length > 0) {
      return out
    }
  }
  return out
}

/**
 * A hash of every file the package's C is compiled from, and of which of them
 * each form reads, or empty when clang cannot list them. The definitions that
 * back a memory fact are read from these files, so the module is checked again
 * when one changes.
 */
const proofOf = (site: CImportSite, triple: string, scratch: string): string => {
  if (site.proof.length > 0) {
    return site.proof
  }
  const key = new StringBuilder()
  const own = sourceFlags(site)
  const seen = new StringSet()
  const files: string[] = []
  for (const form of proofForms(triple)) {
    for (const source of ownSources(site)) {
      const paths = filesRead(own, form, source, triple, scratch)
      if (paths === null) {
        return ""
      }
      key.add(`form ${form.flags} ${source.length} ${source}\n`)
      for (const path of paths) {
        key.add(`reads ${path.length} ${path}\n`)
        if (seen.add(path)) {
          files.push(path)
        }
      }
    }
  }
  addFileLines(key, "compiled", files, 0)
  site.proof = sha256Hex(key.toText())
  return site.proof
}

/** What backs the memory facts of a module, and why they are not taken, or empty. */
class ClaimCheck {
  /** `NO_PROOF`, or `proofOf` the package's C: empty when clang cannot list it. */
  proof: string
  why: string

  constructor(proof: string, why: string) {
    this.proof = proof
    this.why = why
  }
}

/**
 * Whether the memory facts in `claims` are taken. The module trusts them, and a
 * wrong one is memory corruption, so a header is believed about a function only
 * when its author wrote that function: the system's headers and those
 * pkg-config finds, or the package's own for a function its `nish.link.sources`
 * define. A system header read after a file or a define of the package may say
 * what the package made it say, so then it is the package's word too.
 */
const checkClaims = (
  claims: MemoryClaim[],
  use: CImportUse,
  read: string[],
  answer: PkgConfigFlags,
  triple: string,
  scratch: string
): ClaimCheck => {
  if (claims.length === 0) {
    return new ClaimCheck(NO_PROOF, "")
  }
  const { site, entry } = use
  const system = systemDirs(triple, scratch)
  const found = answer.includeDirs.map((dir) => realPath(dir) ?? dir)
  const shared = entriesOf(site.link, "defines").every((define) => inertDefine(define))
  const inert = entriesOf(entry.asked, "defines").every((define) => inertDefine(define))
  if (shared && inert && !ownWord(site, read, system, found)) {
    return new ClaimCheck(NO_PROOF, "")
  }
  // Before the definitions are read, so an edit in between is seen by the next build.
  const proof = proofOf(site, triple, scratch)
  // The first form is the plain one, where a missing definition is missing from every build.
  let plain = true
  for (const form of proofForms(triple)) {
    const defined = definedAs(site, form, triple, scratch)
    if (defined.why.length > 0) {
      return new ClaimCheck(proof, defined.why)
    }
    for (const claim of claims) {
      if (!defined.names.has(claim.name)) {
        const asked = plain ? "" : ` when it is compiled with \`${defined.flags}\``
        const why = ownWord(site, claim.files, system, found)
          ? `the package's header says how \`${claim.name}\` uses memory, and no file of its \`nish.link.sources\` defines \`${claim.name}\`${asked}: take the annotations off the declaration, or call it from a C function of the package that has them`
          : `a system header says how \`${claim.name}\` uses memory, and it is read with a file or a define of the package, which can change what it says: ${shared ? "name the system header in a `nish.cImports` entry of its own, without those" : "every header is read with the `defines` of `nish.link`, so move the one whose value is not a whole number into a C file"}`
        return new ClaimCheck(proof, `${why}${C_IMPORT_FAILED}`)
      }
    }
    plain = false
  }
  return new ClaimCheck(proof, "")
}

/** What `writeModule` wrote, or why it could not. */
class WrittenModule {
  why: string
  /** The record of it, or empty when clang could not list the C a later build has to compare. */
  record: string

  constructor(why: string, record: string) {
    this.why = why
    this.record = record
  }
}

/**
 * Generates the module and its C file into place. The record is made from the
 * text that was written and not from the files, which another process can
 * change, and from the package's C as it was before its definitions were read.
 */
const writeModule = (
  args: CImportArgs,
  use: CImportUse,
  key: string,
  read: string[],
  answer: PkgConfigFlags,
  triple: string,
  scratch: string,
  companion: string
): WrittenModule => {
  const { entry } = use
  const made = generateCModule(args, triple)
  if (made.status !== 0) {
    return new WrittenModule(
      `\`nish c-import\` refuses \`${entry.header}\` (${made.failure})${C_IMPORT_FAILED}`,
      ""
    )
  }
  const check = checkClaims(made.claims, use, read, answer, triple, scratch)
  if (check.why.length > 0) {
    return new WrittenModule(check.why, "")
  }
  if (made.companion.length === 0) {
    // None there is what is wanted, so only one that stays is a failure.
    if (unlinkSync(companion).isErr() && fileFingerprint(companion) !== "-") {
      return new WrittenModule(`${companion} cannot be removed${C_IMPORT_FAILED}`, "")
    }
  } else {
    const why = placeFile(scratch, companion, made.companion)
    if (why.length > 0) {
      return new WrittenModule(why, "")
    }
  }
  return new WrittenModule(
    placeFile(scratch, args.out, made.text),
    check.proof.length === 0
      ? ""
      : recordText(
          key,
          check.proof,
          sha256Hex(made.text),
          made.companion.length === 0 ? "-" : sha256Hex(made.companion)
        )
  )
}

/** Whether the module in place is the one `kept` records for `key`, and the package's C still backs it. */
const keptFresh = (
  kept: string,
  key: string,
  use: CImportUse,
  companion: string,
  triple: string,
  scratch: string
): boolean => {
  if (!kept.startsWith(`key ${key}\n`)) {
    return false
  }
  const module = fileFingerprint(use.path)
  const beside = fileFingerprint(companion)
  if (kept === recordText(key, NO_PROOF, module, beside)) {
    return true
  }
  // The package's C is asked only about a module that is otherwise the one written.
  if (!kept.endsWith(`\nmodule ${module}\ncompanion ${beside}\n`)) {
    return false
  }
  const proof = proofOf(use.site, triple, scratch)
  return proof.length > 0 && kept === recordText(key, proof, module, beside)
}

/** `cModule` once its scratch directory is made. */
const moduleIn = (place: CModulePlace, use: CImportUse, scratch: string): string => {
  const { site, entry } = use
  let answer = new PkgConfigFlags()
  for (const name of entriesOf(entry.asked, "pkgConfig")) {
    answer = askPkgConfig(name, `${scratch}/flags`)
    if (answer.problem.length > 0) {
      return `${answer.problem}${C_IMPORT_ENTRY}`
    }
  }
  const args = new CImportArgs()
  args.target = place.target
  args.out = use.path
  const flags = addReadFlags(args, site, entry, answer)
  if (flags.length > 0) {
    return flags
  }
  const scan = scanHeader(args, site, entry, place.triple, scratch)
  if (scan.problem.length > 0) {
    return scan.problem
  }
  const sources = addSources(args, site, entry, scan)
  if (sources.length > 0) {
    return sources
  }
  const asked: string[] = [importCompiler(), "--version"]
  const version = clangText(runClang(asked, scratch, LISTING_MAX, false).out)
  const companion = companionPath(use.path, entry.cxx)
  const key = moduleKey(args, entry, place.triple, scan, answer, version)
  const record =
    place.recordRoot.length === 0
      ? ""
      : `${place.recordRoot}/c-${sha256Hex(realPath(dirname(use.path)) ?? "")}-${entry.name}`
  const kept = record.length === 0 ? "" : textOf(record)
  if (!keptFresh(kept, key, use, companion, place.triple, scratch)) {
    const wrote = writeModule(args, use, key, scan.files, answer, place.triple, scratch, companion)
    if (wrote.why.length > 0) {
      return wrote.why
    }
    // A record that cannot be written only means the next build writes the module again.
    if (
      record.length > 0 &&
      wrote.record.length > 0 &&
      writeFileSync(`${scratch}/record`, wrote.record).isOk()
    ) {
      spawnSync(["mv", "-f", "--", `${scratch}/record`, record])
    }
  }
  use.files = scan.files
  if (args.overrides.length > 0) {
    use.files.push(args.overrides)
  }
  use.includeDirs = args.includeDirs
  use.defines = args.defines
  use.std = args.std
  use.companion = fileFingerprint(companion) === "-" ? "" : companion
  return ""
}

/**
 * Writes the module `use` names, unless the one in place is what this compiler
 * wrote for the same inputs, and answers the whole refusal when it cannot.
 */
export const writeCModule = (place: CModulePlace, use: CImportUse): string => {
  const ungranted = cImportUngranted(use.site, use.entry)
  if (ungranted.length > 0) {
    return ungranted
  }
  const dir = makeCacheDir(place.rootDir, use.site.cacheDir)
  if (dir.length > 0) {
    return `${dir}${C_IMPORT_FAILED}`
  }
  const scratch = scratchBeside(use.path)
  if (scratch.length === 0) {
    return `no scratch directory can be made in ${dirname(use.path)}${C_IMPORT_FAILED}`
  }
  const real = realPath(scratch) ?? scratch
  const why = moduleIn(place, use, real)
  spawnSync(["rm", "-rf", "--", scratch])
  return why
}
