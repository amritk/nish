# WP21: Packages

**Status: in progress.** S1, package-scoped symbols, shipped in 0.2.0
([#57](https://github.com/amritk/nish/pull/57)); S2, bare specifiers and the
`nish` export condition, in 0.3.0; S3's resolution diagnostics in 0.9.0
([#178](https://github.com/amritk/nish/pull/178)) and its package identity in
0.10.0 ([#202](https://github.com/amritk/nish/pull/202)). Open: S3's last two
items — a builtin the target has no runtime for, and a compile error attributed
to a dependency — and S4, the build cache, narrowed to the module objects of a
debug build (§3, §12). S5, prebuilt distribution, is deferred (§8).
The rules that shipped are normative in
[LANGUAGE.md](LANGUAGE.md#export-and-import); where this note and
LANGUAGE.md disagree, LANGUAGE.md wins.

The note answers two questions that arrived together — "what would an extra
`exports` condition alongside `cjs` and `esm` look like", and "how should a Nish
package depend on another Nish package" — and its first decision is that they
are *different* questions with different answers. Read
[wp5-modules.md](wp5-modules.md) first (whole-program compilation and the
linkage table are what force §3) and [wp8-interop.md](wp8-interop.md) second
(the artifacts §2 hands a foreign consumer are the ones WP8 generates).

## 1. The two consumers

| Consumer | Wants | Crosses |
| --- | --- | --- |
| **A foreign host** — JavaScript on Node, JavaScript in a browser, C | a built artifact it can load and call | the C ABI, or the N-API / wasm bridges over it ([wp8-interop.md](wp8-interop.md)) |
| **Another Nish program** | the package's *functions*, checked and optimised as if they were its own | nothing: there is no boundary to cross |

A foreign host calls across a wire whose type vocabulary is narrow by
construction (WP8's table). A Nish consumer calls across nothing; it compiles
one program that happens to have been written by two people. Giving both the
same answer is the mistake this note exists to avoid.

## 2. The decision

**Source is the distribution format for Nish. Built artifacts are for foreign
hosts, and — for a Nish consumer — a cache, never a package format.**

One `exports` map states both, because Node's resolution algorithm is worth
reusing and conditions are exactly the shape of "which of these did you come
here for":

```jsonc
{
  "exports": {
    ".": {
      "nish":    "./src/index.ts",      // a Nish consumer: source
      "node":    "./build/index.node",  // JS on Node: the N-API addon
      "browser": "./build/index.mjs",   // JS in a browser: the wasm loader
      "import":  "./dist/index.js",     // plain tsc output
      "require": "./dist/index.cjs"
    }
  }
}
```

Only `nish` asks for the `nish` condition, so a bundler, a type-checker and
Node keep resolving the package exactly as before. The artifact rows are what
WP8's `--emit-napi`, `--emit-dts` and `tsc` already produce. The `nish` row
also carries the number mode, by spelling — `nish-f64`, `nish-i32`, or plain
`nish` for a package correct under either (§6). The spelling is a form of the
project's name, so it lives in `src/driver/branding.ts` as `PACKAGE_CONDITION`, with
`packageConditionFor` spelling the mode-qualified forms.

## 3. Why source, and not a compiled library

Each reason is a consequence of something the project had already decided.

### 3a. Whole-program facts are the performance thesis

`analyzeFunctions` runs over every module at once, keyed by LLVM symbol, and an
imported function's `declare` carries exactly the exporter's attributes
([wp5-modules.md](wp5-modules.md), "Imported functions in IR"). That is what
lets the optimiser fold, hoist or drop a call into another module as if it were
local, and why non-exported functions get `internal` linkage (WP15 §3). A
prebuilt library severs all of it: the consumer gets an opaque symbol with no
facts, which gives up the mechanism WP9 and WP15 were spent buying.

### 3b. A generic has no code until somebody instantiates it

Generics are monomorphised from call sites
([wp18-generics.md](wp18-generics.md) §3a), so `sum<T>` has nothing to compile
until a consumer asks for `sum<i32>`. Any binary format would ship the template
as source anyway.

### 3c. `number` is a compile-time ABI

`--number-mode i32|f64` decides what `number` *is*, so a package built in one
mode cannot be called from the other. Prebuilding means the cross product
`{i32, f64} × {x86_64, aarch64, wasm32} × {speed, size, debug}` — eighteen
artifacts per release for source that compiles in milliseconds.

### 3d. Source gets dead-code elimination that a library cannot

Everything a consumer never calls is `internal` and LLVM drops it; a prebuilt
object can only be dropped whole.

### The cost, stated honestly

Compile time grows with the transitive dependency tree, the C++ and Rust cost.
S4 is the mitigation, and it is a cache, not a change of format. It is
narrower than this note first planned. The plan was an entry per package,
keyed by (package version, number mode, target, profile, compiler version).
No such key can hold, because a package's compiled code is not its own:

- **Entry facts come from the importers.** The closed-world range analysis
  (`src/analysis/ranges.ts`) narrows a function's parameters by what its callers pass,
  and those callers are in the program that imports the package. The same
  package version compiles to different code under two programs.
- **Linkage comes from the importers.** A private function that another
  module's instantiation calls is given a program-wide symbol (`exposeTo` in
  `src/checker/generics.ts`), so whether a dependency's function is `internal` depends
  on which generics the program instantiates.
- **One module changes every module's calls.** When any module names
  `cErrno`, every foreign call in the program captures errno (`capturesErrno`,
  set program-wide in `Compilation.analyze`, `src/driver/compilation.ts`).
- **A version does not pin the sources.** An edit under `node_modules` keeps
  `package.json` as it was, so a key with the version in it would serve the
  old object for the new source.

What S4 keeps instead is WP52's module cache
([wp52-run-rebuilds.md](wp52-run-rebuilds.md)), which is keyed by each
module's IR. The front end still reads, checks and emits the whole program
every build, which is what produces the facts above. Then, in the debug
profile, every module whose IR is unchanged links the object it compiled to
last time, a dependency's modules as much as the program's own. Number mode
and target already live in the IR, and the profile, CPU, cross sysroot and C
compiler in the recipe the key names, so the IR decides a hit (§12). The
speed, size and profile-guided links stay uncached: they compile to LTO
bitcode for one whole-program link, which no per-module object can stand in
for.

## 4. What a source package may contain

A package's public surface is whatever `export` accepts
([wp5-modules.md](wp5-modules.md)). A library package must not declare
`export const main`, because a package is never the entry. Internals are
unrestricted: a package consumed as source may take and return classes,
`T | null`, `string[]`, `Result<T, E>` — the narrowness of §1 constrains the
artifact rows, not the `nish` row. The package a JS host sees through
`--emit-napi` is a narrowed projection of the one a Nish consumer sees.

## 5. What blocked this

Three things, all in the compiler rather than in packaging. All three are
closed or mostly closed; §9–§11 say how.

### 5a. The symbol namespace was flat (**closed by S1**)

Two modules defining the same name — exported or not — was an error, because
`analyzeFunctions` keys the whole-program fact fixpoint by symbol, so a
duplicate would hand each function the other's attributes: a miscompile, not a
link failure. Two unrelated packages that both kept a private `helper()`
could not have compiled together. Symbols became package-scoped (§9). Inside
one package the same rule held until WP57 S1, which qualifies a clashing
private function by its module (`tests/link/duplicate_internal`,
[wp57-module-scoped-names.md](wp57-module-scoped-names.md) §4).

### 5b. `import` has no bare specifiers

**Closed by S2.** `nish:fs`-style specifiers name builtins and resolve to no
file. `nish/<module>` names a standard-library module and is short-circuited to
the `std/` beside the running compiler — a deliberate narrowing, since
`package.json`'s `"./*": "./std/*.ts"` makes it a package self-reference and the
`std/` that shipped with this binary is the one right answer. The general case,
`import { blake3 } from "@scope/hash"`, resolves through Node's own algorithm
with the `nish` condition, deliberately *not* inventing a resolver, lockfile or
registry, all of which npm already has (§10).

### 5c. Compatibility has to be a diagnostic, not a miscompile

A package states the number modes it supports and the compiler it needs; a
consumer that does not match gets an error naming both sides and the field that
said so (§11).

## 6. How a package says it is Nish

The `nish` condition is the whole answer. Its presence is the claim, its value
is the entry module, and its *absence* is what lets a bare import of an ordinary
npm package fail with "has no Nish entry point" rather than a module-not-found
that reads like the consumer's own mistake (`tests/link/package_not_nish`).

### The number mode goes in the condition

The mode is the one semantic flag a package can be wrong about without saying
so. `bench/strbuild.ts` divides once — `const step = (count + 31) / 32; //
ceil(count / 32)` — which is true in i32 mode, where `/` truncates, and false in
f64 mode. Compiled both ways the program builds, runs and exits 0, printing
**806394** in i32 mode and **2410293** in f64. Most f64 code fails loudly in i32
mode (`Math.sqrt` on an i32, a `1.5` literal), so the silent window is narrow —
division and what is built on it — but inside it the failure is a wrong answer,
which is exactly what a package boundary should catch.
[wp9-optimisation.md](wp9-optimisation.md#what-the-number-mode-costs) has the
rest of the mode comparison.

So the mode rides in the condition rather than in metadata:

```jsonc
"exports": { ".": { "nish-f64": "./src/index.ts" } }   // f64 only
"exports": { ".": { "nish":     "./src/index.ts" } }   // correct under either
```

`--number-mode f64` asks for `["nish-f64", "nish"]` and i32 for
`["nish-i32", "nish"]`, so a mismatch is a *resolution* failure, before a byte
of the dependency is checked, with no sidecar to keep in sync. That list is
asked **in that order, whichever order the manifest declares the two in** — the
one place the reader departs from Node (`tests/link/package_mode_order`,
`package_mode_order_f64`). Declaration order is right for rival conditions;
`nish-f64` is not a rival of `nish` but `nish` refined by the mode, and under
declaration order a package writing `nish` above `nish-f64` would ship f64
source that is never compiled, with nothing said. The resolver reads the
`exports` object itself rather than delegating, because the good message
("supports Nish in f64 mode only; this program is compiling in i32") needs to
know which conditions the package *does* offer.

### The other two need no declaration either

- **Runtime capabilities** are not the package's to declare: the compiler
  knows the target and which builtins the whole program touches, so "`@scope/hash`
  calls `readFileSync`, which the freestanding wasm profile has no runtime for"
  is a whole-program diagnostic, not a manifest field.
- **A compiler version floor** goes in `"engines": { "nish": ">=x" }`, the slot
  npm already has.

The `--emit-manifest` sidecar of the first draft was therefore not built. The
rule: **a fact the compiler can recompute is not metadata.** Package metadata
earns its place only where resolution must happen *before* the compiler can
look — true of the mode, false of everything else here.

The root package's `"nish"` field (`noPanic`, `capabilities`;
[wp36-capability-policy.md](wp36-capability-policy.md#3-the-manifest); and
`host`, the page's
[host modules](guide/using-nish/interop.md#functions-the-page-supplies-host-modules))
does not break that rule: it is a policy the program's owner chooses, not a
fact about the code, and it is read from the root manifest only, never a
dependency's.

### Why none of this is a trust boundary

The consumer's build re-establishes Nish-safety from source every time, and the
compiler is the verifier, so a package whose condition lies is caught on the
first compile that uses it. Everything above is an *error-quality* feature, not
a correctness or security boundary, which is also why nothing here needs a
signature or a registry.

One diagnostic obligation follows: when a dependency's source fails to compile,
the message must say so, because the reader's next move is an upstream bug
report, not a hunt through their own code. That obligation is still open (§8).

## 7. What this note does not decide

- **Diamond dependencies.** If A wants `hash@1` and B wants `hash@2`, a `Point`
  from each is a different type. What is decided is the diagnostic: a package is
  its real directory, a program compiles one copy, and one name at two real
  directories is refused in those words (`NL3029`,
  `tests/link/package_two_dirs`). Linking both copies, or merging two copies of
  one version by their manifests, would each turn a refusal into an acceptance,
  so either stays open without breaking a program.
- **Whether the compiler or a separate tool resolves.** The compiler reads
  `node_modules`; a thin resolver handing `nish` a flat file list is the
  less-coupled alternative.
- **Prebuilt closed-source distribution** (S5). If ever needed, the shape is a
  `.d.nish.json` sidecar of signatures *plus* proven attributes, so the
  importer's `declare` keeps its facts. It costs generics and pins the mode and
  target, and should not be built until somebody asks for it by name.
- **Supply chain.** Source packages mean compiling third-party code, as every
  TypeScript project does; they also remove the `postinstall` step native npm
  packages need, so the surface gets *smaller*.

## 8. Stages

| | Stage | Status |
| ---: | --- | --- |
| S1 | Package-scoped symbols (§5a) | **Shipped**, 0.2.0, #57. §9. |
| S2 | Bare specifiers and the `nish` condition (§5b) | **Shipped**, 0.3.0. §10. |
| S3 | The boundary diagnostics (§5c, §6) | **Shipped.** Resolution half 0.9.0, #178; identity half 0.10.0, #202; the hostless-builtin refusal and dependency attribution after them. §11. |
| S4 | The build cache | **Narrowed** by the owner's decision on #1911: no per-package key, for §3's four reasons. A debug build, `nish run` or `--profile debug --link`, links each unchanged module's object, a dependency's included, from WP52's IR-keyed module cache. The front end and the speed, size and PGO links stay uncached. §12. |
| S5 | Prebuilt distribution | Deferred, possibly permanently (§7). |

**S3 was the stage to resist over-building**: §6 talked one manifest out of
existence, and everything left in it was a message rather than a file. Each of
its last two items is a diagnostic for a program that already fails, so neither
withdraws anything (§11b).

## 9. S1 as built: package-scoped symbols

**The root package's prefix is empty.** Qualifying every symbol (as
`pkg@version.symbol` or a content hash) would have moved every golden `.ll`, the
`--emit-header` asm labels and the interop sidecars to buy nothing for
single-package programs. Instead, a module under `node_modules/<name>/` (or
`@scope/<name>/`) belongs to that package, and each function, method and
constructor it declares is emitted as `<mangled package name>.<name>` — the `.`
`Point.shifted` already uses, so `--emit-header` declares it with an asm label
as it always declared a method. A one-package program emits byte for byte the IR
it always did; a prefix appears only where a second package does.

The qualification happens in one place, `Checker.qualifySymbols` at the end of
pass 1, so a free function, a method and a constructor are scoped by the same
line and `analyzeFunctions` did not change: the key it used stopped being a bare
name. Generic instantiations are minted after that walk, so their symbols carry
the prefix from the moment they are minted — the *template's* package, not the
instantiating module's, since importing a generic was allowed in 0.4.0
([#111](https://github.com/amritk/nish/pull/111);
`tests/link/package_generic`, `package_generic_class`,
`package_generic_import`).

A module's package is read off its path, and the entry's own package directory
*is* the root package — comparing directories rather than looking for
`node_modules` in the path is what stops an entry that itself lives inside
`node_modules/<pkg>` from being taken for a dependency. Since S2 a module
reached by a bare specifier is in the package whose manifest the resolver read;
the path rule still answers relative imports into `node_modules` and a
dependency's own relative imports (`src/driver/packages.ts`).

### 9c. Where S1 deliberately stops

- **An exported struct's name is program-wide.** `%struct.<symbol>` is a
  module-level LLVM type and a struct is identified by its symbol, so two
  packages that both export a `Node` would silently share one type. The
  compiler refuses it, naming both packages (NL3009). A private `Node` in
  either package is qualified by its module since WP57 S3d, prefix and all, so
  that pair builds (`tests/link/two_packages_struct`,
  `class_private_package`). Before S3d every such pair was refused.
  [#197](https://github.com/amritk/nish/pull/197) closed the same hole inside
  one package (NL3028), and an instantiated generic's symbol is held to the
  same rule (NL3013).
- **Versions are not in the identity**: reading one means reading a manifest,
  which §6 refused.
- **The mangling is not injective** (`@scope/hash` and `scope_hash` share a
  prefix), which is harmless because the clash check runs over the *qualified*
  symbols and refuses by name.

`tests/link/two_packages/` is the proof: two packages and the root each keep a
private `helper()`, two export `scale()`, every `helper` computes something
different, and the binary exits 7 only if each call reached its own.

## 10. S2 as built: bare specifiers and the `nish` condition

### 10a. What resolves, and what it resolves to

A specifier is split into a package name and an `exports` subpath
(`@scope/hash/blake3` is `@scope/hash` and `./blake3`). `node_modules/<name>` is
looked for in the importing file's directory and every directory above it, and
the file compiled is the one the `exports` map offers for the condition list of
§6, mode-qualified first whatever the declaration order. Downstream of
resolution the module is compiled like any other — §3 in one sentence.

**The walk is spelled, not computed.** The compiler has no `process.cwd()`
(module identity is the path as written, WP19 §A3), so above the entry's
directory it climbs as `..`, `../..`, and lets the operating system resolve
those (`parentDirectory` in `src/driver/compilation.ts`). It cannot recognise the
filesystem root (`/..` is `/`), so a limit of 256 levels ends it; that keeps a
failed resolution near 10 ms, where probing PATH_MAX's worth of levels cost
1.8 s of kernel time. `tests/link/package_above` is the ordinary npm layout
compiled from the subdirectory.

**Node steps over a directory already called `node_modules`**, and the compiler
does so wherever the module's *name* spells one, including every dependency's
own imports. Above the name's own root it cannot tell that `..` is a
`node_modules` (there is no `getcwd`, and `nish:fs` has no `statSync`), so it
searches it. That changes an answer only where `node_modules/node_modules/<pkg>`
exists, which npm does not produce (`tests/link/package_doubled`: found from
inside, refused from the root).

### 10b. The manifest reader

`src/driver/manifest.ts` is a narrow scan, not a JSON parser — the compiler compiles
itself and has no `JSON.parse`, and the scan's limits are written down rather
than left to be discovered: only the `nish` conditions are honoured (`default`,
`import` and `node` are JavaScript), a subpath is an exact key rather than a
`"./*"` pattern, a target is a string beginning with `./` with no `..` segment
and no escape, and Node's one-entry shorthand (a condition map with no
`.`-prefixed key) is read. The scan answers with what it found before the first
thing it cannot read past; only when that is nothing does a second, complete
walk of the same grammar decide whether the manifest is malformed (§11). The
root package's `"nish"` policy field is read strictly and separately (#458).

### 10d. What S2 deliberately stops short of

- **Package identity is the real directory** ([#202](https://github.com/amritk/nish/pull/202)),
  as Node and `tsc` (`preserveSymlinks: false`) decide it. A module is the file
  `realpathSync` names, so a symlinked package — pnpm's layout, and npm's when
  it cannot hoist — is one package (`tests/link/package_symlink`), and a
  workspace package's relative imports stay in it
  (`tests/link/package_workspace`). A directory no link leads through keeps the
  spelling the walk found it by, so programs without links name every module as
  before. One name at two real directories is `NL3029`, naming both directories
  and versions; that covers npm's duplicate copies and §7's diamond alike.
  Identity by manifest (`name@version`) is left for later on purpose: it would
  only turn that refusal into an acceptance for two copies of one version.
  What stays lexical is a relative specifier: `./x` is joined to its importer's
  *name*, not its real directory.
- **No cache** (S4, §12).
- **A target that names a directory is a missing module**, at the specifier
  (`tests/link/package_dir_target`); a `package.json` that is a directory is
  stepped past (`tests/link/package_dir_manifest`). The second needed a runtime
  fix: the runtime's file read (then `nish_read_file_or_null`, now
  `nish_read_into`) refuses a directory, since `open` accepts one and `lseek`
  answers `LONG_MAX`.
- **A dependency's exports are not the program's C ABI.** `--emit-header`,
  `--emit-dts` and `--emit-napi` declare the root package's functions (§4); a
  dependency's function reaches a host through a re-export from the root
  package, which waits on `export { f } from "pkg"` — refused today by
  [LANGUAGE.md](LANGUAGE.md) — rather than on a stage here.
  **2027-01-01 ([#4383](https://github.com/amritk/nish/issues/4383)):** of the root
  package, they declare the exported functions of the files the command line names, or
  every function under `--no-strict-exports`.

## 11. S3 as built

S2 answered every failure to find a Nish entry point with one sentence. S3
gives each cause its own message and its own `--json` code, so a tool can tell
them apart without reading prose:

| Code | Cause | Case |
| --- | --- | --- |
| `NL3017` | The entry offers only the other mode's condition, named with both modes. | `tests/link/package_other_mode`, `package_other_mode_f64` |
| `NL3018` | `engines.nish` is a floor above this compiler, named with both versions. | `tests/link/package_engines_floor` |
| `NL3019` | `engines.nish` is not a range this compiler reads. | `tests/link/package_engines_range` |
| `NL3020` | No Nish condition in any spelling — §6's `lodash` case. | `tests/link/package_not_nish`, `package_no_condition` |
| `NL3021` | The manifest is not well-formed JSON *and* no entry could be read from it; named with path, line and column. | `tests/link/package_malformed` |
| `NL3029` | One package name at two real directories (§10d). | `tests/link/package_two_dirs`, `package_two_dirs_unversioned` |
| `NL3014` | Anything else: no `exports`, no such subpath, a shape the reader does not follow (a nested condition object included). | `tests/link/package_no_subpath`, `package_nested_condition` |

The reasoning that still governs the code:

- **The order is part of the rule.** The floor is read first, whether or not an
  entry resolves — a package that names a newer compiler has said this one
  should not be trusted with its source. Then the entry; and only when there is
  none, whether the manifest is JSON at all, because the narrow reader stops at
  the first break and any other answer about a broken manifest is a guess.
- **The floor is `>=X.Y.Z` or `>=X.Y` and nothing else.** A caret, a tilde, an
  upper bound, a `||` or a bare version is refused rather than read as met: a
  floor the compiler cannot read is one it cannot claim to meet. It is compared
  with `VERSION` in `src/driver/branding.ts`, prerelease tag ignored, and
  `tests/nish/cli.ts` tests the boundary at the compiler's own version so the
  test moves with each release.
- **A mode mismatch is recognised by the other mode's condition alone**, after
  this mode's and plain `nish` are both absent — so `nish` beside `nish-f64`
  compiles in i32.
- **NL3014's wording is what the compiler came away with** — "its `exports`
  gave this compiler no file to compile for `.`" — rather than "declares no
  `nish` condition", which the mode ranking can make false.

### 11b. The last two diagnostics

**A builtin with no runtime on the target** is a whole-program refusal, made
after every module is checked (`Compilation.refuseHostlessBuiltins`), not at
the import. On `--target wasm32` without a WASI sysroot, the analysis's facts
for the program's roots — `main` and every exported function of the root
package — are read for the capabilities a freestanding module cannot have
(`hostlessOnFreestandingWasm` in `src/capabilities/capabilities.ts`: clock, entropy, env,
fs.read, fs.write, process.spawn, signal, tty; `net` is refused at every call
but `netMss`, which a wasm build compiles to `-1`). For each one reached, the
first root's witness chain names the builtin, the chain, and — walking the
chain back — the dependency whose function calls it:

```text
error: `getenv` reaches the operating system, and a wasm32 build has none to reach; the dependency `pkg_conf` calls it in `load` — the chain that reaches it: …
```

It shares NL2404's wording and code with WP34 N3's call-site refusals, which
still catch the host builtins at the call. Deciding by reachability is what lets
a wasm program import `nish/cli` — whose terminal probe calls `getenv` — and
never be refused for a function it does not reach (`tests/run.js`,
"wasm-hostless"). Cases: `tests/link/package_wasm_hostless`,
`wasm_hostless_own`, `tests/cases/reject_read_file_wasm`.

**A compile error inside a dependency says so.** `discover` marks each module
that is not in the root package and not the standard library (judged by its
resolved location, so a dependency named `nish` is still a dependency) with its
package name and version (`SourceFile.dependency`, `dependencyVersion`). A
diagnostic located there gains one line,

```text
  = note: this is in the dependency `pkg_broken` 0.3.1, not in this program's own source
```

and its `--json` object a `"package"` field, so a tool can route the report
without reading the path (`tests/link/package_dependency_error`).

**Where it stops.** `process.argv` and console output carry no capability, so a
freestanding wasm program that uses them still fails at the link, with the
linker's undefined symbol rather than this message.

## 12. S4 as built

A `--profile debug --link` build hands `linkProgram` (`src/compile.ts`) each
emitted module's IR, as `nish run` does. `stageModules` then looks each one up
in `$XDG_CACHE_HOME/nish/module`. A hit's object is copied into a new staging
directory inside that root, and `scripts/build.sh --module-objects` links it
without compiling the module. After a link that succeeded, `keepModules` moves
each object it did compile into its entry. The staging directory is removed
either way. It is never the directory of the `.ll` files, which under `--link`
is the caller's: an object left there under a module's name would otherwise be
linked as that module's.

The key is WP52's, unchanged: the recipe (the runtime cache's key, which names
the profile, CPU, `-g`, threads, arena flags, cross triple and sysroot, and
the C compiler and its version), the module's stem, and the SHA-256 of its
IR. No package version, number mode or target enters it apart from the IR
(`src/driver/build-cache.ts`). `linkProgram`'s gate stages and keeps objects under
the debug profile alone, so a speed or size link compiles every module and its
binary is what `scripts/build.sh` links without a cache; a profile-guided link
is speed or size, since `pgoProblem` refuses one under debug.

The `module cache:` checks in `tests/run.js` pin it:

- "a warm debug `--link` compiles no module and its binary equals a cold one
  byte for byte";
- "an edit to a package's source under node_modules, its version unchanged,
  recompiles that module alone under `--link`";
- "a debug `--link` stages objects in the cache root, not beside the `.ll`
  files, and removes them after";
- "`--profile speed --link` neither reads nor writes the module cache".
