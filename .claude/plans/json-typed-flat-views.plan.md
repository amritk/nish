---
name: Typed JSON on the web — flat views over wasm
overview: A page that decodes JSON with nish/json-typed in wasm today pays to get the result out (re-encode to JSON and JSON.parse it again). Instead, wasm writes the decoded, coerced object once as a flat position-independent buffer, the generated loader hands the page a typed view over it, and generated view classes read fields, nested objects, lists and maps through getters, with a .d.ts. Fix the wasm-host hash-seed link gap first, keep re-encoding as the fallback, and make the views safe to hold in Vue and React state.
priority: 380
issue: 3692
stages:
  - id: s1-wasm-hash-seed
    title: Flat views S1 — A wasm32 program that hashes links and seeds its key from the host
    goal: A wasm32 program whose Map or Set seeds a hash key links with no shim under --profile wasm and wasm-host, and gets its key from crypto.getRandomValues through one import that only such a program declares.
    verification: node tests/run.js wasm-host && node tests/run.js host-import && node tests/run.js page && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/nish-cmp.js --no-sidecars && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 3693
    todos:
      - id: s1-emit-seed
        content: Make the seeding emitter in src/features/collections/emit.ts, on a wasm32 target without WASI, define the key globals and declare the nish entropy import in the module's own IR instead of calling getentropy — see Flat views S1
        status: pending
      - id: s1-loader-import
        content: Supply the entropy import in every loader generateWasmLoader in src/interop/wasm.ts writes (the plain path that passes no imports included) and in runtime/page-gfx.mjs, only when the module imports it — see Flat views S1
        status: pending
      - id: s1-tests
        content: Add tests/run.js checks that a string-keyed and an integer-keyed Map program build for wasm and wasm-host and run through the generated loader with keys that differ between two runs, and that a program with no hashing collection declares no entropy import — see Flat views S1
        status: pending
      - id: s1-pins
        content: Regenerate examples/break-web and demos/manifest.json, add DECLARED entries for any wasm32 program nish-cmp moves, and add the import to docs/security/wasm-host.md citing the check that fails with a constant key — see Flat views S1
        status: pending
      - id: s1-bench-shim
        content: Delete bench/json-views/hashkey-wasm.c and the bench.random32 import from bench/json-views/bundle.mjs and harness.mjs — see Flat views S1
        status: pending
  - id: s2-flat-format
    title: Flat views S2 — The flat format, written down and checked against the field kinds
    goal: docs/json-flat-views.md fixes the byte layout of every typed-JSON field kind and option, the header and the reader rules, and a check fails when a field kind has no row, so S3 and S4 build one format from one page.
    verification: node tests/run.js json && node docs/check-links.mjs && npm run lint && npm run lint:dead
    issue: 3694
    todos:
      - id: s2-layout
        content: Write docs/json-flat-views.md with the header, the record rules and one layout row per JSON_FIELD_ kind in src/features/json/typed.ts and per option (nullable, optional, presence, rename, unwrap, rest, JsonRaw, JsonNumber) — see Flat views S2
        status: pending
      - id: s2-reader-rules
        content: State the reader rules and the toObject and toJSON forms in docs/json-flat-views.md — see Flat views S2
        status: pending
      - id: s2-kind-check
        content: Add a tests/run.js json check that every JSON_FIELD_ constant in src/features/json/typed.ts has a row in docs/json-flat-views.md, failing on a kind with none — see Flat views S2
        status: pending
  - id: s3-flat-writer
    title: Flat views S3 — jsonFlat, a per-class flat writer the compiler generates
    goal: jsonFlat(value) in nish/json-typed writes a decoded object, strict or coerced, as one flat buffer in the S2 layout, from one generated function per class as jsonEncode is, with jsonEncode's depth and cycle rule.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars && NISH=build/nish bash docs/cookbook/regen.sh --check && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 3695
    todos:
      - id: s3-std-decl
        content: Append jsonFlat, JsonFlat and the checked JsonFlatWriter to std/json-typed.ts after its last declaration, documented, and route it through jsonRouteRole in src/features/json/typed.ts and src/checker/program.ts — see Flat views S3
        status: pending
      - id: s3-call-sites
        content: Teach every site that special-cases jsonEncode about jsonFlat — src/analysis/attributes.ts, src/analysis/inline-arrays.ts, src/codegen/emit.ts and the callee check in src/features/json/emit.ts — see Flat views S3
        status: pending
      - id: s3-emit
        content: Add PART_FLAT, PART_FLAT_ARRAY and PART_FLAT_MAP to src/features/json/emit.ts and a flat body per class beside emitJsonEncodeBody, with one switch over every field kind that refuses a kind it does not write — see Flat views S3
        status: pending
      - id: s3-tests
        content: Add tests/link/json_flat (native, strict and coerce, expected.out pinning the buffer bytes, a too-deep and a self-holding value answering the error), a golden .ll case registered with tests/differential/goldens.js, and a negative whose expected.err provokes the new refusal code — see Flat views S3
        status: pending
      - id: s3-docs
        content: Add the jsonFlat rule to docs/LANGUAGE.md beside Typed JSON, its cookbook entry, the typed-JSON text in docs/guide/using-nish/standard-library.md, and regenerate docs/reference — see Flat views S3
        status: pending
  - id: s4-js-views
    title: Flat views S4 — JsonFlat crosses the loader as generated views with a .d.ts
    goal: An export that returns JsonFlat<T> reaches the page as a typed view of T, generated into the --emit-dts loader and .d.ts, so the page reads app.info.title, passes app.paths.get(p) to its own functions and iterates lists without a parse.
    verification: node tests/run.js interop && node tests/run.js wasm-host && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs
    issue: 3696
    todos:
      - id: s4-crossing
        content: Let a JsonFlat<T> result cross in wasmType and wasmSkipReason in src/interop/wasm.ts, copied out of its u8[] as an array result is — see Flat views S4
        status: pending
      - id: s4-loader-views
        content: Generate one view class per class a JsonFlat export reaches, plus the list, string-list and map views, in generateWasmLoader in src/interop/wasm.ts, and wrap the copied-out buffer in the root view — see Flat views S4
        status: pending
      - id: s4-dts
        content: Generate the view types in generateDts in src/interop/dts.ts, readonly getters with the field's JS type, so tsc checks a page against the class — see Flat views S4
        status: pending
      - id: s4-tests
        content: Add a tests/run.js interop section that builds an OpenAPI-shaped and a numbers-heavy program, compares every getter and toObject with the decoded input strict and coerced, type-checks a page with tsc, and feeds hostile buffers — see Flat views S4
        status: pending
      - id: s4-security
        content: Add the view reader to docs/security/wasm-host.md with a row per reader rule, each citing the S4 hostile-buffer check that fails without it, and the seeded map index citing a check that a constant seed fails — see Flat views S4
        status: pending
      - id: s4-guide
        content: Write docs/guide/using-nish/json-in-the-browser.md with its route in scalar.config.json, and point docs/guide/using-nish/interop.md at it — see Flat views S4
        status: pending
  - id: s5-frameworks
    title: Flat views S5 — Views in Vue and React state
    goal: A view can be held in Vue state, a signal or React state at no cost, nested views stay raw under Vue, and replacing the document reruns what read it.
    verification: node tests/run.js interop && npm run check && npm run lint && node docs/check-links.mjs
    issue: 3697
    todos:
      - id: s5-skip-flag
        content: Put a non-enumerable __v_skip flag on the generated view base prototype in src/interop/wasm.ts, so Vue never proxies a view or a nested one — see Flat views S5
        status: pending
      - id: s5-tests
        content: Add a tests/run.js interop check that every generated view prototype carries the flag, failing when the generator drops it — see Flat views S5
        status: pending
      - id: s5-guide
        content: Add the Vue (shallowRef, signal) and React (useState, useSyncExternalStore) patterns and why a deep reactive() is not used to docs/guide/using-nish/json-in-the-browser.md — see Flat views S5
        status: pending
  - id: s6-bench
    title: Flat views S6 — The json-views bench on the shipped code
    goal: bench/json-views measures jsonFlat and the generated views against wasm re-encoding and JSON.parse with a check, on the Cloudflare and DigitalOcean OpenAPI documents, rerunnable from main with --base.
    verification: node bench/json-views/fetch-openapi.mjs && node bench/json-views/bundle.mjs && node build/json-views/cli.mjs --rounds 7 && node build/json-views/browser.mjs --rounds 7 && npm run lint && node docs/check-links.mjs
    issue: 3698
    todos:
      - id: s6-sides
        content: Replace the hand-written writer in bench/json-views/openapi.ts and orders.ts with jsonFlat and the hand-written views in openapi-side.mjs and sidecode.mjs with the generated ones — see Flat views S6
        status: pending
      - id: s6-base
        content: Add --base <compiler> to bench/json-views/bundle.mjs, building a second bundle the cli.mjs and browser.mjs runs interleave with the first — see Flat views S6
        status: pending
      - id: s6-record
        content: Record the interleaved Node and Chromium tables in bench/json-views/README.md and a docs/BENCHMARKS.md section, each naming a commit main can reach — see Flat views S6
        status: pending
---

# Typed JSON on the web — flat views over wasm

## Context

`nish/json-typed` decodes JSON into a class in one pass, either strict or with `coerce` (`static readonly json = { coerce: true }`, read by `jsonReadCoerce` in [`src/features/json/typed.ts`](../../src/features/json/typed.ts)). In a native binary the decoded object is the end of the story. A wasm32 build is different, because the page cannot see the object: a class does not cross the generated loader (`wasmType` and `wasmSkipReason` in [`src/interop/wasm.ts`](../../src/interop/wasm.ts)). So the page has wasm re-encode the object with `jsonEncode` and then parses the text again. That throws away most of what the typed decode bought.

The prototype in [`bench/json-views/`](../../bench/json-views/) (commit `36d35d37`) writes the decoded object once, as a flat position-independent buffer, and reads it from JS through hand-written view classes. It was run on the Cloudflare (16.5 MB) and DigitalOcean (4.0 MB) OpenAPI documents. The first two rows compare it with `JSON.parse` plus a hand-written check of the same rules; the third compares it with wasm re-encoding.

| reader | Node 22 | Chromium 158 |
| --- | ---: | ---: |
| every field | 1.32–1.47x | 1.02–1.09x |
| a few fields (sparse) | 1.68–2.03x | 1.53–1.62x |
| vs wasm re-encode + `JSON.parse` | 1.51–2.74x | |

Each figure comes from 7 interleaved rounds on an Intel(R) Xeon(R) Processor @ 2.30GHz; the largest A-vs-A band was 6.5%.

- **Size.** The flat buffer is larger than the JSON for Cloudflare (20,909 KiB against 16,084) and smaller for DigitalOcean (3,588 against 3,876).
- **Where views lose.** On small documents of flat numeric records (the bench's orders case), re-encoding still wins, so it stays the fallback.

The prototype also showed that a wasm-host program with a `Map<string, V>` does not link.

- The seeding constructor (`seedHashKey`, [`src/features/collections/emit.ts`](../../src/features/collections/emit.ts)) defines no key itself. It refers to `@nish_hash_key` and calls `@getentropy`.
- [`runtime/runtime-wasm.c`](../../runtime/runtime-wasm.c) supplies neither. The native versions are in [`runtime/runtime.c`](../../runtime/runtime.c) and libc.
- Integer-keyed maps seed the same way.
- The bench works around this with [`bench/json-views/hashkey-wasm.c`](../../bench/json-views/hashkey-wasm.c).

## Approach

- **Write after decode.** `jsonFlat(value)` runs on the decoded object, so it never sees JSON and never coerces. Coerce and strict produce the same kind of object, so one writer serves both. A decoder that wrote the buffer straight from JSON would skip building the objects, but it would be a second decoder to keep in step with every option. The bench's figures already measure the write-after-decode cost (see the `openapi.ts` header), so that is what this plan ships.
- **One generated function per class, like `jsonEncode`.** The writer has the encoder's shape with a different sink: `PART_FLAT*` parts beside `PART_ENCODE*` in [`src/features/json/emit.ts`](../../src/features/json/emit.ts). It also keeps the encoder's rules: the same depth cap and the same refusal of an object that holds itself, both `JSON_WRITE_TOO_DEEP`. The encoder reports these through its writer's sticky code; `jsonFlat` returns them as the error of a `Result`.
- **The page gets a copy.** The loader already copies an array result out with `.slice()` ([`src/interop/wasm.ts`](../../src/interop/wasm.ts) header), because `memory.grow` detaches any view of wasm memory. The views read that copy and hold no pointer into the module. So a view outlives the next call, can be sent with `postMessage`, and is not affected by WP59's second memory ([`wp59-wasm-arena-memory.plan.md`](wp59-wasm-arena-memory.plan.md)).
- **`--emit-dts` generates the views.** It already writes the loader `.mjs` (`generateWasmLoader`, [`src/interop/wasm.ts`](../../src/interop/wasm.ts)) and the `.d.ts` (`generateDts`, [`src/interop/dts.ts`](../../src/interop/dts.ts)), so no new output flag is needed.
- **A view is immutable and cheap.** Each getter is one `DataView` read at a fixed offset. A nested object is a new view holding two fields, the document and an offset. A string is decoded each time it is read. Caching decoded strings waits until a bench shows a gain (see Out of scope).
- **Reactivity is per document, in every framework.** A decode always makes a new buffer, so no field of a document ever changes by itself. When a framework's state holds the root view, replacing the document reruns everything that read it.

  Measured on the DigitalOcean document (`readAll`, 7 rounds):

  | framework | what was measured | result |
  | --- | --- | --- |
  | Vue 3.5.48 | deep `reactive()` over a view, against the raw view | 110.9 ms against 8.8 ms (12.6x) |
  | Vue 3.6.0-rc.20 | the same | 108.7 ms against 12.0 ms (9x) |
  | Vue 3.6.0-rc.20 | views marked `__v_skip`, held in reactive state | 13.0 ms; views stay raw, nested ones included (3.5 also keeps them raw) |
  | Vue 3.5 and 3.6 | a `shallowRef` holding the view, replaced by a new document | computed reran once, same checksum as raw |
  | Vue 3.5 and `@preact/signals-core` 1.15.0 | a version signal read inside every getter | 14.8–16.2 ms against 13.7–14.2 ms plain, within a noisy band |
  | React 19.3.1 | `renderToString` of a component reading `api.info.title` and `api.paths.size` | renders as it does from a plain object |

  React needs nothing: it never proxies state and compares a replaced document by identity. Vue 3.6's Vapor mode compiles templates without a virtual DOM, but it shares the `@vue/reactivity` package that the 3.6 rows measured, so Vapor needs nothing different either. Tracking each field separately buys nothing in any of them. S5 therefore adds only the flag that stops Vue from proxying views, plus guide patterns for Vue and React.
- **Other frameworks come through WP97's store.** [`wp97-web-frameworks.plan.md`](wp97-web-frameworks.plan.md) S6 builds a framework-neutral Nish store with React, Vue and Solid bindings. A view is an immutable value, so that store can hold one with no change to this plan; Svelte, Solid and the rest get views through it. S5 sticks to guide patterns and the flag, and builds no binding of its own.

## Flat views S1 — A wasm32 program that hashes links and seeds its key from the host

Today a `wasm` or `wasm-host` build fails at link when any of its `Map`s or `Set`s seeds a hash key: `nish_hash_key` and `getentropy` are undefined.

**The fix goes in the emitter, not the runtime.** On a wasm32 target without WASI, `seedHashKey` in [`src/features/collections/emit.ts`](../../src/features/collections/emit.ts) does three things:

1. Defines `@nish_hash_key` and the integer key in the module's own IR.
2. Declares the `nish.entropy` import: `declare i32 @nish_entropy()`, with `"wasm-import-module"="nish"` and `"wasm-import-name"="entropy"`.
3. Fills each key from four calls of that import, one random u32 per call.

A runtime fix would fail twice:

- `--profile wasm` links with `--export-all` ([`scripts/build.sh`](../../scripts/build.sh)). That would keep a runtime `getentropy` live and add the import to every module.
- A runtime `getentropy` would need a pointer into the module's memory, and WP59's two-memory build does not give the page one.

With the import in the IR, only a program that seeds a key has it, and the import takes no pointer.

**Every host supplies the import when the module asks for it.**

- Every loader that `generateWasmLoader` writes supplies `nish.entropy` as `() => crypto.getRandomValues(new Uint32Array(1))[0]`. Today a program with no guarded imports gets `imports = {}`, so that plain path changes too.
- [`runtime/page-gfx.mjs`](../../runtime/page-gfx.mjs) instantiates game modules itself, so it supplies the import too.
- Each supplies it only when `WebAssembly.Module.imports(module)` lists it.
- A host that withholds it fails at instantiation with a `LinkError`, never with a fixed key.

**WASI and native targets do not change.** `wasm32-wasi` still reaches `getentropy` through `random_get`.

**Tests** go in `tests/run.js`, beside the host-import checks:

- A `Map<string, i32>` program and a `Map<i64, i32>` program each build under `--profile wasm` and `--profile wasm-host`. Each runs twice in Node through the generated loader and prints its key hash, and the two runs differ.
- A mutant replaces the import with a constant. The two runs then agree, so the check fails.
- A program with no hashing collection lists no `nish` import under either profile.

**Pins this moves:**

- [`examples/break-web/help.ts`](../../examples/break-web/help.ts) and `docs/site/break/`: regenerate with `node examples/break-web/build.mjs`.
- [`demos/manifest.json`](../../demos/manifest.json): regenerate with `node examples/gfx/demos/build.mjs`, because `runtime/page-gfx.mjs` changes.
- `DECLARED` entries in [`tests/nish-cmp.js`](../../tests/nish-cmp.js): one for each wasm32 corpus program whose IR moves, and a `file: "exit"` entry for each that flips from refused to compiling.

No runtime C file changes, so no `.text` budget moves.

**Security record.** [`docs/security/wasm-host.md`](../../docs/security/wasm-host.md) records the import. It is what keeps a page's maps from being flooded with chosen colliding keys, so its row cites the constant-key check.

**Collision with fallible-builtins.** [`fallible-builtins.plan.md`](fallible-builtins.plan.md)'s `ms-*` stages handle a hash-seed failure on native targets. On wasm32 the seed cannot fail at run time: either the import is there, or the module does not instantiate.

## Flat views S2 — The flat format, written down and checked against the field kinds

[`docs/json-flat-views.md`](../../docs/json-flat-views.md) defines the format that S3 writes and S4 reads. It starts from the prototype's layout (the comment in [`bench/json-views/openapi.ts`](../../bench/json-views/openapi.ts)) and adds what a generated, general format needs.

**Header (32 bytes):**

| bytes | field |
| --- | --- |
| u32 | magic |
| u32 | format version |
| u32 | records end, where the string bytes start |
| u32 | root record offset |
| u64 | layout hash: FNV-1a over the root class's field names, kinds and offsets, recursively |
| u32 | map seed: the seed every map's hash index in this buffer uses |
| u32 | reserved, 0 |

The generator writes the same layout hash into the writer and into the views, so a view refuses a buffer from another build of the class.

The prototype's map index hashes keys with unseeded FNV-1a. A document crafted with colliding keys would then make every `MapView.get` a linear scan. So the writer draws the map seed from the program's own seeded hash key (S1), and the views hash with the seed the header gives.

**Records:** one per object, fixed size, 8-aligned, little-endian. The generator lays out each record's fields widest first.

**Field kinds:** one row per `JSON_FIELD_*` kind in [`src/features/json/typed.ts`](../../src/features/json/typed.ts):

| kind | slot |
| --- | --- |
| `boolean` | u8 |
| `i32`, `u32` | 4 bytes |
| `f64` | 8 bytes, read as `number` |
| `i64`, `u64` | 8 bytes, read as `bigint` (the `.d.ts` convention in the [`src/interop/dts.ts`](../../src/interop/dts.ts) header) |
| `string` | `str` slot: the offset and byte length of the UTF-8 |
| class | `ref`, a u32; 0 is null |
| array of scalars | `list` of packed scalars |
| array of classes | `list` of refs |
| array of unions | `list` of refs to union records |
| enum, enum array | the enum's number |
| variant tag | its member's string |
| `Map<string, V>` | the prototype's entries, then a hash index |
| tagged union | a ref to a record whose first u32 is the variant index |
| `JsonRaw` | a `str` of its raw JSON text |
| `JsonNumber` | a `str` of its number text |

**Options:**

| option | layout |
| --- | --- |
| `rest` | a map of `JsonRaw` |
| nullable class, map or string | a zero slot: a 0 ref, a 0 map offset, or a reserved length |
| `optional` | a missing key took its default at decode, so the record holds the default |
| `presence` | as `optional`, plus a u8 the view reads as a boolean getter |
| `rename` | changes only the wire name; getters use the field name, and `toObject` and `toJSON` use the wire name |
| `unwrap` | the record is laid out as usual; `toObject` and `toJSON` write the unwrapped variant as its one field's value, as `jsonEncode` does (the `unwrap` rule in `typed.ts`) |

**Reader rules:**

- Check the magic, the version and the hash first. On a mismatch, throw a `TypeError` naming the class.
- Read every field through a `DataView`, which throws a `RangeError` past the end. A view never reads outside its buffer.
- Cap whole-value walks (`toObject`, `toJSON`) at the writer's depth cap, so a buffer with a ref cycle throws.
- A buffer that wasm of the same build wrote is well formed. These rules exist for a buffer that was stored, sent or corrupted.

**`toObject()` and `toJSON()`:**

- `toObject()` gives a plain object in the wire shape `jsonEncode` writes, with `i64` and `u64` as `bigint`.
- `toJSON()` gives the same object with `i64` and `u64` as numbers. It throws a `RangeError` for any value beyond ±2^53, so `JSON.stringify(view)` never silently loses digits.

**Limits:**

- u32 offsets cap a buffer at 4 GiB, the wasm32 memory limit.
- A buffer can be larger than its JSON (Cloudflare's is 1.3x), and the guide page says so.

**The check.** A `tests/run.js` json check reads every `JSON_FIELD_*` constant from `typed.ts` and fails when one has no row on the page. So a kind that [`openapi-typed-json.plan.md`](openapi-typed-json.plan.md) adds (map arrays, nested arrays, nullable scalars) needs its row before it can land.

## Flat views S3 — jsonFlat, a per-class flat writer the compiler generates

**The API,** in [`std/json-typed.ts`](../../std/json-typed.ts):

- `export const jsonFlat = <T>(value: T): Result<JsonFlat<T>, i32>`. It is declared the way `jsonEncode` is: an erased generic arrow. Its error is an `i32` code, as the module's other errors are. It keeps the encoder's depth cap and its refusal of an object that holds itself: both give `JSON_WRITE_TOO_DEEP` from [`std/json.ts`](../../std/json.ts). So a cyclic object gets an error instead of recursing without bound.
- `JsonFlat<T>` is a class holding the `u8[]`, so an export's return type names the class its views read.
- The Node body panics, as `jsonEncode`'s does, because only compiled code writes the format.
- `JsonFlatWriter` is a class the generated code writes through, as the encoder's code calls `JsonWriter`. Each of its writes is checked against the buffer's length, and a failed check sets a sticky `JSON_WRITE_FULL`. A size mismatch between the two passes is then an error, never a write past the buffer and never a panic, so a `--deny-panics` caller can reach it. Its methods are public, so each gets a doc comment for `gen-reference`.
- All three are appended after the file's last declaration, so no existing `std/json-typed.ts:LINE` moves. To confirm, grep `std/json-typed.ts:[0-9]` and `"module":"std/json-typed.ts"` across `tests/` and `docs/`.

**Routing.** Add the role to `jsonRouteRole` ([`src/features/json/typed.ts`](../../src/features/json/typed.ts)) and its constant in [`src/checker/program.ts`](../../src/checker/program.ts). Every site that special-cases `jsonEncode` then has to learn `jsonFlat`:

| site | what it does with `jsonEncode` |
| --- | --- |
| [`src/analysis/attributes.ts`](../../src/analysis/attributes.ts) | the attribute and never-called rules |
| [`src/analysis/inline-arrays.ts`](../../src/analysis/inline-arrays.ts) | the array-escape rule: like the encoder, the writer passes every array field it reaches to a function, so the inliner must see it |
| [`src/codegen/emit.ts`](../../src/codegen/emit.ts) | the instantiation skip |
| [`src/features/json/emit.ts`](../../src/features/json/emit.ts) | the callee check before `emitJsonRoute` |

Grep `jsonEncode` across `src/` for any site this table misses.

**The writer** makes two passes over the object:

1. Size the buffer: records by class size, list and map payloads, and string bytes.
2. Write into one `u8[]` of exactly that size.

So the buffer is allocated once and never grows. Each call also allocates the writer and the `JsonFlat` holder, two small objects. The writer's checks stand guard if the first pass ever disagrees with the second. S3 runs `node tests/run.js performance` to confirm that the writer's indexes add no NL9007.

There is one body per class, mirroring `emitJsonEncodeBody`, with array and map bodies beside `emitJsonEncodeValue`'s. The switch over field kinds has a refusing default: a kind with no row on S2's page fails to compile with the new diagnostic code, so the writer never silently writes wrong bytes.

**Size.** The writer adds one function per class reached, as `jsonEncode` does, and no runtime C changes.

- No `bench/instructions.json` row moves, because no counted bench calls `jsonFlat`.
- nish-cmp should move nothing, because the change to `std/` only appends; `node tests/nish-cmp.js --no-sidecars` confirms it.

**Tests:**

- `tests/link/json_flat/` (native): decode a fixture strictly and with coerce, `jsonFlat` it, and print the bytes as hex in `expected.out`, so any layout change shows as a diff. A value nested past the cap and a value that holds itself each print the error.
- A positive `tests/cases/json_flat_*` with a golden `.ll`, registered with `node tests/differential/goldens.js --update`.
- A negative: `jsonFlat` on a class that is not typed JSON. Its `expected.err` provokes the new diagnostic code, which comes from `node scripts/gen-diagnostic-codes.mjs`.

### Decision needed

**How does a program say "send this to the page as views"?** The views must be generated for exactly the classes the page reads. For example: `export const decodeApi = (bytes: u8[]): JsonFlat<Api> => ...`.

- **A — `jsonFlat(value)` returning `JsonFlat<T>` (recommended, the default).** The write is a visible call with a visible cost, and the return type tells `--emit-dts` which views to generate. No new syntax or flag; the cost is one extra line per export.
- **B — a class option, `static readonly json = { flat: true }`.** Every export returning that class would cross as a view, so the write is hidden at the boundary. Classes would also start crossing in general, which widens the loader's rules.
- **C — a CLI flag, `--emit-views`.** The flag decides per build, not per export, so a program cannot keep one export on JSON and another on views.

## Flat views S4 — JsonFlat crosses the loader as generated views with a .d.ts

**Letting the result cross.** Today the loader skips a class result: the `.d.ts` lists it as a comment, because it "needs the Nish runtime the freestanding wasm profile does not include". A `u8[]` result already crosses, as a copied-out `Uint8Array`. `wasmType` and `wasmSkipReason` in [`src/interop/wasm.ts`](../../src/interop/wasm.ts) will accept a `JsonFlat<T>` result instead:

1. The loader copies the object's `u8[]` out, as it copies an array result. It needs the same runtime that an array result needs: `runtime/runtime-wasm.c`, linked as the bench links it under `--profile wasm-host`.
2. It checks the header.
3. It wraps the copy in `new <T>View(doc, root)`.

A `Result` around the value crosses as packed Results already do.

**What the loader generates:**

- **One view class per class reached from `T`**, with:
  - a getter per field, returning a `string`, `number`, `bigint`, `boolean`, nested view or `null`;
  - a `presence` boolean where S2 has one;
  - `toObject()` and `toJSON()`, as S2 states them.
- **List views:** `ListView<V>` and `StringListView`, with `length`, `at(i)` and `[Symbol.iterator]`.
- **Map views:** `MapView<V>`, with:
  - `size`;
  - `get(k)`, which looks the key up in the hash index rather than scanning;
  - `has(k)`;
  - `keys()`, `values()` and `entries()`, in document order (the order `Map` keeps).
- **Strings.** A string is stored as UTF-8 bytes and a getter returns a decoded JS string, so its `length` counts UTF-16 code units, as any JS string's does. A field whose bytes are not valid UTF-8 cannot come from the writer; in a hostile buffer, they decode with U+FFFD replacements (`TextDecoder`'s default).
- **`strEquals(field, s)`,** which encodes `s` as UTF-8 and compares bytes without decoding the field. It is the prototype's `strIs`, the read that makes sparse reads fast.

**The `.d.ts`.** [`src/interop/dts.ts`](../../src/interop/dts.ts) gives:

- each view as a class with `readonly` getters;
- generic list and map views;
- the export typed as returning the root view.

A page that reads a field the class does not have fails `tsc`.

**Size.** The loader grows by one class per reached class, and nothing changes in wasm. A module with no `JsonFlat` export gets byte-identical `.mjs` and `.d.ts` output, and a check pins that.

**Tests.** A new `tests/run.js` interop section, mirroring the WP8 interop and host-import checks, builds two programs:

- an OpenAPI-shaped one, from a cut-down copy of the bench model;
- one with every scalar width, enums, a union and a union array, `JsonRaw`, `JsonNumber`, `rest`, `rename`, `presence` and `unwrap`.

It checks three things:

- **Agreement.**
  - Every getter, and `toObject`, equals the input as the decoder reads it. The test parses the input using `JSON.parse`'s reviver source text, so `i64` and `u64` compare as `bigint` on both sides.
  - Wherever every integer fits in 2^53, `JSON.stringify(view)` equals the program's own `jsonEncode` output.
  - With coerce, each field equals its documented coerced value, and strict refuses where coerce converts.
- **Types.** `npx tsc --noEmit` on a page file passes against the `.d.ts`, and fails on a misspelt field.
- **Hostile buffers.**
  - A truncated buffer, a wrong magic, a wrong layout hash, an offset past the end and a ref cycle each throw the S2 error. None returns a wrong value.
  - Each guard (the hash check, the depth cap) has a mutant that removes it, and the check must then fail.

**Security record.** The view reader takes buffers a page may have stored or received. [`docs/security/wasm-host.md`](../../docs/security/wasm-host.md) gets a row per S2 reader rule, each citing its hostile-buffer check. `node scripts/security-scope.mjs` confirms that the record's scope covers the generated reader in `src/interop/wasm.ts`.

## Flat views S5 — Views in Vue and React state

**The flag.** The generated view base class defines `__v_skip` on its prototype as a non-enumerable `true`. Vue's `reactive()`, `ref()` and template state then leave a view and every nested view raw. Calling `markRaw` on one instance could not do this, because it does not reach the nested views a getter creates. This was probed with Vue 3.5.48 and 3.6.0-rc.20 (see Approach). Other frameworks ignore the flag, and the repo takes no dependency on Vue or React.

**The guide shows the patterns:**

| framework | pattern |
| --- | --- |
| Vue (Vapor too) | `const doc = shallowRef(mod.decodeApi(bytes))`, read with `computed(() => doc.value.paths.size)` |
| Signals (Preact, and the TC39 proposal's shape) | `signal(mod.decodeApi(bytes))` |
| React | `const [doc, setDoc] = useState(() => mod.decodeApi(bytes))`, or `useSyncExternalStore` over a module that swaps its document. A new decode is a new object, so React re-renders on identity. |

The guide also says:

- Replacing the document is the one way to change what is shown.
- A deep `reactive()` over a document would cost 9–12.6x on a full read (see Approach), which is why views opt out.
- Svelte, Solid and the rest get views through WP97 S6's store.

**Test.** A `tests/run.js` interop check walks every generated view prototype and expects the flag. It fails when the generator drops it.

### Decision needed

**Should getters also report each read to a signal, for frameworks that track per field?**

- **A — no; reactivity is per document only (recommended, the default).** A document never changes in place, so a per-field dependency can never fire on its own. Tracking added 5–18% to a full read in the probe, and it would tie the generated code to one tracking API.
- **B — an opt-in `track` hook on the document that every getter calls.** This would matter only if a later stage let wasm update a buffer in place, which this plan does not do.

## Flat views S6 — The json-views bench on the shipped code

**Sides.**

- The `wasm:flat` and `wasm:flat'` sides call `jsonFlat` and read through the generated views, so the bench measures what ships.
- `wasm:json` (re-encode plus `JSON.parse`) and `js:parse` (`JSON.parse` plus the hand-written check) stay as the alternatives.
- The orders case stays. It is where views lose, and the guide quotes it.

**`--base <compiler>`** goes in `bundle.mjs`, following `bench/json-fields/run.mjs`. It builds a second bundle with the named compiler, and the built `cli.mjs` and `browser.mjs` interleave the two, so a later change to the writer or the views can be measured against `main`.

**Running it:**

1. `node bench/json-views/fetch-openapi.mjs` fetches the two documents.
2. `node bench/json-views/bundle.mjs` builds `build/json-views/`.
3. `node build/json-views/cli.mjs` runs the Node sides, and `node build/json-views/browser.mjs` the Chromium ones.

**Gate.** The gate is `node build/json-views/cli.mjs`, run unchanged on `main`. On both OpenAPI documents, the generated sides must be faster than the prototype's figures in the Context table (commit `36d35d37`) or within their A-vs-A band. A miss names its cachegrind per-call cause; more rounds never turn a miss into a pass.

**The record** is `bench/json-views/README.md` plus a `docs/BENCHMARKS.md` section. Each table gives:

- the rounds (7), and each side's median and spread;
- the A-vs-A band;
- the CPU model string and the Node and Chromium versions;
- a commit `main` can reach.

## Out of scope

- A decoder that writes the flat buffer straight from JSON, skipping the objects. Measure it only if S6 shows the object pass dominating.
- Writing back. Views are read-only; a page that edits data sends JSON or calls an export.
- Caching decoded strings in views, until a bench row shows a gain.
- Borrowing wasm memory instead of copying. That is the caller-owned result in [`wp30-bytes-interop.plan.md`](wp30-bytes-interop.plan.md), which would apply here unchanged.
- N-API (`--emit-napi`). A native addon can hand JS the object graph directly.
- Per-field reactivity (S5, decision B).
- Bindings for Svelte, Solid, Angular and other frameworks. WP97 S6's store carries views to them.

## Tests

| stage | where | mirrors |
| --- | --- | --- |
| S1 | `tests/run.js` wasm-host checks: string and integer maps through the generated loader, the constant-key mutant, no import without a map | the host-import section of `tests/run.js` |
| S2 | `tests/run.js` json check: a row for every field kind | — |
| S3 | `tests/link/json_flat/`, `tests/cases/json_flat_*`, a negative `.err` | `tests/link/json_encode_keys/`, `tests/link/json_coerce/` |
| S4 | `tests/run.js` interop section: agreement, `tsc`, hostile buffers with mutants | the WP8 interop and module-storage sections |
| S5 | `tests/run.js` interop check for the flag | — |

## Verification

- Each stage runs its own `verification` line, plus CLAUDE.md's definition of done for what it touches.
- S1 and S3 change `src/`, so both include `node tests/run.js performance` and `WASI_SYSROOT=/usr node tests/run.js wasi`. S1 also includes the nish-cmp run.
- S3 adds the cookbook and reference runs.
- S6 is judged by the unchanged output of `node build/json-views/cli.mjs`.
