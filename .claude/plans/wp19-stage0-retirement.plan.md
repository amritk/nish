---
name: WP19 — stage0 retirement, output stems from package-relative names
overview: Stage0 is deleted and 0.7.0 shipped without it. The one open item is making a package module's output file stem come from its package-relative name so stems no longer depend on the install location; it is deferred.
spec: docs/wp19-stage0-retirement.md
priority: 80
labels: [deferred]
issue: 1874
stages:
  - id: s2-output-stems
    title: WP19 S2 — output file stems taken from package-relative names
    goal: Compilation.outputStems derives a package module's stem from its package-relative name, so the `.ll` file names `-o <dir>/` writes (and the module cache's key, which holds the stem) do not depend on where the package is installed. Under the decision's default, the module's IR name (`; ModuleID`, `source_filename`) becomes package-relative too, so its IR does not depend on the install location or the working directory either.
    verification: node tests/run.js link && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    labels: [deferred]
    issue: 1885
    todos:
      - id: s2-stem-rule
        content: Specify the package-relative stem rule and how it stays distinct from the existing _n suffix in docs/wp19-stage0-retirement.md section 5a item 5 — see WP19 S2 — output file stems taken from package-relative names
        status: pending
      - id: s2-outputstems
        content: Change Compilation.outputStems in src/driver/compilation.ts to take a package module's stem from its package-relative name, keeping the _n suffix for a collision — see WP19 S2 — output file stems taken from package-relative names
        status: pending
      - id: s2-tests
        content: Add a check with the same package installed at two paths whose non-`..` segments differ (app/node_modules/pkg and app/node_modules/dep/node_modules/pkg), its module's basename shared with an entry-side module so outputStems takes the path branch, asserting identical file names (and, under the default, identical IR) — run it once against the seed first and see it fail, since a package with a unique basename or one hoisted above the entry already gets the same stem today — see WP19 S2 — output file stems taken from package-relative names
        status: pending
      - id: s2-goldens
        content: Regenerate tests/self/goldens/checked and run tests/nish-cmp.js, adding DECLARED entries for any corpus IR that moves — see WP19 S2 — output file stems taken from package-relative names
        status: pending
---

# WP19 — stage0 retirement, output stems from package-relative names

## Context
Stage0 was deleted in #150 and 0.7.0 is the first release without it; see [the design note](../../docs/wp19-stage0-retirement.md). One box is left and it is deferred (#1874; the stage is #1885).

## WP19 S2 — output file stems taken from package-relative names
Spec: [design note §5a item 5](../../docs/wp19-stage0-retirement.md) (`outputStems` under `-o <dir>/`).
A module's stem is its basename unless another module shares that basename; then it is its path relative to the entry's directory with every `.` and `..` segment dropped (`pathStem`), and since #198 a later module that still collides gets `<stem>_<n>`. So a stem already ignores the working directory and a hoisted install, and depends on the install location only when the basename collides and the path differs below the entry. Probed with the 0.73.0 seed and `-o out/`, entry `app/main.ts` importing `./util.ts` and package `pkg`'s `util.ts`:

| `pkg` installed at | Stem | `; ModuleID` |
| --- | --- | --- |
| `app/node_modules/pkg`, compiled from `app/` | `node_modules_pkg_util` | `node_modules/pkg/util.ts` |
| `node_modules/pkg` (hoisted), compiled from `app/` | `node_modules_pkg_util` | `../node_modules/pkg/util.ts` |
| `app/node_modules/pkg`, compiled from the parent as `app/main.ts` | `node_modules_pkg_util` | `app/node_modules/pkg/util.ts` |
| `app/node_modules/dep/node_modules/pkg` | `node_modules_dep_node_modules_pkg_util` | not compared |

The stem never reaches the IR (`emitProgram` is not handed it), so changing `outputStems` alone moves file names and the module cache's key, not IR. The IR's name is the module's `ModuleUnit.name`, which is package-relative for `std/` (`std/text.ts`, §A7) but for a package under `node_modules` is the path from the working directory, so the IR of one package differs by install location and by the directory the compiler is run from. The note ties keeping the working directory out of the IR to reproducible builds (§A3), and the module cache hashes the IR, so today a `nish run` from another directory misses every package module's entry.

### Decision needed — the IR name of a package module

1. **(Recommended)** Name a package module by its package-relative name (`pkg/util.ts`) as `std/` modules are, and take its stem from that name. The IR, the file names and the module cache's key then depend on neither the install location nor the working directory. A diagnostic or `-g` line that must point at the file on disk keeps the path; the IR's name and every place the IR prints it (`; ModuleID`, `source_filename`, a panic site's location, as `std/text.ts:L:C` is today) and the stem change. It moves the IR of every corpus program that imports a package (nish-cmp `DECLARED` entries) and costs nothing at run time.
2. Stems only: change `outputStems` and leave `; ModuleID` as the working-directory path. Smaller, but a build still differs by where it was run, and the module cache still misses across directories.

If this is skipped, the stage takes option 1.

This changes `src/`, so it follows the rolling freeze and the `wasi` and `performance` runs in CLAUDE.md.
Likely files: `src/driver/compilation.ts` (`outputStems` near line 5468, `pathStem` near line 5585, the resolver that sets a package module's `name`), `src/codegen/ir.ts` (`sourceFileName`), `tests/link/` or `tests/run.js`, `tests/self/goldens/checked/`.
