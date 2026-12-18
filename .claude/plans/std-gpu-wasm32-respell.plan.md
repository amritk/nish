---
name: std/gpu wasm32 twins import each other by nish/ path, type-checked against the twins
overview: tsconfig.json maps `nish/*` to the native modules, so a std/*.wasm32.ts file that imports `nish/gpu/<name>` type-checks against the native twin (26 TS2345 errors when the std/gpu wasm32 relative imports are respelled). #3344 kept a std/ relative import in package `nish`, so the wasm32 files still reach each other by `./<name>.wasm32`. This plan adds a wasm32 type-check whose `nish/*` prefers the `.wasm32` twin, respells the relative sibling imports, and re-pins the relative-import rule, which tests/link/std_relative_import then no longer reaches.
priority: 100
labels: [follow-up]
issue: 3368
stages:
  - id: s1-respell
    title: std/gpu wasm32 twins import each other by nish/ path
    goal: Every std/*.wasm32.ts file type-checks under `npm run check` against the wasm32 twins of the `nish/` modules it imports (a tsconfig whose `paths` maps `nish/*` to `./std/*.wasm32` first, then `./std/*`), the wasm32 files leave the native tsconfig, and the relative sibling imports in std/gpu/{buffer,texture,frame,pipeline}.wasm32.ts become `nish/gpu/<name>`. The resolver rule of #3344 (a std/ relative import stays in package `nish`) keeps a check that fails with that rule reverted.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/run.js std_relative_import && node tests/run.js gpu && node tests/self/goldens.js --update && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check
    Owns: tsconfig.json, tsconfig.wasm32.json, package.json, std/gpu/*.wasm32.ts, scripts/gen-reference.mjs, tests/run.js, tests/link/std_relative_import*/**, src/compilation.ts, tests/nish-cmp.js, tests/self/goldens/checked/**, docs/reference/**, scalar.config.json, demos/manifest.json, docs/site/break/**, examples/break-web/help.ts, tests/link/*/expected.caps.json, tests/link/*/expected.panics, tests/wordings/*.err, docs/reference/diagnostics/**
    Model: opus
    todos:
      - id: s1-tsconfig
        content: Add tsconfig.wasm32.json with tsconfig.json's compiler options, `paths` `"nish/*": ["./std/*.wasm32", "./std/*"]`, and the files runtime/nish.d.ts plus every std/**/*.wasm32.ts; exclude std/**/*.wasm32.ts from tsconfig.json; make package.json's `check` run both (`tsc -p tsconfig.json && tsc -p tsconfig.wasm32.json`). A prototype of exactly this, with the respelling below, exits 0 under the pinned TypeScript.
        status: pending
      - id: s1-respell
        content: Respell every relative `./<name>.wasm32` import in std/gpu/buffer.wasm32.ts (7), texture.wasm32.ts (7-10), frame.wasm32.ts (16-19) and pipeline.wasm32.ts (14) as `nish/gpu/<name>`, merging with the file's existing `nish/gpu/...` imports only where that keeps every line count, so no std/ line pin moves. If a line count does move, regenerate each pin CLAUDE.md lists from the compiler's output.
        status: pending
      - id: s1-reference
        content: Make scripts/gen-reference.mjs type the wasm32 files against their twins (its TypeDoc `paths`, or entry points split by tsconfig) so `node scripts/gen-reference.mjs --check` passes with no new warning and no reference page changes beyond what the respelling itself moves.
        status: pending
      - id: s1-repin
        content: tests/link/std_relative_import reaches std/ relatively only through frame.wasm32.ts's sibling imports. Add a tests/run.js check that copies a package (bin/nish, scripts, runtime, std, as the copied-package check near tests/run.js:15043 does), restores one relative sibling import in the copy's std/gpu/frame.wasm32.ts, compiles tests/link/std_relative_import/main.ts with the case's args, and expects the case's expected outputs; run it once with resolveImport's std/ branch (src/compilation.ts ~1294) reverted and see it fail. Point that branch's comment and the link case's description at the new check. Every spawnSync gets a timeout.
        status: pending
      - id: s1-regen
        content: Regenerate the goldens (node tests/self/goldens.js --update), docs/reference, demos/manifest.json and break-web if their inputs moved; run nish-cmp (also --no-sidecars) and add narrow DECLARED entries for each corpus program whose IR moves, with the PR's release-note words.
        status: pending
---

# std/gpu wasm32 twins import each other by nish/ path

Single stage; the PR `Fixes #3368`. `package.json` is a CODEOWNERS path, so
the PR waits for the owner's merge.

## Acceptance criteria

1. No std/ file imports a `.wasm32` sibling by a relative specifier.
2. `npm run check` type-checks every std/*.wasm32.ts file against the wasm32
   twins of its `nish/` imports, and fails on a wasm32 file whose call does not
   match its twin's signature.
3. tests/link/std_relative_import's outputs are unchanged, and the rule that a
   std/ relative import stays in package `nish` is pinned by a check that fails
   with that rule reverted.
4. `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`,
   `node scripts/gen-reference.mjs --check`, `node examples/break-web/build.mjs --check`
   and `node examples/gfx/demos/build.mjs --check` pass.
5. CI is green on every shard, and nish-cmp's moved programs each have a
   DECLARED entry whose words appear in the squash subject.
