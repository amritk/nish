// The module cache of `nish run` and a debug `--link`: the object each module
// compiles to, kept between builds so a rebuild compiles only the modules whose
// IR changed, a package's modules as much as the program's own.
//
// A program that imports `nish/net/http1-server` is forty modules, and an edit
// to one line of its own changes the IR of that module alone; the other
// thirty-nine, the TLS and P-256 code among them, compiled to the same objects
// they did last time. An entry here is one module's object beside the key it
// was compiled for, on the run and runtime caches' terms (src/driver/run-cache.ts):
// a directory named by the SHA-256 of the key, a hit only on a stored key
// equal to this one byte for byte, the key written last
// (docs/security/cli.md, CLI-12).
//
// Only the debug recipe uses it. There a module's object is native code and
// the link only places it, so a cached object and a fresh one link the same
// program. The speed and size recipes compile a module to LTO bitcode, which
// costs little next to the whole-program link that follows, and their binaries
// stay exactly what `scripts/build.sh` links without a cache.
//
// The key below (the recipe, the module's stem, the SHA-256 of its IR) is the
// only key, and nothing about a package enters it apart from its IR (WP21 S4,
// docs/wp21-packages.md §3). The IR already carries the number mode and the
// target triple, and the recipe the profile, CPU, cross sysroot and C
// compiler. A package's version does not pin its sources, since an edit
// under `node_modules` keeps it, and a module's IR is not its package's
// alone: its entry facts come from its importers' calls (src/analysis/ranges.ts), a
// private function's linkage changes when another module's instantiation
// calls it (`exposeTo`, src/checker/generics.ts), and one module naming `cErrno`
// makes every module's foreign calls capture errno (src/driver/compilation.ts). The
// IR is the whole of what the object depends on, so it decides a hit.

import { CLI, VERSION } from "./branding"
import { dirname } from "../support/paths"
import { runCacheRoot, sha256Hex } from "./run-cache"
import { StringBuilder } from "../support/strings"

/**
 * `runCacheRoot`'s sibling, `$XDG_CACHE_HOME/nish/module` or
 * `$HOME/.cache/nish/module`, by the same rules and for the same reasons.
 * Empty when there is no absolute root, and the link then compiles every
 * module, as it always did.
 */
export const moduleCacheRoot = (): string => {
  const runs = runCacheRoot()
  return runs.length === 0 ? "" : `${dirname(runs)}/module`
}

/**
 * Everything one module's object depends on: the recipe, as the runtime
 * entry's key (`runtimeCacheKey`: the compiler's version, the profile and its
 * flags, `CC` and what `$CC --version` printed, `scripts/build.sh` and the
 * runtime's files), then the module's stem, which names its object, and the
 * SHA-256 of its IR. A digest, not the IR, so an entry holds one copy of the
 * module rather than two and a lookup reads back a few hundred bytes, on the
 * collision resistance the entry's name already rests on. The runtime's files
 * do not change a module's object, but a key that holds them is one already
 * computed for this link, and an edit there costs one recompile of each
 * module, not a wrong object.
 */
export const moduleCacheKey = (recipe: string, stem: string, ir: string): string => {
  const key = new StringBuilder()
  key.add(`${CLI} ${VERSION}\n`)
  key.add("module-object\n")
  key.add(`recipe ${recipe.length}\n`)
  key.add(recipe)
  key.add(`module ${stem}\n`)
  key.add(`ir ${ir.length} ${sha256Hex(ir)}\n`)
  return key.toText()
}
