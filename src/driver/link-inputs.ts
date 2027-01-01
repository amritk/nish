// What a link takes from outside the compiler for a package's `nish.link`
// (WP99 S11), judged before a compiler or a linker sees it: the words
// `pkg-config` printed, and whether a prebuilt file is the kind of file its
// name says. Both fail closed. A word this reader does not know is refused
// rather than passed on or dropped, since the next version of a `.pc` file may
// print anything (docs/security/package-link.md, PL-2 and PL-11).

import { manifestLinkDefine, manifestLinkLibrary, manifestPrintableAscii } from "./manifest"
import { StringBuilder } from "../support/strings"

/** What `pkg-config --cflags --libs` answered, by kind and in its order, or why it is refused. */
export class PkgConfigFlags {
  includeDirs: string[]
  defines: string[]
  libraryDirs: string[]
  libraries: string[]
  /** What is wrong with the first word that is refused, or `""`. */
  problem: string

  constructor() {
    this.includeDirs = []
    this.defines = []
    this.libraryDirs = []
    this.libraries = []
    this.problem = ""
  }
}

/** Whether `path` is a directory `pkg-config` may name: absolute, of printable ASCII. */
const pkgConfigDir = (path: string): boolean => path.startsWith("/") && manifestPrintableAscii(path)

/** `word`, one word of the answer, filed in `out` by its kind, or refused there. */
const addPkgConfigWord = (word: string, out: PkgConfigFlags): void => {
  const flag = word.slice(0, 2)
  const value = word.slice(2, word.length)
  if (flag === "-I" && pkgConfigDir(value)) {
    out.includeDirs.push(value)
  } else if (flag === "-L" && pkgConfigDir(value)) {
    out.libraryDirs.push(value)
  } else if (flag === "-D" && manifestLinkDefine(value)) {
    out.defines.push(value)
  } else if (flag === "-l" && manifestLinkLibrary(value)) {
    out.libraries.push(value)
  } else if (out.problem.length === 0) {
    const shown = manifestPrintableAscii(word) ? `\`${word}\`` : "a word that is not printable ASCII"
    out.problem = `${shown}, which is not \`-I\` or \`-L\` with an absolute directory, \`-D\` with a define or \`-l\` with a library name`
  }
}

/**
 * The words of `text`, what `pkg-config --cflags --libs` printed. It separates
 * them by blanks and writes a backslash before a character of a word a shell
 * would read otherwise, so a backslash takes the next character as it is. A
 * quote it did not escape is left in the word, which no kind of word then
 * takes, except a define's value, where it is the byte the compiler is given.
 */
export const pkgConfigFlags = (text: string): PkgConfigFlags => {
  // 92 backslash, 32 blank, 9 tab, 10 newline, 13 return.
  const out = new PkgConfigFlags()
  let word = new StringBuilder()
  let escaped = false
  for (let i: i32 = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (escaped) {
      word.addChar(c)
      escaped = false
    } else if (c === 92) {
      escaped = true
    } else if (c === 32 || c === 9 || c === 10 || c === 13) {
      if (!word.isEmpty()) {
        addPkgConfigWord(word.toText(), out)
        word = new StringBuilder()
      }
    } else {
      word.addChar(c)
    }
  }
  if (escaped && out.problem.length === 0) {
    out.problem = "a backslash with nothing after it"
  }
  if (!word.isEmpty()) {
    addPkgConfigWord(word.toText(), out)
  }
  return out
}

/** The byte of `bytes` at `at`, or -1 past its end. */
const byteAt = (bytes: string, at: i32): i32 =>
  at >= 0 && at < bytes.length ? toI32(bytes.charCodeAt(at)) : -1

/** Whether `bytes` starts with the four bytes given. */
const startsWithBytes = (bytes: string, a: i32, b: i32, c: i32, d: i32): boolean =>
  byteAt(bytes, 0) === a && byteAt(bytes, 1) === b && byteAt(bytes, 2) === c && byteAt(bytes, 3) === d

/**
 * Whether `bytes` is a static library: an `ar` archive, or a macOS universal
 * file. A linker reads a file it does not know as a linker script, which can
 * name any library or file, so the bytes are asked and not only the name. A
 * thin archive (`!<thin>`) is refused for the same reason: it holds the paths
 * of its members, which may be anywhere.
 */
export const isStaticLibrary = (bytes: string): boolean =>
  bytes.startsWith("!<arch>\n") || startsWithBytes(bytes, 0xca, 0xfe, 0xba, 0xbe)

/**
 * Whether `bytes` is one object file, for the reason `isStaticLibrary` gives:
 * a relocatable ELF file, so no shared library under an `.o` name, a Mach-O
 * object, a COFF one for x86-64 or arm64, or LLVM bitcode. A page (`page`)
 * takes a wasm module's bytes or bitcode, and a native link never takes the
 * wasm ones. `wasm-ld` says whether they are relocatable, and
 * `scripts/build.sh` refuses its answer.
 */
export const isObjectFile = (bytes: string, page: boolean): boolean => {
  if (startsWithBytes(bytes, 0x42, 0x43, 0xc0, 0xde)) {
    return true
  }
  if (page) {
    return startsWithBytes(bytes, 0x00, 0x61, 0x73, 0x6d)
  }
  if (startsWithBytes(bytes, 0x7f, 0x45, 0x4c, 0x46)) {
    // `e_type` is ET_REL, 1, in either byte order.
    const first = byteAt(bytes, 16)
    const second = byteAt(bytes, 17)
    return (first === 1 && second === 0) || (first === 0 && second === 1)
  }
  if (startsWithBytes(bytes, 0xcf, 0xfa, 0xed, 0xfe)) {
    // `filetype` is MH_OBJECT, 1.
    return byteAt(bytes, 12) === 1 && byteAt(bytes, 13) === 0
  }
  const machine = byteAt(bytes, 1)
  return byteAt(bytes, 0) === 0x64 && (machine === 0x86 || machine === 0xaa)
}

/**
 * Runs `pkg-config --cflags --libs <name>` with its answer sent to `scratch`,
 * a file in a directory no one else can write, and reads the flags. `problem`
 * says why there is no answer.
 */
export const askPkgConfig = (name: string, scratch: string): PkgConfigFlags => {
  const failed = new PkgConfigFlags()
  const ask: string[] = ["pkg-config", "--cflags", "--libs", name]
  const status = spawnSyncTo(ask, scratch, "")
  const read = readFileSync(scratch)
  const forget: string[] = ["rm", "-f", "--", scratch]
  spawnSync(forget)
  if (status < 0 || status === 127) {
    failed.problem = `pkg-config could not be started for \`${name}\`; install it`
    return failed
  }
  if (status !== 0 || read.isErr()) {
    failed.problem = `\`pkg-config --cflags --libs ${name}\` failed (exit ${status})`
    return failed
  }
  const answer = pkgConfigFlags(read.value)
  if (answer.problem.length > 0) {
    answer.problem = `pkg-config answers \`${name}\` with ${answer.problem}`
  }
  return answer
}
