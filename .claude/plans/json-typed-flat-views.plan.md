---
name: Typed JSON on the web — updatable views over a table
overview: A page that decodes JSON with nish/json-typed in wasm today pays to get the result out (re-encode to JSON and JSON.parse it again). Instead, wasm checks and coerces the JSON once and writes only a small table of numbers saying where each value is; the page keeps its JSON bytes, and generated, typed view classes read fields, nested objects, lists and maps from the table. Every property can be assigned, to a value of any size. Fix the wasm-host hash-seed link gap first, keep re-encoding as the fallback, and make the views work in Vue and React state.
priority: 380
issue: 3692
stages:
  - id: s1-wasm-hash-seed
    title: JSON views S1 — A wasm32 program that hashes links and seeds its key from the host
    goal: A wasm32 program whose Map or Set seeds a hash key links with no shim under --profile wasm and wasm-host, and gets its key from crypto.getRandomValues through one import that only such a program declares.
    verification: node tests/run.js wasm-hash-seed && node tests/run.js wasm-host && node tests/run.js host-import && node tests/run.js page && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/nish-cmp.js --no-sidecars && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 3693
    todos:
      - id: s1-emit-seed
        content: Make the seeding emitter in src/features/collections/emit.ts, on a wasm32 target without WASI, define the key globals and declare the nish entropy import in the module's own IR instead of calling getentropy — see JSON views S1
        status: completed
      - id: s1-loader-import
        content: Supply the entropy import in every loader generateWasmLoader in src/interop/wasm.ts writes (the plain path that passes no imports included), only for a program that hashes a keyed Map or Set — see JSON views S1
        status: completed
      - id: s1-tests
        content: Add tests/run.js checks that a string-keyed and an integer-keyed Map program build for wasm and wasm-host and run through the generated loader with keys that differ between two runs, and that a program with no hashing collection declares no entropy import — see JSON views S1
        status: completed
      - id: s1-pins
        content: Regenerate examples/break-web and demos/manifest.json, add DECLARED entries for any wasm32 program nish-cmp moves, and add the import to docs/security/wasm-host.md citing the check that fails with a constant key — see JSON views S1
        status: completed
      - id: s1-bench-shim
        content: Delete bench/json-views/hashkey-wasm.c and the bench.random32 import from bundle.mjs and harness.mjs in bench/json-views and from build.mjs, run.mjs and check.mjs in bench/json-views/table — see JSON views S1
        status: completed
  - id: s2-flat-format
    title: JSON views S2 — The table format, written down and checked against the field kinds
    goal: docs/json-views.md fixes how the table holds every typed-JSON field kind and option, the header, the slot states an edit uses and the limits, and a check fails when a field kind has no row, so S3, S4 and S5 build one format from one page.
    verification: node tests/run.js json && node docs/check-links.mjs && npm run lint && npm run lint:dead
    issue: 3694
    todos:
      - id: s2-layout
        content: Write docs/json-views.md with the header and its map key, one slot row per JSON_FIELD_ kind in src/features/json/typed.ts and per option (nullable, optional, presence, rename, unwrap, rest, JsonRaw, JsonNumber), and how a default that is not in the JSON is held — see JSON views S2
        status: pending
      - id: s2-reader-rules
        content: State the slot states (in the table, or an index into the page's side array), the reader rules, the toObject and toJSON forms and the limits in docs/json-views.md — see JSON views S2
        status: pending
      - id: s2-kind-check
        content: Add a tests/run.js json check that every JSON_FIELD_ constant in src/features/json/typed.ts has a row in docs/json-views.md, failing on a kind with none — see JSON views S2
        status: pending
  - id: s3-flat-writer
    title: JSON views S3 — jsonDecodeTable, a decoder that writes the table instead of objects
    goal: jsonDecodeTable(d, out) in nish/json-typed checks, and under coerce repairs, the same JSON that jsonDecode does, through the same JsonDecoder readers, and writes the S2 table into a JsonTable<T> with no object and no copied string.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars && NISH=build/nish bash docs/cookbook/regen.sh --check && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 3695
    todos:
      - id: s3-std-decl
        content: Add jsonDecodeTable, JsonTable and its checked, growing writes to std/json-typed.ts and the span readers of bench/json-views/table/json-typed-spans.txt to JsonDecoder, documented, and move every pin the new lines shift — see JSON views S3
        status: pending
      - id: s3-call-sites
        content: Route jsonDecodeTable through jsonRouteRole in src/features/json/typed.ts and teach every site in src/ that special-cases jsonDecode about it — see JSON views S3
        status: pending
      - id: s3-emit
        content: Add the table parts to src/features/json/emit.ts, one table body per class, list, map and union beside the decode bodies, with one switch over every field kind that refuses a kind it does not write — see JSON views S3
        status: pending
      - id: s3-tests
        content: Add tests/link/json_table (native, strict and coerce, expected.out pinning the words), a random differential check against jsonDecode with a mutant, a golden .ll case registered with tests/differential/goldens.js, and a negative whose expected.err provokes the new refusal code — see JSON views S3
        status: pending
      - id: s3-security
        content: Add the table decoder to the typed layer of docs/security/json.md with a row for the keyed map index, the table limit and the bounded second run, each citing the check that fails without it — see JSON views S3
        status: pending
      - id: s3-docs
        content: Add the jsonDecodeTable rule to docs/LANGUAGE.md beside Typed JSON, its cookbook entry, the typed-JSON text in docs/guide/using-nish/typed-json.md, and regenerate docs/reference — see JSON views S3
        status: pending
  - id: s4-js-views
    title: JSON views S4 — A JsonTable crosses the loader as typed views with a .d.ts
    goal: An export that returns JsonTable<T> reaches the page as a document whose value is a typed view of T, generated into the --emit-dts loader and .d.ts, so the page reads doc.value.info.title, passes doc.value.paths.get(p) to its own functions and iterates lists without a parse.
    verification: node tests/run.js interop && node tests/run.js wasm-host && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 3696
    todos:
      - id: s4-crossing
        content: Let a JsonTable<T> result cross in wasmType and wasmSkipReason in src/interop/wasm.ts, copying the table out and using the page's own JSON bytes when the table's array pointer is an argument the export never writes — see JSON views S4
        status: pending
      - id: s4-loader-views
        content: Generate one view class per class a JsonTable export reaches, plus the document, list, string-list and map views, in generateWasmLoader in src/interop/wasm.ts — see JSON views S4
        status: pending
      - id: s4-dts
        content: Generate the document and view types in generateDts in src/interop/dts.ts so tsc checks a page against the class — see JSON views S4
        status: pending
      - id: s4-tests
        content: Add a tests/run.js interop section that builds an OpenAPI-shaped and an every-kind program, compares every getter and toObject with the decoded input strict and coerced, type-checks a page with tsc, and refuses a loader from another build — see JSON views S4
        status: pending
      - id: s4-security
        content: Add the generated view reader to docs/security/wasm-host.md with a row per S2 reader rule, each citing the S4 check that fails without it — see JSON views S4
        status: pending
      - id: s4-guide
        content: Add a page section on reading a JsonTable to docs/guide/using-nish/typed-json.md, with the exchange area limit under --memory, and point docs/guide/using-nish/interop.md at it — see JSON views S4
        status: pending
  - id: s5-updates
    title: JSON views S5 — Every property of a view can be updated
    goal: A page assigns any field of any view, to a value of any size, and pushes, removes, adds and deletes list and map items; every view of the same place sees the edit, JSON.stringify writes it, and reading unedited fields costs what it did.
    verification: node tests/run.js interop && node tests/run.js wasm-host && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 3708
    todos:
      - id: s5-setters
        content: Generate a setter per field in generateWasmLoader in src/interop/wasm.ts that writes the slot in place, or puts the value in the document's side array and its index in the slot — see JSON views S5
        status: pending
      - id: s5-collections
        content: Give the list views push, pop and splice and the map view set and delete, each moving the list or map to a JS array or Map on the first change that needs one — see JSON views S5
        status: pending
      - id: s5-dts
        content: Make the view properties in the generated .d.ts assignable from a view or a plain object of the same shape in src/interop/dts.ts, and pin with tsc that a wrong type is refused — see JSON views S5
        status: pending
      - id: s5-tests
        content: Port the random edit check of bench/json-views/table/check.mjs to the generated views in tests/run.js interop, over every field kind, with a mutant per rule in the S5 table — see JSON views S5
        status: pending
      - id: s5-guide
        content: Add updating, what an edit does and does not check, and sending an edited document back to docs/guide/using-nish/typed-json.md and the edit rows to docs/security/wasm-host.md — see JSON views S5
        status: pending
  - id: s6-frameworks
    title: JSON views S6 — Views in Vue and React state
    goal: A document can be held in Vue or React state at no read cost, nested views stay raw under Vue, and an edit or a new document reruns what shows it.
    verification: node tests/run.js interop && node tests/run.js wasm-host && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && node docs/check-links.mjs
    issue: 3697
    todos:
      - id: s6-skip-flag
        content: Put a non-enumerable __v_skip flag on the document and view base prototypes in src/interop/wasm.ts, so Vue never proxies a view or a nested one — see JSON views S6
        status: pending
      - id: s6-subscribe
        content: Give the document a version number that every edit raises, a subscribe function and an update function that notifies once for many edits, in src/interop/wasm.ts and src/interop/dts.ts — see JSON views S6
        status: pending
      - id: s6-tests
        content: Add tests/run.js interop checks that every generated prototype carries the flag and that each kind of edit notifies, with a mutant for each — see JSON views S6
        status: pending
      - id: s6-guide
        content: Add the Vue (shallowRef with triggerRef) and React (useSyncExternalStore) patterns, checked against pinned Vue and React in a scratch folder, to docs/guide/using-nish/typed-json.md — see JSON views S6
        status: pending
  - id: s7-bench
    title: JSON views S7 — The json-views bench on the shipped code
    goal: bench/json-views measures jsonDecodeTable and the generated views, reads and edits, against JSON.parse with a check and against wasm re-encoding, on the Cloudflare and DigitalOcean OpenAPI documents, rerunnable from main with --base.
    verification: node bench/json-views/fetch-openapi.mjs && node bench/json-views/bundle.mjs && node build/json-views/run.mjs --rounds 7 && node build/json-views/run.mjs --browser --rounds 7 && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 3698
    todos:
      - id: s7-sides
        content: Replace the prototypes (bench/json-views/table, the flat writer in openapi.ts and orders.ts, the views in openapi-side.mjs and sidecode.mjs) with one runner over jsonDecodeTable and the generated views, keeping the wasm re-encode and JSON.parse sides — see JSON views S7
        status: pending
      - id: s7-base
        content: Add --base <compiler> to bench/json-views/bundle.mjs, building a second bundle that run.mjs interleaves with the first — see JSON views S7
        status: pending
      - id: s7-record
        content: Record the interleaved Node and Chromium tables for reads, edits and JSON.stringify in bench/json-views/README.md and a docs/BENCHMARKS.md section, each naming a commit main can reach — see JSON views S7
        status: pending
---

# Typed JSON on the web — updatable views over a table

## Context

`nish/json-typed` decodes JSON into a class in one pass, either strict or with `coerce` (`static readonly json = { coerce: true }`, read by `jsonReadCoerce` in [`src/features/json/typed.ts`](../../src/features/json/typed.ts)). In a native binary the decoded object is the end of the story. A wasm32 build is different, because the page cannot see the object: a class does not cross the generated loader (`wasmType` and `wasmSkipReason` in [`src/interop/wasm.ts`](../../src/interop/wasm.ts)). So the page has wasm re-encode the object with `jsonEncode` and then parses the text again. That throws away most of what the typed decode bought.

**What this plan builds.** wasm reads the JSON once, checks it and coerces it, and writes no objects. It writes a table of 32-bit numbers: for each string, where its bytes are in the original JSON; for each nested object, list or map, where its part of the table is. The page keeps the JSON bytes it already had and gets a copy of the table. Generated view classes then make it look like the object:

```ts
const doc = mod.decodeApi(bytes)          // a document over the table
const api = doc.value                     // a view of the class Api
api.info.title                            // cuts the text out of the JSON bytes
render(api.paths.get("/zones"))           // a nested view, passed to any function
api.info.title = "a much longer title"    // any field can be updated, to any size
JSON.stringify(api)                       // includes the updates
```

The prototype is [`bench/json-views/table/`](../../bench/json-views/table/) (commit `ceee15d1`). It coerces, and its views can be updated. The table below compares it with `JSON.parse` plus a hand-written coercion of the same rules, on the Cloudflare (16.5 MB) and DigitalOcean (4.0 MB) OpenAPI documents. "Every field" reads the whole document; "a few fields" looks up 20 paths. Times are the median ms of 7 interleaved rounds with [min–max], and include the decode.

| document, reader | Node JS | Node table | Chromium JS | Chromium table |
| --- | ---: | ---: | ---: | ---: |
| DigitalOcean, every field | 33.9 [31.5–48.3] | 15.9 [15.1–17.1], 2.13x | 31.9 [31.0–42.6] | 18.2 [17.6–20.3], 1.75x |
| DigitalOcean, a few fields | 31.3 [29.4–33.5] | 9.0 [9.0–10.7], 3.46x | 31.0 [27.2–40.2] | 9.6 [9.2–13.1], 3.24x |
| Cloudflare, every field | 209.8 [194.8–294.8] | 93.1 [90.5–95.4], 2.25x | 175.9 [155.0–202.9] | 99.4 [94.3–135.8], 1.77x |
| Cloudflare, a few fields | 195.1 [175.6–236.9] | 48.8 [48.4–60.1], 4.00x | 168.5 [153.4–203.2] | 50.9 [50.0–51.8], 3.31x |

Intel(R) Xeon(R) Processor @ 2.30GHz, Node 22.23.5, Chromium 158.0.8127.88. A second copy of the table side ran in the same rounds: its medians differed by at most 1.7% on every row but one, DigitalOcean's few fields in Node (6.7%).

- **Coercion adds no measurable time.** Decoding alone took 9.6 ms strict and 9.0 ms with coerce for DigitalOcean, and 44.5 and 45.0 ms for Cloudflare.
- **Size.** The table is 1,485 KiB for DigitalOcean and 10,373 KiB for Cloudflare. The page also keeps the JSON (3,876 and 16,084 KiB).
- **Correct against the existing decoder.** 20,092 random and damaged inputs gave the values, repair log and stop code that `jsonDecode` with coerce gives (`check.mjs --random`). 60,000 random edits gave what the same edits on plain objects give, also as JSON text and after decoding that text again (`check.mjs --edits`).

Updating costs more than on plain objects, and less than the decode saves:

| edit, after the decode (median ms) | Node JS | Node table | Chromium JS | Chromium table |
| --- | ---: | ---: | ---: | ---: |
| Cloudflare, three fields of all 4,159 operations | 2.18 | 10.46 [8.57–12.99] | 1.85 | 8.29 [6.06–9.73] |
| DigitalOcean, the same for 1,014 | 0.34 | 3.47 [0.87–4.05] | 0.32 | 1.16 [0.95–2.03] |
| Cloudflare, 20 paths, and add and delete one schema | 0.03 | 7.02 [5.61–8.60] | 0.02 | 4.76 [3.56–5.58] |
| `JSON.stringify` of the edited Cloudflare document | 152.14 | 386.35 [356.87–426.48] | 140.48 | 365.71 [351.32–381.66] |

- **`JSON.stringify` of a view is 2.5–2.9x slower than of a plain object** in this table and its DigitalOcean rows. A page that decodes and then stringifies the whole document gains nothing from views.
- **Small records of numbers are not measured.** An earlier prototype, which built the objects and then wrote them to a buffer, lost to re-encoding on the bench's orders case. S7 measures the table there, and re-encoding stays the fallback.

The prototype also showed that a wasm-host program with a `Map<string, V>` does not link.

- The seeding constructor (`seedHashKey`, [`src/features/collections/emit.ts`](../../src/features/collections/emit.ts)) defines no key itself. It refers to `@nish_hash_key` and calls `@getentropy`.
- [`runtime/runtime-wasm.c`](../../runtime/runtime-wasm.c) supplies neither. The native versions are in [`runtime/runtime.c`](../../runtime/runtime.c) and libc.
- Integer-keyed maps seed the same way.
- The bench works around this with [`bench/json-views/hashkey-wasm.c`](../../bench/json-views/hashkey-wasm.c).

## Approach

- **Decode straight into the table.** An earlier version of this plan decoded into objects and then wrote those into a flat buffer. On Cloudflare in Node, strict, reading every field took 159.1 ms that way and 83.5 ms with the table (`JSON.parse` and the check, 223.2 ms); a few fields took 104.6 and 47.9 ms. The objects and the string copies were the cost, so this version makes neither.
- **One set of readers.** The table decoder is a second generated function per class, but it calls the same `JsonDecoder` methods as `jsonDecode`: the same coercion, repair log, limits, duplicate and missing-key rules. Only the store differs. So the two cannot drift in what they accept, and a random differential check (S3) holds them to it.
- **The page keeps the JSON bytes.** A string is an offset and a length into them, and its text is cut out when it is read. The page must not change those bytes while it uses the document. The table itself is a copy, as every array result is ([`src/interop/wasm.ts`](../../src/interop/wasm.ts) header), so a document holds no pointer into the module, outlives the next call, and is not affected by WP59's second memory ([`wp59-wasm-arena-memory.plan.md`](wp59-wasm-arena-memory.plan.md)).
- **An update that does not fit moves out of the table.** A number or boolean is written in its slot. Anything else goes into an ordinary JS array beside the table, and the slot then holds its index, as a negative number. Nothing after it moves, the JSON bytes are never touched, and a longer string needs no room there. A getter already looks at that word, so an unedited read does no extra work. The rejected alternative keeps edits on the view objects: it has to keep every list and map item's view alive so edits are not lost, and that took Cloudflare's full read from 96.4 to 138.0 ms.
- **`--emit-dts` generates the views.** It already writes the loader `.mjs` (`generateWasmLoader`, [`src/interop/wasm.ts`](../../src/interop/wasm.ts)) and the `.d.ts` (`generateDts`, [`src/interop/dts.ts`](../../src/interop/dts.ts)), so no new output flag is needed.
- **Frameworks watch the document, not each field.** Measured on the earlier flat views (DigitalOcean, every field, 7 rounds), whose getters have the same shape:

  | framework | what was measured | result |
  | --- | --- | --- |
  | Vue 3.5.48 | deep `reactive()` over a view, against the raw view | 110.9 ms against 8.8 ms (12.6x) |
  | Vue 3.6.0-rc.20 | the same | 108.7 ms against 12.0 ms (9x) |
  | Vue 3.6.0-rc.20 | views marked `__v_skip`, held in reactive state | 13.0 ms; views stay raw, nested ones included (3.5 also keeps them raw) |
  | Vue 3.5 and 3.6 | a `shallowRef` holding the view, replaced by a new document | computed reran once, same checksum as raw |
  | React 19.3.1 | `renderToString` of a component reading `api.info.title` and `api.paths.size` | renders as it does from a plain object |

  Vue 3.6's Vapor mode shares the `@vue/reactivity` package that these rows measured, so it needs nothing different. S6 adds the flag that stops Vue from proxying views, and one change signal per document for edits.
- **Other frameworks come through WP97's store.** [`wp97-web-frameworks.plan.md`](wp97-web-frameworks.plan.md) S6 builds a framework-neutral store with React, Vue and Solid bindings. S6's `subscribe` and `version` are the shape such a store reads, so this plan builds no binding of its own. WP97 S13 and S14 replace that store with one over `nish/signals`; its hooks take any object with `value` and `subscribe`, which a view's change signal can give.

## JSON views S1 — A wasm32 program that hashes links and seeds its key from the host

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
- [`runtime/page-gfx.mjs`](../../runtime/page-gfx.mjs) loads a game through its generated loader, so it does not change.
- A `--threads` worker answers no page import. The page fills the shared key first, and a worker that arrives before it throws.
- A loader mentions the import only for a program that hashes a keyed `Map` or `Set`.
- A host that withholds it fails at instantiation with a `LinkError`, never with a fixed key.

**The link has to run the constructor.** `--export-all` exports `__wasm_call_ctors`, and `wasm-ld` then leaves the constructors to the host, so under `--profile wasm` the key would stay all zeros. `scripts/build.sh` links a program that names `@nish_entropy`, as IR, bitcode or an object, with `--export-dynamic` and the arena's entry points by name instead. A page that links C exports `_initialize`, which the loader calls.

**The compile names the target.** A host compile's IR calls `getentropy` whatever it is linked as, so a page's program is compiled with `--target wasm32`.

**WASI and native targets do not change.** `wasm32-wasi` still reaches `getentropy` through `random_get`.

**Tests** are the `wasm-hash-seed` checks in `tests/suite/wasm.js` over `tests/host-import/hash-seed`:

- A `Map<string, i32>` program and a `Map<i64, i32>` program each build under `--profile wasm` and `--profile wasm-host`. Each runs twice in Node through the generated loader and prints its key hash, and the two runs differ.
- A mutant replaces the import with a constant. The two runs then agree, so the check fails.
- A program with no hashing collection lists no `nish` import under either profile.

**Pins this moves:**

- [`examples/break-web/help.ts`](../../examples/break-web/help.ts) and `docs/site/break/`: regenerate with `node examples/break-web/build.mjs`.
- [`demos/manifest.json`](../../demos/manifest.json): regenerate with `node examples/gfx/demos/build.mjs`, because `scripts/build.sh` changes.
- `DECLARED` entries in a file of its own under [`tests/nish-cmp/`](../../tests/nish-cmp/README.md): one for each wasm32 corpus program whose IR moves, and a `file: "exit"` entry for each that flips from refused to compiling.

No runtime C file changes, so no `.text` budget moves.

**Security record.** [`docs/security/wasm-host.md`](../../docs/security/wasm-host.md) records the import. It is what keeps a page's maps from being flooded with chosen colliding keys, so its row cites the constant-key check.

**Collision with fallible-builtins.** [`fallible-builtins.plan.md`](fallible-builtins.plan.md)'s `ms-*` stages handle a hash-seed failure on native targets. On wasm32 the seed cannot fail inside the module: without the import it does not instantiate, and an exception the page's source throws ends the call that asked.

## JSON views S2 — The table format, written down and checked against the field kinds

**Owns:** `docs/json-views.md`, `tests/suite/json-views.js`, `docs/README.md` (the first two new)

**Depends on:** none

`docs/json-views.md` (new) defines the format that S3 writes and S4 and S5 read. It starts from the prototype's layout ([`bench/json-views/table/openapi-table.ts`](../../bench/json-views/table/openapi-table.ts) writes it, [`views.mjs`](../../bench/json-views/table/views.mjs) reads it), which covers strings, booleans, nullable classes, lists of classes, string lists and maps of classes. The rest below is new design.

The table is `i32` words. A **row** is a run of words, named by the index of its first one. Every row that wasm writes starts at an even index, and a record puts its two-word fields first, so every 8-byte value is at an even index. Row 0 means null, or an empty list. Row 1 is an empty map. Words 0, 1 and 2 are therefore always zero: read as a list, row 0 has a count of 0, and read as a map, row 1 has a count and an index size of 0. Rows, counts and string lengths are never negative, so a negative word always marks an edit or a default string (below).

**Header,** from word 3:

| field | holds |
| --- | --- |
| layout hash | FNV-1a over the root class's field names, kinds, slots and default strings, recursively |
| map key | 4 words: the program's string-hash key, for every map's hash index in this table |
| root | the root record's row |
| code, `errorAt` | a strict decode's failure |
| `stopped`, repair count, the repair log's row | what `JsonDecoder` answers under `coerce` ([`std/json-typed.ts`](../../std/json-typed.ts)): each kept repair's offset, code, keyword and action |

The generator writes the same layout hash into the wasm and into the views, so a view refuses a table from another build of the class, such as a stale cached `.wasm` beside a new `.mjs`.

**The map's hash index.** The prototype's index uses FNV-1a with no key, so a document with chosen colliding keys turns every `get`, and the duplicate-key check when a map closes, into a scan. A seeded FNV-1a does not fix that, because its low bits depend only on the seed's low bits. So the index uses the hash a `Map<string, V>` uses: SipHash-1-3 under the program's own random key (`@nish_hash_key`, [`src/features/collections/emit.ts`](../../src/features/collections/emit.ts), JSON-13 in [`docs/security/json.md`](../../docs/security/json.md)), over the key's unescaped UTF-8 bytes. The key is copied into the header, and the views compute the same hash in JS with pairs of 32-bit numbers. Giving it to the page is safe, because the page supplied the randomness (S1) and the attacker is whoever wrote the document. `toObject` and `toJSON` never write it.

**Slots:** one row on the page per `JSON_FIELD_*` kind in [`src/features/json/typed.ts`](../../src/features/json/typed.ts):

| kind | words |
| --- | --- |
| `boolean` | one bit of a flags word |
| `i32`, `u32` | 1: the value |
| `f64`, `i64`, `u64` | 2, at an even index, so a `Float64Array` or `BigInt64Array` over the same buffer reads them |
| `string` | 2: byte offset, then a length word (29 bits of length, a bit for "holds a non-ASCII byte", a bit for "holds an escape") |
| class | 1: its record's row; 0 is null |
| array of `i32`, `u32` or `boolean` | 1: the row of a count, then one word per item |
| array of `f64`, `i64` or `u64` | 1: the row of a count, one unused word, then two words per item |
| string array | 1: the row of a count, one unused word, then `string` slots |
| array of classes, array of unions | 1: the row of a count, then one row per item |
| enum (string or numeric) | 1: the member's index |
| enum array | 1: the row of a count, then one member index per item |
| variant tag | nothing: the variant says it |
| `Map<string, V>` | 1: the row of a count, an index size, the entries, then a hash index when there are more than 8. An entry is a 2-word key and its value: 3 words for a one-word value (a `boolean` included), 4 for a two-word one |
| tagged union | 1: the row of a variant index and that variant's record row |
| `JsonRaw`, `JsonNumber` | a `string` slot over the raw text |

**Options:**

| option | layout |
| --- | --- |
| nullable class, map, array | row 0 is null where the field is nullable; an empty list then has a row of its own with count 0 |
| nullable string | offset 0 with length 0 is null; an empty string's offset is never 0, because its quote comes before it |
| `optional` | a missing key's slot holds the default |
| `presence` | as `optional`, plus one flags bit read as a boolean |
| `rename` | changes only the wire name, which `toObject` and `toJSON` use |
| `unwrap` | laid out as usual; `toObject` and `toJSON` write the one field's value, as `jsonEncode` does |
| `rest` | a map of `JsonRaw` |

**A default that is not in the JSON.** A repaired or missing string can take a default such as `"string"`, which is nowhere in the page's bytes. The generator gives each such string an index, and the slot holds that index as a side-array index (below). Each document's side array starts as a copy of those strings. A default of `""` needs no index on a field that is not nullable, where offset 0 with length 0 reads as `""`; on a nullable field it needs one, because there the same words mean null. Number and boolean defaults, `new C()`, `[]` and `new Map()` are written as ordinary slots when a record starts.

**A coerced value needs no text of its own.** A number or boolean coerced to a string is the raw token's own offset and length, and a string coerced to a number is the number's slot.

**The slot states an edit uses.** A `string` slot whose second word is -1 holds a side-array index in its first word. A row word that is negative is `~index` into the side array. In a row that an edit has moved out (a list or map that grew), the count word is `~index`. wasm writes these only for default strings.

**Reader rules:**

- Check the layout hash first. On a mismatch, throw a `TypeError` naming the class.
- `toObject()` gives a plain object in the wire shape `jsonEncode` writes, with `i64` and `u64` as `bigint`. Map keys are set as own properties, so a `__proto__` key changes no prototype.
- `toJSON()` gives the same object with `i64` and `u64` as numbers. It throws a `RangeError` for a value beyond ±2^53, so `JSON.stringify(view)` never silently loses digits.
- Both stop past `JSON_WRITER_MAX_DEPTH` ([`std/json.ts`](../../std/json.ts)) levels with a `RangeError`, because an edit can make a value hold itself.

**Limits, on the page and in the guide:** one string is at most 512 MiB of JSON text, and the JSON at most 2 GiB. Past either, the decode answers `JSON_DECODE_TABLE_LIMIT`.

**The check.** A `tests/run.js` json check reads every `JSON_FIELD_*` constant from `typed.ts` and fails when one has no row on the page. A kind that [`openapi-typed-json.plan.md`](openapi-typed-json.plan.md) adds later (map arrays, nested arrays, nullable scalars) needs three things: a row here, a table body (S3) and a view (S4). This check only sees the row. S3's refusing default is what stops a kind that has a row and no table body.

## JSON views S3 — jsonDecodeTable, a decoder that writes the table instead of objects

**Owns:** `std/json-typed.ts`, `std/README.md`, `src/features/json/**`, `src/checker/std-modules.ts`, `src/checker/program.ts`, `src/checker/generics.ts`, `src/checker/structs.ts`, `src/codegen/emit.ts`, `src/analysis/inline-arrays.ts`, `src/analysis/attributes.ts`, `src/diagnostics/codes.ts`, `tests/suite/json-views.js`, `tests/link/json_table/**`, `tests/cases/json_table_*`, `tests/nish-cmp/json-table.js`, `tests/perf-baseline.json`, `tests/json-coerce-corpus.js`, `tests/wordings/**`, `docs/json-views.md`, `docs/security/json.md`, `docs/security/README.md`, `docs/LANGUAGE.md`, `docs/IR_COOKBOOK.md`, `docs/cookbook/json-*.ts`, `docs/guide/using-nish/typed-json.md`, `docs/guide/using-nish/standard-library.md`, `docs/wp48-layout-survey.txt`, `docs/wp61-json-typed-checks.md`, `docs/wp62-json-schema-classes.md`, `docs/wp69-json-schema-runtime.md`, `bench/instructions.json`

**Depends on:** S2

**The API,** in [`std/json-typed.ts`](../../std/json-typed.ts):

```ts
export const decodeApi = (json: u8[]): JsonTable<Api> => {
  const d = new JsonDecoder(json, 0, json.length, new JsonLimits())
  const out = new JsonTable<Api>()
  jsonDecodeTable(d, out)
  return out
}
```

- `jsonDecodeTable = <T>(d: JsonDecoder, out: JsonTable<T>): i32` is declared the way `jsonDecode` is: an erased generic arrow that panics under Node, with `T` inferred from `out`, because Nish writes no type arguments at a call. It returns the code `jsonDecode` returns. `T` must be a class that `jsonDecode` accepts, strict or `coerce`, and the NL2424 and NL29xx rules apply unchanged.
- `JsonTable<T>` holds the words, the number used, and the JSON array it was decoded from. Its writes are checked: a write outside the words, or past the limits of S2, sets a sticky `JSON_DECODE_TABLE_LIMIT` (a new code at the next free number after -27), and never panics. A `--deny-panics` caller can therefore reach it.
- The words grow by doubling from a first size taken from the JSON's length. The prototype has a fixed 24 MiB array instead, so S7's gate also measures the growth.
- `JsonDecoder` gains the readers in [`bench/json-views/table/json-typed-spans.txt`](../../bench/json-views/table/json-typed-spans.txt): one that answers a string's place rather than its text, one for a key's place, and one that stops at a given key. Keep their state on `JsonTable` rather than in new `JsonDecoder` fields where possible, so existing programs' IR does not move.

**The generated code.** New `PART_*` constants after `PART_DECODE_IN` in [`src/features/json/emit.ts`](../../src/features/json/emit.ts) give one table body per class, list, map and union, beside `emitJsonDecodeBody`, `emitJsonDecodeArrayBody`, `emitJsonDecodeMapBody` and `emitJsonDecodeUnionBody`. [`openapi-table.ts`](../../bench/json-views/table/openapi-table.ts) is what they should write for its classes. The rules that are easy to miss:

- A record writes its defaults first, then its fields. A repair calls the same `coerce*` methods as `jsonDecode`.
- An open list or map collects its rows on a scratch stack, and is written as one run when it closes.
- `jsonDecode` finds a duplicate map key when it reaches it, but the table finds it when the map closes. It then decodes again, stopping at that key, so the values and the error are the same. The stop moves to an earlier key each time, or the decode ends; the check below proves that it ends, and S3 records how many runs a document with many duplicates can cause.
- The emitter writes the calls to the string hash itself and registers `seedHashKey`, so a program with no `Map` still gets a seeded key. S1 is what lets that link on wasm32.
- That hash is slower than the prototype's. Before S3 merges, measure its decode against the prototype's on both OpenAPI documents with `bench/json-views/table`, and put the interleaved table in the PR. S7 judges the shipped result.
- The switch over field kinds has a refusing default with a new diagnostic code, so a kind with no S2 row never compiles into wrong words.

**Routing.** Add the role to `jsonRouteRole` ([`src/features/json/typed.ts`](../../src/features/json/typed.ts)). Every site that names `jsonDecode` has to learn the new entry: [`src/checker/std-modules.ts`](../../src/checker/std-modules.ts), [`src/checker/program.ts`](../../src/checker/program.ts), [`src/checker/generics.ts`](../../src/checker/generics.ts) (through `jsonRouteRole`), [`src/features/json/emit.ts`](../../src/features/json/emit.ts), [`src/features/json/typed.ts`](../../src/features/json/typed.ts), [`src/codegen/emit.ts`](../../src/codegen/emit.ts), [`src/analysis/inline-arrays.ts`](../../src/analysis/inline-arrays.ts), [`src/analysis/attributes.ts`](../../src/analysis/attributes.ts) and the messages in [`src/diagnostics/codes.ts`](../../src/diagnostics/codes.ts). Grep `jsonDecode` across `src/` for any this list misses.

**Pins.** The new `JsonDecoder` methods move later lines of `std/json-typed.ts`: grep `std/json-typed.ts:[0-9]` and `"module":"std/json-typed.ts"` across `tests/` and `docs/`. `node tests/nish-cmp.js --no-sidecars` says whether any program's IR moved and needs a `DECLARED` entry, and `node bench/run.mjs --instructions --check` that no `jsonDecode` count rose. No runtime C file changes. Only a program that calls `jsonDecodeTable` gets the table bodies, so no other program grows.

**Tests:**

- `tests/link/json_table/` (native): decode a fixture that has every kind and option, strict and with coerce, and print the table's words in `expected.out`, except the header's map key and the hash-index words, which differ on every run. Instead, look up every key of a map with more than 8 entries, and one it does not have. A document that fails strict, a stopped coerce, a duplicate map key and a table past its limit each print their code.
- A random check in the `json` section of `tests/run.js`, from the prototype's `check.mjs --random`: damaged and random documents through `jsonDecode` and `jsonDecodeTable` give the same values, repair log, code and `errorAt`. Two mutants, no second run for a duplicate key and a skipped default, each make it fail.
- A keyed-index check: two runs of one program give different index words for the same document, and a mutant with a constant key makes it fail.
- A positive `tests/cases/json_table_*` with a golden `.ll`, registered with `node tests/differential/goldens.js --update`.
- A negative: `jsonDecodeTable` into a class that is not typed JSON. Its `expected.err` provokes the new diagnostic code from `node scripts/gen-diagnostic-codes.mjs`.

**Security record.** [`docs/security/json.md`](../../docs/security/json.md) gets rows for what a crafted document can now reach: colliding map keys (the keyed hash), the table's growth (its limit), and the repeated run for duplicate keys. Each cites the check that fails without its guard.

### Decided — a JsonTable return type

Option A (owner, 2026-12-29, on #3695).

**How does a program say "send this to the page as views"?** The compiler generates views only for the classes the page reads, so something in the program has to name them.

- **A — `jsonDecodeTable` into a `JsonTable<T>` that the export returns (recommended, the default).** The export's return type names the class, and the program shows which decode builds objects and which builds a table. It costs one new function to learn.
- **B — a class option, `static readonly json = { view: true }`.** `jsonDecode` would write a table for such a class, so the same class could no longer be decoded into an object that wasm code reads.
- **C — a CLI flag, `--emit-views`.** The flag decides for the whole build, so a program could not keep one export on objects and another on views.

## JSON views S4 — A JsonTable crosses the loader as typed views with a .d.ts

**Owns:** `src/interop/wasm.ts`, `src/interop/dts.ts`, `tests/suite/interop-views.js`, `docs/json-views.md`, `docs/security/wasm-host.md`, `docs/security/README.md`, `docs/guide/using-nish/typed-json.md`, `tests/perf-baseline.json`, `src/interop/abi.ts`, `src/codegen/emit.ts`, `src/checker/program.ts`, `src/compile.ts`, `src/driver/compilation.ts`, `src/diagnostics/codes.ts`, `tests/fixtures/json-views/**`, `docs/LANGUAGE.md`, `docs/guide/using-nish/interop.md`, `scalar.config.json`

**Depends on:** S3

**Letting the result cross.** Today the loader skips a class result, and the `.d.ts` lists it as a comment. `wasmType` and `wasmSkipReason` in [`src/interop/wasm.ts`](../../src/interop/wasm.ts) will accept a `JsonTable<T>` result:

1. The loader copies the used words out, as it copies an array result.
2. It finds the JSON bytes. `JsonTable` keeps the array it was decoded from, so the loader reads that pointer and compares it with the header of each `u8[]` argument it copied in. When it is an argument the export never writes (`writtenParams` in [`src/interop/abi.ts`](../../src/interop/abi.ts)), the page's own `Uint8Array` is used and nothing is copied. When it is a written argument, or none of them, the loader copies the bytes out too.
3. It checks the layout hash and returns the document.

It needs what an array result needs: `runtime/runtime-wasm.c`, linked under `--profile wasm-host`.

**The document** is what the export returns on the page:

| member | holds |
| --- | --- |
| `value` | the root view, or `null` when a strict decode failed |
| `code`, `errorAt` | that failure, as `jsonDecode` and `JsonDecoder` give it |
| `stopped`, `repairCount`, `repairs` | the coerce answers, as `JsonDecoder` gives them |

**The views:**

- **One class per class reached from `T`,** with a getter per field (a `string`, `number`, `bigint`, `boolean`, nested view or `null`), a boolean for `presence`, `toObject()` and `toJSON()`.
- **Lists** have `length`, `at(i)` and iteration. **Maps** have `size`, `get(k)` through the hash index, `has(k)`, `keys()`, `values()`, `entries()` and iteration, in document order.
- **Strings are cut out of cached text.** The document turns the JSON bytes into text 16 KiB at a time, on first use, and an ASCII string is a slice of that text. A string with other bytes is decoded by itself, and one with an escape goes through `JSON.parse`. A string's `length` counts UTF-16 units, as any JS string's does.
- **`strEquals(field, s)`** compares without making the string. It is the read that keeps a search cheap.

**The `.d.ts`** gives the document type and each view as a class with `readonly` properties (S5 makes them assignable). A page that reads a field the class does not have fails `tsc`.

**Size.** The loader grows by one class per class reached. A module with no `JsonTable` export gets byte-identical `.mjs` and `.d.ts` output, and a check pins that.

**Tests.** A new `tests/run.js` interop section, mirroring the WP8 interop and host-import checks, builds an OpenAPI-shaped program and one with every S2 kind and option:

- **Agreement.** Every getter, and `toObject`, equals the input as the decoder reads it. The test parses with `JSON.parse`'s reviver source text, so `i64` and `u64` compare as `bigint`. With coerce, each field equals its documented coerced value. Strings cover escapes, two- to four-byte characters and strings that cross a 16 KiB boundary.
- **The bytes.** An export that writes its argument, and one that decodes bytes it made itself, still read correctly; a mutant that always uses the argument fails. An export that takes two `u8[]` and decodes the second reads the second; a mutant that takes the first fails.
- **Types.** `npx tsc --noEmit` passes on a page file and fails on a misspelt field.
- **Reader rules.** A `.mjs` from another build throws the `TypeError`, a `__proto__` map key changes no prototype, and an `i64` past 2^53 makes `toJSON` throw. Each has a mutant that removes the guard.

**Security record.** [`docs/security/wasm-host.md`](../../docs/security/wasm-host.md) gets a row per S2 reader rule, each citing its check. Its scope names `src/interop/wasm.ts` for particular functions, so add the view generator there by hand: `scripts/security-scope.mjs` does not cover that file.

**The guide page** says what a view is in one paragraph and one example, that the page must keep its JSON bytes unchanged, the limits, when to re-encode instead, and that `JSON.stringify` of a view is slower than of an object.

## JSON views S5 — Every property of a view can be updated

**Owns:** `src/interop/wasm.ts`, `src/interop/dts.ts`, `tests/suite/interop-views.js`, `docs/json-views.md`, `docs/security/wasm-host.md`, `docs/security/README.md`, `docs/guide/using-nish/typed-json.md`, `tests/perf-baseline.json`, `tests/fixtures/json-views/**`

**Depends on:** S4

A view's fields can be assigned, and its lists and maps changed, whatever the size of the new value. The table never has to move.

```ts
api.info.title += " (internal, edited)"          // longer than the original
api.paths.get("/zones").get.tags = ["a", "b"]    // a new array
api.components.schemas.set("Zone", { ... })      // a plain object as a new entry
```

**Where the new value goes:**

| assigned | what the setter does |
| --- | --- |
| `boolean`, a number, an enum member | writes the slot in place |
| a string | puts it in the document's side array; the slot holds its index. Editing the slot again reuses the index |
| a nested view of the same document | writes its row number, so both places are the same object, as in JS |
| a plain object, array, `Map`, or a view of another document | puts it in the side array, and reads give back that same object |
| `null`, for a nullable field | writes the null slot |
| list `push`, `pop`, `splice` | the first one copies the list into a JS array; the row's count word points to it |
| map `set` on a key it has | writes the entry's value |
| map `set` on a new key, `delete` | the first one copies the map into a JS `Map`; the row's count word points to it |

- **Every view of a place sees the edit.** Views hold no values, only a position, so two views of one record always agree. An empty list or map has no row of its own, so its view also keeps the slot it came from, and its first change writes there.
- **The interfaces are part of `Array` and `Map`.** A list has no index assignment: `splice(i, 1, v)` replaces an item, because `list[i] = v` would need a `Proxy` on every list.
- **What an edit checks.** A setter that writes in place refuses a value its slot cannot hold: a number outside the field's type throws a `RangeError`, and an unknown enum member a `TypeError`. Everything else is checked by `tsc` only. An edit runs no coercion and no `constraints`.
- **What it costs.** The Context table has the figures. The first added or deleted key of a map copies that map, which is most of the "20 paths" row. A replaced value's old words stay until the document is dropped.
- **Sending it back.** `JSON.stringify(api)` writes the edits, and the text goes to the server, a worker or a wasm export that takes JSON.

**The `.d.ts`.** Each property gets a getter type (the view) and a wider setter type (the view, or a plain object of the same shape), which TypeScript allows for accessors.

**Tests.** The prototype's `check.mjs --edits` moves into the interop section, over the generated views and every S2 kind: random edits on a view and on a plain object, compared field by field, as JSON text, and after decoding that text again. Two views of one record are held across each edit. Mutants, each of which must fail the check: a string's index written to the wrong side entry, a list's first change not seen by a second view, an empty list's first `push` lost, a deleted map key still found, a number stored without its range check, and no depth cap on a record assigned into itself.

### Decided — nested objects the same, items new

Option A (owner, 2026-12-29, on #3708).

**Is `api.info` the same object each time it is read?** A view is made when it is read, so `api.info === api.info` is false in the prototype. That matters to React's `memo` and hook dependencies and to a `Map` keyed by objects.

- **A — nested objects are the same view each time; list and map items are new ones (recommended, the default).** Keeping the view of a nested object cost nothing measurable. Pages key list items by an id already.
- **B — always the same view.** This is what plain objects do, but keeping every item's view took Cloudflare's full read in Node from 96.4 to 137.6 ms.
- **C — always a new view,** as the prototype does. It is the least code, and the guide would tell React users to compare fields instead.

## JSON views S6 — Views in Vue and React state

**Owns:** `src/interop/wasm.ts`, `src/interop/dts.ts`, `tests/suite/interop-views.js`, `docs/json-views.md`, `docs/security/wasm-host.md`, `docs/security/README.md`, `docs/guide/using-nish/typed-json.md`, `tests/perf-baseline.json`, `tests/fixtures/json-views/**`

**Depends on:** S5

**The flag.** The document and view base classes define `__v_skip` on their prototypes as a non-enumerable `true`. Vue's `reactive()`, `ref()` and template state then leave a view and every nested view raw. `markRaw` on one instance could not do this, because it does not reach the views a getter makes. This was probed with Vue 3.5.48 and 3.6.0-rc.20 (see Approach). Other frameworks ignore the flag, and the repo takes no dependency on Vue or React.

**The change signal.** An edit changes a view without changing its identity, so a framework has to be told. The document gets three members:

| member | does |
| --- | --- |
| `version` | a number that every edit raises |
| `subscribe(fn)` | calls `fn` after every edit and returns a function that stops it |
| `update(fn)` | runs `fn` and notifies once at the end, for many edits together |

Edits to a plain object that was assigned into a view are not seen, because they do not go through a view; the guide says to assign it again or call `update`.

**The guide shows the patterns:**

| framework | pattern |
| --- | --- |
| Vue (Vapor too) | `const doc = shallowRef(mod.decodeApi(bytes))` and `doc.value.subscribe(() => triggerRef(doc))` |
| Signals (Preact, and the TC39 proposal's shape) | a signal holding `doc.version`, set in `subscribe` and read beside the view |
| React | `useSyncExternalStore(doc.subscribe, () => doc.version)`; a new document is new state |

It also says that a component that shows edited fields must read them when the version changes rather than be memoised on the view, that a deep `reactive()` over a document would cost 9–12.6x on a full read, and that Svelte, Solid and the rest get views through WP97 S6's store. Before the page is written, each pattern runs once in a scratch folder with a pinned Vue and React: an edit to a nested field, a longer string, a `push` and a new document must each show. The PR body records the versions and the result.

**Tests.** `tests/run.js` interop checks walk every generated prototype for the flag, and make each kind of edit in S5's table and expect one notification for each, and one for many inside `update`. A mutant that drops the flag and one that skips the signal in a map's `delete` must each fail.

### Decided — the whole document

Option A (owner, 2026-12-29, on #3697).

**Should getters also report each read, for frameworks that track per field?**

- **A — no; an edit reruns whatever watches the document (recommended, the default).** Reads stay as fast as measured. A page with thousands of live bindings to one document reruns all of them on an edit, and can split its state into more documents or `computed` values.
- **B — an opt-in `track` hook that every getter calls.** Only the bindings that read the edited field rerun. Every read pays a check, and the generated code follows a tracking API's shape. A single version signal read in every getter took 14.8–16.2 ms against 13.7–14.2 ms on the earlier views.

## JSON views S7 — The json-views bench on the shipped code

**Owns:** `bench/json-views/**`, `docs/BENCHMARKS.md`

**Depends on:** S5

**Sides:**

- The table side calls `jsonDecodeTable` and reads and edits through the generated views, so the bench measures what ships.
- `JSON.parse` plus the hand-written coercion and check, and wasm re-encoding plus `JSON.parse`, stay as the alternatives.
- The flat-buffer prototype goes: its figures stay in this plan's Approach.
- The orders case (small records of numbers) stays, because re-encoding may win there and the guide has to say so.

**The bench does not build today.** 0.77.0 refuses `orders.ts` and `openapi.ts` (a `coerce` class decoded through `JsonDecoder`) and `table/openapi-table.ts` (`stringSpan` and `coerceMark`, which S3 adds), so this stage moves them to the shipped API first.

One runner replaces `cli.mjs`, `browser.mjs` and `table/run.mjs`: `node build/json-views/run.mjs`, with `--browser` for Chromium. Its rows are reading every field, reading a few, the two edits and `JSON.stringify`.

**`--base <compiler>`** goes in `bundle.mjs`, following `bench/json-fields/run.mjs`. It builds a second bundle with the named compiler, and `run.mjs` interleaves the two, so a later change to the decoder or the views can be measured against `main`.

**Gate.** The gate is `node build/json-views/run.mjs --rounds 7` and the same with `--browser`, run unchanged on `main`. On both OpenAPI documents, "every field" and "a few fields" must beat `JSON.parse` by at least the ratios in the Context table, or be within the run's A-vs-A band of them. A miss names its cachegrind per-call cause; more rounds never turn a miss into a pass.

**The record** is `bench/json-views/README.md` plus a `docs/BENCHMARKS.md` section. Each table gives the rounds (7), each side's median and spread, the A-vs-A band, the CPU model string, the Node and Chromium versions, and a commit `main` can reach.

## Slicing

**Shared (append-only):** `tests/run.js`, `tests/suite/sections.js`, `tests/suite/harness.js`, `scripts/shard-costs.mjs`, `tests/shard-costs.json`, `tests/section-reads.json`, `scripts/long-paragraphs.txt`, `docs/BENCHMARKS.md`

**Generated:** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` with its routes in `scalar.config.json`, `docs/site/break/**`, `demos/manifest.json`

- S2, S3, S4, S5 and S6 run one after another. S7 starts when S5 has merged and can run beside S6.
- Checks for the table go in `tests/suite/json-views.js`, a section `node tests/run.js json` selects. Checks for the views go in `tests/suite/interop-views.js`, a section `node tests/run.js interop` selects. Neither goes in the body of `tests/run.js`.
- The guide page is `docs/guide/using-nish/typed-json.md`. It exists, so no stage adds a page or a route for one.
- S3's new refusal takes the next free NL29xx code when its PR opens. Codes are a registry every plan shares: rerun `node scripts/gen-diagnostic-codes.mjs --check` after any merge of `main`.
- S3 measures its decoder against the prototype in a scratch copy, because the prototype under `bench/json-views/table` does not build on 0.77.0. It leaves `bench/json-views` to S7.
- A stage does not edit this plan file. The lead tracks the todos.

## Decisions

**Approved:** by the owner on issue 3692, against `main` at 00ecda51.

- Run: defaults. Merges approved in advance: none.
- S3: `jsonDecodeTable`, and an export that returns `JsonTable<T>`.
- S4: with two memories, the default, the page cannot read the returned table's fields, so they cross through an exported helper. The exchange area's limit under `--memory` is documented.
- S5: a nested object keeps one view; a list or map item gets a new one at each read.
- S6: an edit reruns whatever watches the document. It has the landed store's shape: `version()` is a method, and `subscribe` calls back at once. Where S6's text above says `doc.version`, this line wins.

## Acceptance criteria

Derived from the plan's goals.

1. A program whose wasm export returns `JsonTable<T>`, built by the merged compiler, gives a page views whose every getter and `toObject()` equal what `jsonDecode` gives for the same input, strict and coerced, with one and with two memories.
2. For a document the strict decoder refuses, `jsonDecodeTable` reports the same code and `errorAt` as `jsonDecode`, natively and in wasm.
3. A page typed against the generated `.d.ts` passes `tsc --noEmit`, and the same page with a wrongly typed read or assignment fails it.
4. After scalar, nested, list and map edits, `JSON.stringify(view)` equals `JSON.stringify` of a plain object given the same edits, and the page's original JSON bytes are unchanged.
5. In Vue and in React, at pinned versions and in Chromium, the guide's pattern rerenders after an edit; `update` with many edits notifies once; and Vue does not proxy a view.
6. A module with no `JsonTable` export produces the same loader and `.d.ts` bytes before and after S4 to S6.
7. A field kind the table does not support is refused at compile time with a diagnostic whose code `docs/LANGUAGE.md` or the reference explains.
8. `node build/json-views/run.mjs --rounds 7`, in Node and with `--browser`, shows "every field" and "a few fields" beating `JSON.parse` on both OpenAPI documents by at least the Context table's ratios, or within the A-against-A band.
9. Someone who follows only `docs/guide/using-nish/typed-json.md` can build a page that decodes, reads, edits and sends back a document.

## Out of scope

- Reading a `JsonTable` from Nish code. Native and wasm code that needs the values uses `jsonDecode`; the table is for JS.
- Sending a value that wasm built itself, not decoded from JSON, as a view. `jsonEncode` stays the way.
- Sending a document to a worker or storing it as it is. The table could travel with its JSON bytes, but then a view would read a table that this module did not write, and needs bounds checks on every read. Until then, send `JSON.stringify(view)`.
- A faster `JSON.stringify` for views, which could copy the JSON text of every part no edit touched.
- Running coercion or `constraints` on an edit.
- Borrowing wasm memory instead of copying the table. That is the caller-owned result in [`wp30-bytes-interop.plan.md`](wp30-bytes-interop.plan.md), which would apply here unchanged.
- A tagged union as the root of a table (`jsonDecodeUnion`). A class with a union field works.
- N-API (`--emit-napi`). A native addon can hand JS the object graph directly.
- Bindings for Svelte, Solid, Angular and other frameworks. WP97's store carries views to them (S6 today, S13 once it lands).

## Tests

| stage | where | mirrors |
| --- | --- | --- |
| S1 | `tests/run.js` wasm-host checks: string and integer maps through the generated loader, the constant-key mutant, no import without a map | the host-import section of `tests/run.js` |
| S2 | `tests/run.js` json check: a row for every field kind | — |
| S3 | `tests/link/json_table/`, a random check against `jsonDecode` with mutants, `tests/cases/json_table_*`, a negative `.err` | `tests/link/json_coerce/`, `bench/json-views/table/check.mjs --random` |
| S4 | `tests/run.js` interop section: agreement, whose bytes, `tsc`, reader rules with mutants | the WP8 interop and module-storage sections |
| S5 | the same section: random edits against plain objects with mutants | `bench/json-views/table/check.mjs --edits` |
| S6 | the same section: the flag and the change signal | — |

## Verification

- Each stage runs its own `verification` line, plus CLAUDE.md's definition of done for what it touches.
- S1 and S3 to S6 change `src/`, so each includes `node tests/run.js performance` and `WASI_SYSROOT=/usr node tests/run.js wasi`. S1 and S3 can move a program's IR, so both also run nish-cmp.
- S7 is judged by the unchanged output of `node build/json-views/run.mjs`.
