// Package-scoped symbols for stage1 (stage0's `src/packages.ts`, WP21 S1,
// docs/wp21-packages.md §5a).
//
// The whole-program fact fixpoint in `src/analysis/attributes.ts` is keyed by the
// symbol a function is emitted under, so until now a symbol *was* a bare name
// and two packages that each kept a private `helper()` could not be compiled
// into one program: whichever was collected second would have been handed the
// first one's purity, escape and pointer facts. That is a miscompile rather
// than a link error, which is why `Compilation.rejectSymbolClashes` refuses it
// outright.
//
// The fix is to give every symbol a package scope: a module belongs to exactly
// one package, the symbols it declares carry that package's prefix, and the
// fact table is keyed by the qualified symbol — so a name is never a key
// again, a package-scoped symbol is.
//
// **A `declare function` keeps its bare name** in every package
// (`qualifySymbols` in `src/checker/checker.ts`): it is not a symbol the package
// defines but the C function of that name, and C has one namespace. Two
// declarations of it share one key in the fact table, which is sound only
// because a foreign signature's facts are read off its parameter types, so
// `Compilation.rejectSymbolClashes` lets them share it when the types agree
// and refuses them when they do not.
//
// **The root package's prefix is empty**, which is the whole of why this stage
// moves no IR: a program compiled today is one package, so every symbol it
// emits is spelled exactly as it was, every golden is byte-identical, and
// every exported name keeps the C ABI it had.
//
// **WP57 S1 adds a module qualifier below the package prefix**, and only where
// it is needed: a private free function or function template whose bare
// symbol would clash with another in its package is spelled
// `<prefix><qualifier>$.<name>` (`symbolSpelling`), the qualifier being the
// module's path from its package directory (or the entry's) with `.ts`
// dropped (`moduleSymbolQualifier`). A program with no clash keeps every
// symbol it had, which is why that stage moved no IR either.
//
// **S3d spells a private class or interface the same way**, with one
// difference in who counts: a struct type is one name across the program, so
// the qualifier is needed when *any* other module declares the name, in this
// package or another (`Compilation.qualifyClashingStructs`).
//
// **How a module says which package it is in.** It does not: the path says it.
// A module under `<...>/node_modules/<name>/` (or `.../@scope/<name>/`) is in
// that package; everything sharing the entry's own package directory is the
// root package. POSIX separators only, as everywhere else in `src/`
// (`src/paths.ts`): stage0 accepts a backslash too and the two agree for
// every name either compiler is given.
//
// **What WP21 S2 changed, and what it deliberately left.** A module reached by
// a bare specifier no longer has its package read off its path: the resolver
// states it, because the resolver is the thing that knows — it found the
// manifest that made the directory a package. What still reads a path is a
// module reached any other way, which is a relative import that happens to
// point into `node_modules` (`tests/link/two_packages`) and every module inside
// a package, whose own relative imports are its own package's. The two rules
// agree wherever both apply, so the placeholder shrank to the cases the
// resolver is never asked about rather than disappearing.

import { dirname, relativePath } from "../support/paths"
import { splitByte, StringBuilder } from "../support/strings"

/** The package every ordinary program is: no prefix, so no symbol moves. */
export const ROOT_PACKAGE: string = ""

/** The directory segment that introduces a package, as npm lays one out. */
export const PACKAGE_ROOT_SEGMENT: string = "node_modules"

const SLASH: i32 = 47 // '/'
const AT: i32 = 64 // '@'
const UNDERSCORE: i32 = 95
const DIGIT_0: i32 = 48
const DIGIT_9: i32 = 57
const UPPER_A: i32 = 65
const UPPER_Z: i32 = 90
const LOWER_A: i32 = 97
const LOWER_Z: i32 = 122

/**
 * Where the innermost `node_modules` of a path is, or -1 when it has none. The
 * innermost one, because a dependency's own `node_modules` holds its own
 * dependencies: the last one on the path is the one that owns the file.
 */
const packageRootAt = (segments: string[]): i32 => {
  let at = -1
  let i = 0
  while (i + 1 < segments.length) {
    if (segments[i] === PACKAGE_ROOT_SEGMENT && segments[i + 1].length > 0) {
      at = i
    }
    i = i + 1
  }
  return at
}

/** How many leading segments make up the package root, or 0 for no package. */
const packageRootLength = (segments: string[], at: i32): i32 => {
  if (at < 0) {
    return 0
  }
  // `@scope/name` is two segments and one package name.
  if (segments[at + 1].startsWith("@") && at + 2 < segments.length) {
    return at + 3
  }
  return at + 2
}

/** `segments[from..to)` joined with `/`. */
const joinSegments = (segments: string[], from: i32, to: i32): string => {
  const parts: string[] = []
  let i = from
  while (i < to) {
    parts.push(segments[i])
    i = i + 1
  }
  return parts.join("/")
}

/**
 * The package directory a module lives in, or `""` when it is in none. Two
 * modules are in the same package exactly when this answers the same string
 * for both, which is the comparison `Compilation` makes against the entry:
 * comparing directories rather than names is what keeps a compiler invoked on
 * a file inside `node_modules/<pkg>` from deciding that its own entry is a
 * dependency of itself.
 */
export const packageDirOf = (modulePath: string): string => {
  const segments = splitByte(modulePath, SLASH)
  const length = packageRootLength(segments, packageRootAt(segments))
  if (length === 0) {
    return ""
  }
  return joinSegments(segments, 0, length)
}

/** The package a module belongs to (`hash`, `@scope/hash`), or `""` for none. */
export const packageNameOf = (modulePath: string): string => {
  const segments = splitByte(modulePath, SLASH)
  const at = packageRootAt(segments)
  const length = packageRootLength(segments, at)
  if (length === 0) {
    return ROOT_PACKAGE
  }
  return joinSegments(segments, at + 1, length)
}

/**
 * The prefix every symbol of `packageName` carries: `""` for the root package,
 * and otherwise the name reduced to what an LLVM symbol and a C identifier can
 * both hold, with a `.` separator — the one methods already use
 * (`Point.shifted`), so `--emit-header` declares such a symbol the way it has
 * always declared a method: as `hash_helper` with an asm label.
 *
 * The mangling is not injective (`@scope/hash` and `scope_hash` reduce to one
 * prefix). It does not have to be: `rejectSymbolClashes` runs over the
 * *qualified* symbols, so two packages that reduce to one prefix are refused
 * with a name in the message rather than silently sharing a fact table.
 */
export const packageSymbolPrefix = (packageName: string): string => {
  if (packageName === ROOT_PACKAGE) {
    return ""
  }
  return `${symbolSpelling(packageName, true)}.`
}

/**
 * The qualifier a module's clashing private symbols carry (WP57 S1): its path
 * from its package root without `.ts`, spelled by `packageSymbolPrefix`'s
 * rules, so `lib/util.ts` gives `lib_util` and a private `helper` there is
 * `@lib_util$.helper` (`Compilation.qualifyClashingSymbols`) and a private
 * `class Node` there is `%struct.lib_util$.Node`
 * (`Compilation.qualifyClashingStructs`). The root package's root is the
 * entry's directory; a dependency's is the package directory its path names,
 * or the entry's directory when it names none, as for a package reached
 * through a linked copy.
 *
 * The path is taken relative to that root (`relativePath`), so a module
 * outside it keeps its `..` steps: `nish app/main.ts` importing
 * `../shared/u.ts` gives `___shared_u` whether the entry is named as
 * `app/main.ts`, `main.ts` from inside `app/`, or by an absolute path, and no
 * machine's directory reaches the symbol.
 *
 * Not injective either (`lib/util.ts` and `lib_util.ts` give one qualifier),
 * for the same reason `packageSymbolPrefix` need not be: the clash checks run
 * over the qualified symbols, so two modules that reduce to one qualifier are
 * refused by name.
 */
export const moduleSymbolQualifier = (modulePath: string, entryPath: string): string => {
  const own = packageDirOf(modulePath)
  const root = own.length > 0 && own !== packageDirOf(entryPath) ? own : dirname(entryPath)
  let path = relativePath(root, modulePath)
  if (path.endsWith(".ts")) {
    path = path.substring(0, path.length - 3)
  }
  return symbolSpelling(path, false)
}

/**
 * `text` reduced to what an LLVM symbol and a C identifier can both hold:
 * every character outside `[A-Za-z0-9_]` written as `_`, and a leading `@`
 * dropped when `dropAt` says so, so `@scope/hash` reads as `scope_hash` and
 * not as `_scope_hash`. A leading digit gets a `_` (`2fast` would otherwise
 * produce `@2fast.f`, which LLVM reads as a numbered global), and so does a
 * text that reduces to nothing (which would otherwise produce `@.f`).
 */
const symbolSpelling = (text: string, dropAt: boolean): string => {
  const out = new StringBuilder()
  let i = 0
  while (i < text.length) {
    const code = text.charCodeAt(i)
    if (code !== AT || i !== 0 || !dropAt) {
      const plain =
        (code >= DIGIT_0 && code <= DIGIT_9) ||
        (code >= UPPER_A && code <= UPPER_Z) ||
        (code >= LOWER_A && code <= LOWER_Z) ||
        code === UNDERSCORE
      out.addChar(plain ? code : UNDERSCORE)
    }
    i = i + 1
  }
  const mangled = out.toText()
  const first = mangled.length === 0 ? DIGIT_0 : mangled.charCodeAt(0)
  if (first >= DIGIT_0 && first <= DIGIT_9) {
    return `_${mangled}`
  }
  return mangled
}

/**
 * A bare import specifier taken apart (WP21 S2): `@scope/hash/blake3` is the
 * package `@scope/hash` and the `exports` subpath `./blake3`.
 *
 * The subpath is spelled the way the manifest spells it — `.` for the package
 * itself and `./x` for anything under it — so that it is the key looked up in
 * the `exports` map with no further shaping. An `interface` rather than two
 * functions over one specifier, because the two halves are read off the same
 * split and answering them apart would be that split done twice.
 */
export interface BareSpecifier {
  /** `hash`, `@scope/hash`. */
  name: string
  /** `.` or `./blake3`: the key in the package's `exports` map. */
  subpath: string
}

/** `/`, `\` and `:` are what separates a package name from a path or a URL. */
const isNameSegment = (segment: string): boolean =>
  segment.length > 0 && !segment.startsWith(".") && segment.indexOf("\\") < 0 && segment.indexOf(":") < 0

/**
 * `specifier` as a package name and subpath, or null when it is not a package
 * specifier at all.
 *
 * Refused: an empty specifier, one that begins with `.` (that is a relative
 * import and is resolved as one) or with `/` (an absolute path, which is a
 * thing about the machine rather than about the program), a scope with no name
 * after it, a trailing slash, any segment that begins with a `.` (which is what
 * rules out a `..` climbing out of the package), and any `\` or `:` — the last
 * being what keeps `nish:fs` and `http://x` from reading as package names.
 *
 * Deliberately not checked: whether the name is one npm would accept today.
 * npm's own rules have changed and the registry still holds names that no
 * longer pass them, so a name this compiler cannot resolve should fail by not
 * being on disk, which names the package, rather than by a spelling rule.
 */
export const parseBareSpecifier = (specifier: string): BareSpecifier | null => {
  const segments = splitByte(specifier, SLASH)
  const scoped = specifier.startsWith("@")
  const nameLength = scoped ? 2 : 1
  if (segments.length < nameLength) {
    return null
  }
  let i = 0
  while (i < segments.length) {
    const segment = i === 0 && scoped ? segments[0].substring(1) : segments[i]
    if (!isNameSegment(segment)) {
      return null
    }
    i = i + 1
  }
  const rest = joinSegments(segments, nameLength, segments.length)
  const parsed: BareSpecifier = {
    name: joinSegments(segments, 0, nameLength),
    subpath: rest.length === 0 ? "." : `./${rest}`,
  }
  return parsed
}
