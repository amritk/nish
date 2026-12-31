// Target triples and their LLVM data layouts for stage1 (stage0's `src/codegen/target.ts`,
// docs/wp14-selfhost.md milestone S4).
//
// The emitted IR is target-neutral by default. With `--target` the module
// carries the layout string clang 18 itself emits for that triple, so
// `opt -O2 -S module.ll` needs no `-mtriple`. The strings below are copied
// verbatim from stage0's `src/codegen/target.ts`, which copied them from
// `clang --target=<triple> -S -emit-llvm`; a layout that disagrees with the
// one clang later applies is a hard error at build time, never a silent
// miscompilation.
//
// stage0's `src/` keeps two `Record<string, Target>` tables. Here they are two `if`
// chains: `switch` is integer-only in the language, deliberately, because a string
// switch would be a chain of `nish_str_eq` calls wearing a `switch`'s clothes
// (docs/wp14-selfhost.md §5). There are nine triples and thirteen aliases and the
// lookup happens once per compilation, so the chain is the honest shape.
//
// `--target host` is here too (docs/wp14-selfhost.md §7a). It was the one
// spelling stage1 refused, because answering it means asking the machine what
// it is and nothing in the language did; `process.platform` and `process.arch`
// are two builtins and eight bytes of runtime `.text`, and `hostTriple` below
// composes the triple from them exactly as `hostTriple` in
// stage0's `src/codegen/target.ts` composes it from Node's two strings of the same
// names. A machine neither of them has a triple for is still refused, with the
// list — the answer is "this compiler has no triple for you", not a guess.

export class Target {
  /** The triple written to `target triple`; aliases are normalised to this. */
  triple: string
  datalayout: string

  constructor(triple: string, datalayout: string) {
    this.triple = triple
    this.datalayout = datalayout
  }
}

const AARCH64_LINUX_LAYOUT: string = "e-m:e-i8:8:32-i16:16:32-i64:64-i128:128-n32:64-S128"
const X86_64_LINUX_LAYOUT: string =
  "e-m:e-p270:32:32-p271:32:32-p272:64:64-i64:64-i128:128-f80:128-n8:16:32:64-S128"
const X86_64_DARWIN_LAYOUT: string =
  "e-m:o-p270:32:32-p271:32:32-p272:64:64-i64:64-i128:128-f80:128-n8:16:32:64-S128"
const X86_64_WINDOWS_LAYOUT: string =
  "e-m:w-p270:32:32-p271:32:32-p272:64:64-i64:64-i128:128-f80:128-n8:16:32:64-S128"
const WASM32_LAYOUT: string = "e-m:e-p:32:32-p10:8:8-p20:8:8-i64:64-n32:64-S128-ni:1:10:20"

/** The Windows triple (WP79 S2), which links on Linux with mingw-w64. */
export const WINDOWS_TRIPLE: string = "x86_64-w64-windows-gnu"

/** The triple of an Android phone (WP120 S1), linked with the NDK. */
const ANDROID_ARM64_TRIPLE: string = "aarch64-linux-android"

/** The triple of the Android emulator on an x86-64 machine (WP120 S1). */
const ANDROID_X64_TRIPLE: string = "x86_64-linux-android"

/** Whether a canonical `triple` is one of Android's two. */
export const isAndroidTriple = (triple: string): boolean =>
  triple === ANDROID_ARM64_TRIPLE || triple === ANDROID_X64_TRIPLE

/** The canonical triples, in the order `--target` lists them when it refuses one. */
export const supportedTargets = (): string[] => [
  "x86_64-unknown-linux-gnu",
  "aarch64-unknown-linux-gnu",
  "x86_64-apple-darwin",
  "aarch64-apple-darwin",
  "x86_64-w64-windows-gnu",
  "aarch64-linux-android",
  "x86_64-linux-android",
  "wasm32-unknown-unknown",
  "wasm32-wasi",
]

/** The layout of a canonical triple, or the empty string when it is not one. */
const layoutOf = (triple: string): string => {
  if (triple === "x86_64-unknown-linux-gnu" || triple === ANDROID_X64_TRIPLE) {
    return X86_64_LINUX_LAYOUT
  }
  if (triple === "aarch64-unknown-linux-gnu" || triple === ANDROID_ARM64_TRIPLE) {
    return AARCH64_LINUX_LAYOUT
  }
  if (triple === "x86_64-apple-darwin") {
    return X86_64_DARWIN_LAYOUT
  }
  if (triple === "aarch64-apple-darwin") {
    return "e-m:o-i64:64-i128:128-n32:64-S128"
  }
  if (triple === "x86_64-w64-windows-gnu") {
    return X86_64_WINDOWS_LAYOUT
  }
  if (triple === "wasm32-unknown-unknown" || triple === "wasm32-wasi") {
    return WASM32_LAYOUT
  }
  return ""
}

/** Other spellings people type, each mapped to a canonical triple. */
const aliasOf = (spec: string): string => {
  if (spec === "x86_64-linux-gnu" || spec === "x86_64-linux") {
    return "x86_64-unknown-linux-gnu"
  }
  if (spec === "aarch64-linux-gnu" || spec === "aarch64-linux") {
    return "aarch64-unknown-linux-gnu"
  }
  if (spec === "arm64-apple-darwin" || spec === "arm64-apple-macosx" || spec === "aarch64-apple-macosx") {
    return "aarch64-apple-darwin"
  }
  if (spec === "x86_64-apple-macosx") {
    return "x86_64-apple-darwin"
  }
  if (spec === "x86_64-pc-windows-gnu" || spec === "x86_64-w64-mingw32") {
    return "x86_64-w64-windows-gnu"
  }
  if (spec === "arm64-v8a") {
    return ANDROID_ARM64_TRIPLE
  }
  if (spec === "wasm32") {
    return "wasm32-unknown-unknown"
  }
  if (spec === "wasm32-unknown-wasi") {
    return "wasm32-wasi"
  }
  return ""
}

/**
 * The triple of the machine the compiler is running on, from what the runtime
 * says the platform and the architecture are (WP14 §7a). The empty string when
 * this is not a machine the compiler has a triple for — a 32-bit host, a BSD,
 * a WASI build of the compiler itself — which `resolveTarget` turns into the
 * same refusal an unknown triple gets.
 *
 * The two spellings are Node's, which is what `runtime.c` answers with, so
 * this is the same mapping `hostTriple` makes in stage0's `src/codegen/target.ts` and
 * the two compilers resolve `--target host` to the same triple on the same
 * machine (`tests/run.js`, the WP14 block).
 */
const hostTriple = (): string => {
  const arch = process.arch
  let cpu = ""
  if (arch === "x64") {
    cpu = "x86_64"
  } else if (arch === "arm64") {
    cpu = "aarch64"
  }
  if (cpu.length === 0) {
    return ""
  }
  const platform = process.platform
  if (platform === "linux") {
    return `${cpu}-unknown-linux-gnu`
  }
  if (platform === "darwin") {
    return `${cpu}-apple-darwin`
  }
  return ""
}

/**
 * Whether a compact class's links decode zero-based (WP48,
 * docs/wp48-ref32-classes.md §4): `inttoptr(zext(o) << 2)`, which needs the
 * range at stage 1's fixed Linux address. Every other target the range runs
 * on decodes against `@nish_ref_base`: macOS, Windows, and Android, where an
 * app's Java runtime already has mappings in the fixed range. `target` is
 * `--target`'s argument, or the empty string for the machine the compiler runs
 * on.
 */
export const zeroBasedLinks = (target: string): boolean => {
  let triple = hostTriple()
  if (target.length > 0) {
    const resolved = resolveTarget(target)
    triple = resolved === null ? "" : resolved.triple
  }
  return triple.endsWith("-linux-gnu")
}

/**
 * Whether the C ABI has whoever writes a narrow value into a register extend
 * it to 32 bits: a caller its arguments, a callee its result. clang then
 * writes `signext` or `zeroext` on both sides, and LLVM drops the reader's own
 * extension on the strength of it. AAPCS64 leaves the high bits undefined and
 * has the reader extend, for `_Bool` too, on Android as on Linux; Win64 does
 * the same for `char` and `short`. Its `_Bool` arrives extended, and `false`
 * for the whole target only costs one the extension it did not need. `target`
 * as `zeroBasedLinks` takes it; a machine with no triple gets `false`, which is
 * right everywhere.
 */
export const cExtendsNarrow = (target: string): boolean => {
  const resolved = resolveTarget(target.length === 0 ? "host" : target)
  if (resolved === null) {
    return false
  }
  const triple = resolved.triple
  return (
    triple !== "aarch64-unknown-linux-gnu" && triple !== ANDROID_ARM64_TRIPLE && triple !== WINDOWS_TRIPLE
  )
}

/**
 * Resolve a `--target` argument: a supported triple, one of its aliases, or
 * `host`. Null for anything else, so the driver can list what it accepts.
 */
export const resolveTarget = (spec: string): Target | null => {
  if (spec === "host") {
    const triple = hostTriple()
    return triple.length === 0 ? null : new Target(triple, layoutOf(triple))
  }
  const direct = layoutOf(spec)
  if (direct.length > 0) {
    return new Target(spec, direct)
  }
  const alias = aliasOf(spec)
  if (alias.length > 0) {
    return new Target(alias, layoutOf(alias))
  }
  return null
}

/** The module-header lines that pin a module to `target`. */
export const targetHeader = (target: Target): string[] => {
  const lines: string[] = []
  lines.push(`target datalayout = "${target.datalayout}"`)
  lines.push(`target triple = "${target.triple}"`)
  return lines
}

/**
 * The `!llvm.module.flags` entries that harden a native module, written as
 * clang 18 writes them for `-fcf-protection=full`, `-mbranch-protection=standard`
 * and `-fstack-clash-protection`. `scripts/build.sh` compiles the runtime with
 * those flags; the program's IR has to say the same, because the linker keeps
 * the IBT/SHSTK or BTI/PAC property note only when every object has it, and an
 * LTO link merges these entries by taking the smaller value. The module stays
 * target-neutral, so it carries both machines' entries and each backend reads
 * its own: x86-64 the `cf-protection` pair, arm64 the branch-protection pair.
 * `guarded-control-stack` is left out — whether a binary may opt into arm64's
 * shadow stack is the runtime's and libc's to say, not each program's.
 * A wasm32 module has no machine stack to protect and gets none.
 */
export const hardeningModuleFlags = (): string[] => [
  '!{i32 8, !"cf-protection-branch", i32 1}',
  '!{i32 8, !"cf-protection-return", i32 1}',
  '!{i32 8, !"branch-target-enforcement", i32 1}',
  '!{i32 8, !"sign-return-address", i32 1}',
  '!{i32 4, !"probe-stack", !"inline-asm"}',
]

/**
 * The function attribute every native definition carries. The `probe-stack`
 * module flag is enough for arm64, but x86-64 probes a frame only when its
 * function says so, and a frame here can pass a page: `src/analysis/escape.ts` puts
 * arrays of up to 4096 bytes on the stack, several to a function. Probing each
 * page as the frame grows is what keeps a large frame from stepping over the
 * guard page below a thread's stack.
 */
export const HARDENING_ATTRS: string = '"probe-stack"="inline-asm"'

/**
 * The function attribute `--cpu simd128` puts on every definition: clang
 * writes the same one under `-msimd128`, and LLVM inlines a function only into
 * a caller that has every feature it has.
 */
export const SIMD128_ATTRS: string = '"target-features"="+simd128"'
