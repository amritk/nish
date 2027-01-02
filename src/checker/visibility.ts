// Who can call a function, or see a class's layout, besides this program.
//
// `export` means two things, and which one depends on what the build hands to
// something else. In every build it means "importable by another module of
// this program". In a build whose output something other than this compiler
// links — a `.ll` a C host is linked with, a header, an N-API shim, a wasm
// module — it also means "callable by that host, with any arguments", and a
// fact about the program's own call sites says nothing about those calls.
//
// **A closed-world build is the one where the first meaning is the only one.**
// The compiler writes the final executable in this invocation, from every
// module of the program, and nothing else is in the link that could call back
// into it. Then every call to an exported function is one the compiler saw,
// which is the standard LTO view of an executable, and an exported function or
// a method of an exported class may take facts from its call sites like any
// other. It is closed only when all of these hold:
//
//   - `--link` was given: the compiler runs the link, so the executable is the
//     output and there is no object or IR-only product for another link to
//     take (`-o` alone writes IR, which a host may link, and stays open);
//   - the link is a native one: not `--profile wasi`, and not a wasm
//     `--target`, whose module a host instantiates and whose exports it calls;
//   - no sidecar was asked for: `--emit-header`, `--emit-dts` (and the wasm
//     loader it writes), `--emit-napi` and `--emit-napi-async` each describe
//     the exports to a host, which is the only reason to write one;
//   - no module declares a C function (`declare function`). `--link` hands
//     `scripts/build.sh` the emitted modules and the runtime and nothing else,
//     so a declared function comes from a C library this compiler did not
//     build, and the rule does not try to prove what that library calls.
//
// The runtime is in every link, and it calls into the program in two places:
// `nish_main`, the entry point, which is host-visible whatever the build is,
// and a `nish/threads` region's chunk function, which is an instantiation and
// takes no entry facts anyway.
//
// **Host-visible is the default.** Anything this file does not know about keeps
// the open-world answer: a new output mode is open until it is added here with
// the reason it is closed.

import { C_ABI_SYSV, C_ABI_WASM32, cAbiOf } from "../codegen/c-abi"
import { resolveTarget } from "../codegen/target"
import { Options } from "../driver/options"
import { ROOT_PACKAGE } from "../driver/packages"
import { charSignOf } from "../tools/c-import/model"
import { CheckedProgram, FunctionSig } from "./program"

/**
 * The part of a build `hostVisible` reads, worked out once per compilation from
 * its options and its modules. The driver's flags reach it through `Options`,
 * so nothing here reads a global.
 */
export class BuildMode {
  /** Every call into the program is one the compiler sees (the module header's list). */
  closedWorld: boolean
  /**
   * `--no-strict-exports` gives every function external linkage, so in an open
   * build a host can call a function nobody exported.
   */
  everySymbolPublic: boolean
  /**
   * Some code this compiler did not write is handed the program's class
   * layouts, whatever `export` says: a header lists every class's C struct, a
   * wasm module or an N-API shim is driven by a host through the declarations
   * written for it, and a declared C function may be handed an object. A
   * layout decision that is only this program's to make (`src/analysis/inline-arrays.ts`)
   * keeps the declared layout in such a build, for every class.
   */
  layoutsShared: boolean
  /** `cAbiOfBuild` of the build. */
  cAbi: i32
  /** `charSignOf` the build's target, or empty on a host with no triple. */
  charSign: string

  constructor(
    closedWorld: boolean,
    everySymbolPublic: boolean,
    layoutsShared: boolean,
    charSign: string,
    cAbi: i32
  ) {
    this.closedWorld = closedWorld
    this.everySymbolPublic = everySymbolPublic
    this.layoutsShared = layoutsShared
    this.charSign = charSign
    this.cAbi = cAbi
  }
}

/**
 * A wasm build: a wasm triple, whose module a host instantiates and calls, or
 * the `wasi` profile. The checker asks it too, to refuse the WP34 N3 host
 * builtins, which have no runtime there.
 */
export const isWasmBuild = (opts: Options): boolean =>
  opts.profile === "wasi" || opts.target.startsWith("wasm")

/**
 * A wasm build with no WASI under it: a wasm triple that names no `wasi`, and
 * not the `wasi` profile. Its runtime is `runtime-wasm.c`, which has no stdin,
 * so the checker refuses `nish:term` here and nowhere else.
 */
export const isFreestandingWasmBuild = (opts: Options): boolean =>
  isWasmBuild(opts) && opts.profile !== "wasi" && opts.target.indexOf("wasi") < 0

/**
 * Whether the build's output becomes a wasm module, whose linear memory
 * `wasm-ld` exports as `memory` (#643). A wasm build is one, and so is an
 * `--emit-dts` compile: its IR is for the host, but the loader it writes is
 * for the module `scripts/build.sh --profile wasm` links that IR into, and
 * `isWasmBuild` never hears of that link.
 */
export const buildsWasmModule = (opts: Options): boolean => isWasmBuild(opts) || opts.emitDts.length > 0

/**
 * Whether the build makes a module a page instantiates (WP50 §3): a
 * freestanding wasm build, or an `--emit-dts` compile whose IR
 * `scripts/build.sh --profile wasm-host` links. Only there may a program
 * import a host module. Its C is linked in from the sources `--emit-link`
 * names, so a `declare function` of any other module is C's, as natively.
 */
export const buildsPageModule = (opts: Options): boolean =>
  isFreestandingWasmBuild(opts) || (opts.emitDts.length > 0 && !isWasmBuild(opts))

/**
 * Whether a build that does not link itself leaves its `nish.link` to a page's
 * link. An `--emit-dts` compile beside a native sidecar (`--emit-header`,
 * `--emit-napi`, `--emit-napi-async`) is a native library that is typed for
 * Node, so its libraries stay native ones, unless `--emit-link` asks for the
 * page's file.
 */
export const linksPageModule = (opts: Options): boolean =>
  buildsPageModule(opts) &&
  (isFreestandingWasmBuild(opts) ||
    opts.emitLink.length > 0 ||
    (opts.emitHeader.length === 0 && opts.emitNapi.length === 0 && opts.emitNapiAsync.length === 0))

/**
 * Whether the C the build calls is compiled for wasm32, which decides how a
 * struct crosses by value, who extends a narrow integer and how a plain `char`
 * is signed. `buildsWasmModule` asks about the program's own memory; this asks
 * which C answers a `declare function`. The two differ for an `--emit-dts`
 * compile whose IR a native link takes: one beside a native sidecar, which
 * `--lib` always is, or one that `--link` links here.
 */
export const callsWasmC = (opts: Options): boolean =>
  isWasmBuild(opts) || (linksPageModule(opts) && opts.link.length === 0)

/** The convention a build calls C with, one of `src/codegen/c-abi.ts`'s. */
export const cAbiOfBuild = (opts: Options): i32 => {
  if (callsWasmC(opts)) {
    return C_ABI_WASM32
  }
  // A host with no triple of its own (a BSD) is an x86-64 System V one.
  const target = resolveTarget(opts.target.length === 0 ? "host" : opts.target)
  return target === null ? C_ABI_SYSV : cAbiOf(target.triple)
}

/**
 * Whether the build describes its exports to a host, which then calls them by
 * that description: a sidecar (`--emit-header`, `--emit-dts`, `--emit-napi`)
 * or a wasm module. An exported function there keeps the `Result` ABI the
 * description states (`TypeTable.resultAbi`).
 */
export const hostDescribesExports = (opts: Options): boolean =>
  buildsWasmModule(opts) ||
  opts.emitHeader.length > 0 ||
  opts.emitNapi.length > 0 ||
  opts.emitNapiAsync.length > 0

/** Whether any module of the program declares a C function. */
const declaresForeign = (programs: CheckedProgram[]): boolean => {
  for (const program of programs) {
    for (const sig of program.functions) {
      if (sig.foreign()) {
        return true
      }
    }
  }
  return false
}

/** How C reads a plain `char` on the build's target, which is the host when none is named. */
const charSignOfBuild = (opts: Options): string => {
  if (callsWasmC(opts)) {
    return charSignOf("wasm32-wasi")
  }
  const target = resolveTarget(opts.target.length > 0 ? opts.target : "host")
  return target === null ? "" : charSignOf(target.triple)
}

/** The build `opts` describes, for a program made of `programs`. */
export const buildModeOf = (opts: Options, programs: CheckedProgram[]): BuildMode => {
  const sidecar =
    opts.emitHeader.length > 0 ||
    opts.emitDts.length > 0 ||
    opts.emitNapi.length > 0 ||
    opts.emitNapiAsync.length > 0
  const foreign = declaresForeign(programs)
  const wasm = isWasmBuild(opts)
  const closed = opts.link.length > 0 && !wasm && !sidecar && !foreign
  const shared = sidecar || foreign || wasm
  return new BuildMode(closed, !opts.strictExports, shared, charSignOfBuild(opts), cAbiOfBuild(opts))
}

/**
 * Whether code this compiler did not see may call a declaration, or see its
 * layout: a function, a method (pass its class's `exported`, which a method
 * inherits), or a class. `isEntry` is the program's entry point, which the
 * runtime calls. The one place that decides it, so that every analysis that
 * trusts its call sites — the call-site ranges of `src/analysis/ranges.ts` today —
 * asks the same question. It keeps counting an export `offersToHost` leaves out,
 * which costs that export the facts of its callers and can prove nothing wrong.
 *
 * A store class a `wasm32` entry exports (WP97 S12) is not visible, and nor are
 * its methods: a page holds a number for an instance and calls the exports of
 * the module `src/interop/store-class.ts` writes, never the class. That module's
 * exports are, like any module's. `hideStores` in `src/driver/compilation.ts` clears
 * `exported` on the class, so the callers here need no rule of their own.
 */
export const hostVisible = (mode: BuildMode, exported: boolean, isEntry: boolean): boolean =>
  isEntry || (!mode.closedWorld && openWorldVisible(mode, exported))

/**
 * Whether the same program built open-world would let a host call a function:
 * what `hostVisible` answers when the build is not closed. A closed-world build
 * enters such a function knowing nothing when no call in the program reaches it
 * (`src/analysis/ranges.ts`), so it proves at least what the open build does.
 */
export const openWorldVisible = (mode: BuildMode, exported: boolean): boolean =>
  exported || mode.everySymbolPublic

/**
 * Whether a build gives a host what `program` exports: a module of the root
 * package the command line names, or any of its modules under
 * `--no-strict-exports`, where every symbol is public. A dependency's export
 * is for Nish code, and a host module's functions are the host's own. The
 * sidecars, the linkage and the refusals about a host's reach all ask it, so
 * no build describes a symbol it hides.
 */
export const offersToHost = (program: CheckedProgram, strictExports: boolean): boolean =>
  program.packageName === ROOT_PACKAGE && !program.source.host && (program.named || !strictExports)

/**
 * Whether `sig`, one of `program`'s functions, is one a host may be handed: the
 * test `externalFunctions` (`src/interop/abi.ts`) lists by. The panic contract asks
 * it, since a host's arguments are ones no caller in the program checked, and the
 * emitter, for the `; nish.exports` line `scripts/build.sh` takes a `wasm-host`
 * module's export list from, so the module exports what the sidecars describe.
 */
export const handedToHost = (program: CheckedProgram, strictExports: boolean, sig: FunctionSig): boolean => {
  // WP21 S1: a dependency package's `export` is an export to an Nish
  // consumer, not a promise to a C host -- wp21-packages.md sections 1 and 4
  // are explicit that a package's artifact rows are a narrowed projection of
  // what an Nish consumer sees, and that the projection is the embedding
  // program's to choose. So the foreign surface is the root package's, and
  // of it the modules the command line names, so that an `export` written for
  // the program's own files promises a host nothing.
  //
  // Re-exporting a dependency's function from the root package is how it
  // should reach the C ABI, and that needs `export { f } from`, which the
  // language does not have. So it waits on that construct rather than on a
  // stage of WP21: none of S3, S4 or S5 owns it (wp21-packages.md 10d).
  //
  // WP50 S2: a host module's functions are the page's, imported by the
  // module, never exported from it.
  if (!offersToHost(program, strictExports)) {
    return false
  }
  const entryMain = program.entryMain
  if (!sig.definedIn(program.source) || (entryMain !== null && sig === entryMain)) {
    return false
  }
  // WP89 S3b: an exported `declare function` is a C function this program
  // calls, offered to the modules that import it, not a symbol it defines for
  // a host. A sidecar declaring it would describe C's own function as the
  // program's (`export_declare_header`).
  //
  // A private function is `internal`, so no host can name it (the linkage
  // condition, WP31 §9).
  //
  // WP29: an instantiation that was given a function, or an arrow lifted out
  // of one, is a symbol of the compiled program and nothing a host can call by
  // name, so no sidecar describes it.
  return !sig.foreign() && (sig.exported || !strictExports) && !sig.compileTimeOnly()
}
