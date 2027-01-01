/**
 * The modules the build writes for `c:` imports (WP99 S12). A program names a C
 * library in `nish.cImports` of its `package.json` and imports `c:<name>`; the
 * loader asks this file for the module, which `nish c-import`'s generator
 * writes from the real header for the target being built.
 *
 * The module is cached in `.nish/c/<target>/` of the root package, and a cached
 * one is used only when its bytes are the bytes this compiler wrote for the same
 * inputs: every file clang read, every flag, the target, clang's version and the
 * compiler's. That record is kept in the user's private cache directory and not
 * beside the module, so a repository that ships a `.nish` directory ships
 * nothing the build believes (docs/security/c-import.md).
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
import { basename, dirname, joinPath } from "../support/paths"
import { StringBuilder } from "../support/strings"
import {
  CImportArgs,
  clangText,
  generateCModule,
  importCompiler,
  runClang,
  scratchBeside,
  takeFlag,
  unsafePath,
} from "../tools/c-import/c-import"
import { companionPath } from "../tools/c-import/companion"

/** The most bytes read of clang's list of the files it opened, or of its version. */
const LISTING_MAX: i64 = 16777216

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
  /** The directory its modules are written in, below the root package's. */
  cacheDir: string
  /** Why every import of it is refused, or empty. */
  refused: string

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
  /** The directories and defines the header was read with, which that file is compiled with too. */
  includeDirs: string[]
  defines: string[]

  constructor(site: CImportSite, entry: CImportEntry, path: string) {
    this.site = site
    this.entry = entry
    this.path = path
    this.companion = ""
    this.includeDirs = []
    this.defines = []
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

/** The directories below the root package that `.nish/c/<target>` and a package's own part of it are. */
const cacheSegments = (target: string, part: string): string[] => {
  const out: string[] = [".nish", "c", target]
  if (part.length > 0) {
    out.push(part)
  }
  return out
}

/** The directory the modules of the package filed under `part` (empty for the root) are written in. */
export const cModuleDir = (rootDir: string, target: string, part: string): string =>
  joinPath([rootDir, cacheSegments(target, part).join("/")])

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

/** Makes the cache directory `dir`, which is under `.nish` in the root package, and answers why it cannot. */
const makeCacheDir = (rootDir: string, dir: string): string => {
  const root = realPath(rootDir)
  if (root === null) {
    return `the directory ${rootDir} cannot be read`
  }
  return makeDirsBelow(rootDir, root, `.nish${dir.slice(joinPath([rootDir, ".nish"]).length)}`)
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
export const cImportUngranted = (site: CImportSite, entry: CImportEntry): string => {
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

/** Stores one flag in `args` the way `nish c-import` does, and answers why it cannot be. */
const addFlag = (args: CImportArgs, flag: string, value: string): string => {
  if (flag !== "-D" && unsafePath(value)) {
    return `the path ${value} holds a quote, a backslash, a comment delimiter or a byte that is not printable ASCII${C_IMPORT_FAILED}`
  }
  const why = takeFlag(args, flag, value)
  return why.length === 0 ? "" : `${why}${C_IMPORT_ENTRY}`
}

const pushAll = (to: string[], from: string[]): void => {
  for (const item of from) {
    to.push(item)
  }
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
  for (const dir of entriesOf(site.link, "includeDirs")) {
    // One the root did not grant, or that is missing, is the link's to refuse.
    const real = includeDirectory(site, dir)
    const mine = !manifestLinkOutside(dir) || site.allows("includeDirs", dir)
    if (real !== null && mine && args.includeDirs.indexOf(real) < 0) {
      const why = addFlag(args, "-I", real)
      if (why.length > 0) {
        return why
      }
    }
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
  const defines: string[] = []
  pushAll(defines, entriesOf(site.link, "defines"))
  pushAll(defines, entriesOf(entry.asked, "defines"))
  pushAll(defines, answer.defines)
  const defined = addFlags(args, "-D", defines)
  if (defined.length > 0) {
    return defined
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

/** The command of `args` up to the source file: the compiler, the target, the directories, the defines and the standard. */
const readCommand = (args: CImportArgs, triple: string): string[] => {
  const argv: string[] = [importCompiler(), `--target=${triple}`]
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
  if (own !== null && unsafePath(own)) {
    out.problem = `the path ${own} holds a quote, a backslash, a comment delimiter or a byte that is not printable ASCII${C_IMPORT_FAILED}`
    return out
  }
  const stub = `${scratch}/entry.${args.cxx ? "cc" : "c"}`
  const included: string = own === null ? `<${entry.header}>` : `"${own}"`
  if (writeFileSync(stub, `#include ${included}\n`).isErr()) {
    out.problem = `${stub} cannot be written${C_IMPORT_FAILED}`
    return out
  }
  const argv = readCommand(args, triple)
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
  const ending = `/${basename(entry.header)}`
  const stubReal = realPath(stub) ?? stub
  for (const path of listed) {
    if (path !== stub && path !== stubReal) {
      out.files.push(path)
      // The first such file is the one the stub includes: clang lists them as it opens them.
      if (out.header.length === 0 && path.endsWith(ending)) {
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
  version: string
): string => {
  const key = new StringBuilder()
  key.add(`${CLI} ${VERSION}\n`)
  for (const word of readCommand(args, triple)) {
    key.add(`word ${word.length} ${word}\n`)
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

/** The record of what was written: the key, and the hash of each file as it is on disk now. */
const recordText = (key: string, path: string, companion: string): string =>
  `key ${key}\nmodule ${fileFingerprint(path)}\ncompanion ${fileFingerprint(companion)}\n`

/** The text of the file at `path`, or empty when it cannot be read. */
const textOf = (path: string): string => {
  const read = readFileSync(path)
  return read.isErr() ? "" : read.value
}

/** Writes `text` in `scratch` and moves it over `path`, so a build beside this one never reads half a module. */
const placeFile = (scratch: string, path: string, text: string): string => {
  const made = `${scratch}/module`
  if (
    isDirectorySync(path) ||
    writeFileSync(made, text).isErr() ||
    spawnSync(["mv", "-f", "--", made, path]) !== 0
  ) {
    return `${path} cannot be written${C_IMPORT_FAILED}`
  }
  return ""
}

/** Generates the module and its C file into place, and answers why it could not. */
const writeModule = (
  args: CImportArgs,
  entry: CImportEntry,
  triple: string,
  scratch: string,
  companion: string
): string => {
  const made = generateCModule(args, triple)
  if (made.status !== 0) {
    return `\`nish c-import\` refuses \`${entry.header}\` (${made.failure})${C_IMPORT_FAILED}`
  }
  if (made.companion.length === 0) {
    spawnSync(["rm", "-f", "--", companion])
  } else {
    const why = placeFile(scratch, companion, made.companion)
    if (why.length > 0) {
      return why
    }
  }
  return placeFile(scratch, args.out, made.text)
}

/** `cModule` once its scratch directory is made. */
const moduleIn = (place: CModulePlace, use: CImportUse, scratch: string): string => {
  const site = use.site
  const entry = use.entry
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
  const key = moduleKey(args, entry, place.triple, scan, version)
  const record =
    place.recordRoot.length === 0
      ? ""
      : `${place.recordRoot}/c-${sha256Hex(realPath(dirname(use.path)) ?? "")}-${entry.name}`
  const kept = record.length === 0 ? "" : textOf(record)
  if (kept.length === 0 || kept !== recordText(key, use.path, companion)) {
    const why = writeModule(args, entry, place.triple, scratch, companion)
    if (why.length > 0) {
      return why
    }
    if (record.length > 0) {
      // A record that cannot be written only means the next build writes the module again.
      const wrote = writeFileSync(`${scratch}/record`, recordText(key, use.path, companion))
      if (wrote.isOk()) {
        spawnSync(["mv", "-f", "--", `${scratch}/record`, record])
      }
    }
  }
  use.includeDirs = args.includeDirs
  use.defines = args.defines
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
    return `no scratch directory can be made in ${use.site.cacheDir}${C_IMPORT_FAILED}`
  }
  const real = realPath(scratch) ?? scratch
  const why = moduleIn(place, use, real)
  spawnSync(["rm", "-rf", "--", scratch])
  return why
}
