---
name: A relative import inside std/ inherits the importer's package
overview: A relative import (`./x`, `../x`) is resolved with no package, so `packageOf` reads one off the path, and a checkout's `std/` path has no `node_modules`, which makes the imported module part of the root package. `hostCalls` (`src/panics.ts`) then counts its exported functions as host entry points with no caller contract, and a `std/` module reached that way loses the panic contracts `std/` modules have. #3318 fixed `std/release.ts` by importing by `nish/` path. This plan fixes the class of bug in the resolver, then converts the last relative sibling imports in `std/`.
priority: 100
labels: [follow-up]
issue: 3331
stages:
  - id: s1-inherit
    title: A relative import from a std/ module stays in std/'s package
    goal: A module that a std/ module imports relatively, and that lies inside the library's std/ directory, loads as package `nish` with its `std/...` module name, as it would through a `nish/` specifier, whatever order the program reaches it in; a relative import from the root package, or one that leaves std/, resolves as before. The relative sibling imports in std/gpu/{pipeline,buffer,texture,frame}.wasm32.ts become `nish/gpu/...` imports.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js std_relative_import && node tests/run.js gpu && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/self/goldens.js --update && node tests/nish-cmp.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check
    Owns: src/compilation.ts, std/gpu/*.wasm32.ts, tests/link/std_relative_import*/**, tests/nish-cmp.js, tests/self/goldens/checked/**, docs/LANGUAGE.md, docs/guide/**, docs/reference/**, demos/manifest.json, docs/site/break/**, examples/break-web/help.ts, tests/link/*/expected.caps.json, tests/link/*/expected.panics, docs/security/release.md, docs/security/README.md
    Model: opus
    todos:
      - id: s1-resolver
        content: In the import loop of src/compilation.ts (where `resolveSpecifier` is called with the importing unit in hand), when the importer is a std/ module (package `nish` and `isLibraryFile`) and a relative specifier resolves inside the library's std/ directory, give the target package `nish` and its `std/...` name, so `discover` and `isStdModule` treat it exactly as the `nish/` spelling would. Keep `resolveSpecifier`'s relative branch unchanged for every other importer.
        status: pending
      - id: s1-gpu
        content: Convert the relative sibling imports in std/gpu/{pipeline,buffer,texture,frame}.wasm32.ts to `nish/gpu/<name>` imports (the wasm build already picks the twin), and move any std/ line pins the edit shifts.
        status: pending
      - id: s1-test
        content: Add a tests/link case (wasm32 or a sibling fixture under a library root the harness provides) in which a --deny-panics program reaches a std/ module through a relative sibling import and builds clean; run it with the resolver change reverted and see it fail, as CLAUDE.md's "a test cited for a change fails without it" requires.
        status: pending
      - id: s1-regen
        content: Regenerate the goldens (tests/self/goldens.js --update), docs/reference, the gfx demos manifest and break-web if their inputs moved; run nish-cmp (also --no-sidecars for wasm32 programs) and add narrow DECLARED entries for each corpus program whose IR moves, with the PR's release-note words.
        status: pending
---

# A relative import inside std/ inherits the importer's package

Single stage; the PR `Fixes #3331`.

## Acceptance criteria

1. A program built with `--deny-panics` that reaches a `std/` module only through another `std/` module's relative sibling import builds with no NL panic-contract refusal that the same program spelled with `nish/` imports does not get.
2. A module reached both relatively from `std/` and by its `nish/` specifier is one module: one package (`nish`), one module name (`std/...`), whichever import the program reads first.
3. A root-package program's own relative imports, and a relative import out of `std/` into a non-library path, keep their current package and module name (no change in their IR or diagnostics).
4. No `std/` file imports a sibling by a relative specifier after the change.
5. The new tests/link case fails with the resolver change reverted.
6. CI is green on every shard, and nish-cmp's moved programs each have a DECLARED entry whose words appear in the squash subject.
