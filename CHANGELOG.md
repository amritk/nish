# Changelog

All notable changes to Nish, newest release first. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/). Nish is on 0.x, where a breaking
change moves the minor version.

Each release lists one line per change, under the heading its kind gives,
with a link to the pull request that holds the full description and the diff.
The same entries with their full descriptions are in
[`changelog/`](https://github.com/amritk/nish/tree/main/changelog), one JSON
file per release, and each release's notes and downloads are on the
[releases page](https://github.com/amritk/nish/releases).

<!-- Generated: scripts/changelog-gen.mjs writes each section from changelog/<version>.json when a release is cut. Fix a wording in the JSON and re-render; edits here are overwritten. -->

## [Unreleased]

## [0.80.0] - 2027-01-02

### Breaking changes

- interop: Read exported arrows in host modules, and arrowify async functions ([#4620](https://github.com/amritk/nish/pull/4620))

### Added

- runtime: WP114 S4 — meshes that change every frame ([#4663](https://github.com/amritk/nish/pull/4663))
- interop: Add textInput, the clipboard and input methods (WP92 S13) ([#4582](https://github.com/amritk/nish/pull/4582))
- runtime: WP117 S1 — more shapes, and many shapes in one mesh ([#4630](https://github.com/amritk/nish/pull/4630))
- runtime: Serve files, write JSON and read QUIC streams with less CPU, and add fileOpenNoLinks and fileMtime ([`0819314`](https://github.com/amritk/nish/commit/0819314))
- interop: WP97 S12 — an exported store class reaches the page ([#4627](https://github.com/amritk/nish/pull/4627))
- runtime: WP117 S4 — signs and scoreboards in a real font ([#4644](https://github.com/amritk/nish/pull/4644))
- runtime: Settings for the six gun sounds, and settings and a seed for drumHit ([#4678](https://github.com/amritk/nish/pull/4678))
- runtime: WP117 S2 — curves, and shapes along them ([#4684](https://github.com/amritk/nish/pull/4684))
- runtime: WP97 S2 — nish/net/dispatch, one request answered with no socket ([#4601](https://github.com/amritk/nish/pull/4601))
- runtime: WP117 S5 — the ballpark demo ([#4709](https://github.com/amritk/nish/pull/4709))
- interop: Nish/store, createStore and the signal hooks ([#4685](https://github.com/amritk/nish/pull/4685))

### Fixed

- runtime: Reading a route parameter no longer keeps memory ([#4640](https://github.com/amritk/nish/pull/4640))
- runtime: Ed25519 signing in a speed build no longer branches on the secret key ([#4694](https://github.com/amritk/nish/pull/4694))
- runtime: A graceful stop no longer cuts the last HTTP/1.1 answer short ([#4707](https://github.com/amritk/nish/pull/4707))

### Performance

- runtime: HttpServer reads the clock once per answer on HTTP/2 ([#4635](https://github.com/amritk/nish/pull/4635))
- runtime: HTTP/3 field lines are looked up by name length and copied in bulk ([#4674](https://github.com/amritk/nish/pull/4674))

### Documentation

- List the UI pixel pack among the loads WP68 kept ([#4670](https://github.com/amritk/nish/pull/4670))
- Try a reason for leaving out planned work before recording it ([#4671](https://github.com/amritk/nish/pull/4671))
- codegen: Record that a stored Dyn missed its speed gate and was not built ([`105d0a9`](https://github.com/amritk/nish/commit/105d0a9))

### Tests

- self: Build examples/multi strictly in the --emit-checked check ([#4675](https://github.com/amritk/nish/pull/4675))
- runtime: WP114 S6 — a full-size scene, measured ([#4676](https://github.com/amritk/nish/pull/4676))
- runtime: The Windows save test reads its save back in a second run ([#4705](https://github.com/amritk/nish/pull/4705))
- Fail CI on a skipped check that is not on a named list ([#4720](https://github.com/amritk/nish/pull/4720))

### CI

- spec: PRDESC S2 — claims proven for every input, in CI ([#4614](https://github.com/amritk/nish/pull/4614))
- spec: Count a nish that crashes as a tool failure in the claims gate ([#4721](https://github.com/amritk/nish/pull/4721))


## [0.79.0] - 2027-01-01

### Breaking changes

- interop: WP99 S7 — variadic C calls, and a fixed-arity declaration of one refused ([#4573](https://github.com/amritk/nish/pull/4573))
- runtime: Nish/page/frame and nish/page/game draw with WebGPU only ([#4592](https://github.com/amritk/nish/pull/4592))

### Added

- runtime: WP114 S7 — a page call copies only what it touches of the frame std/gfx records ([#4538](https://github.com/amritk/nish/pull/4538))
- runtime: Http1Server.acceptFrom answers a connection with its client's address ([#4285](https://github.com/amritk/nish/pull/4285))
- runtime: Record up to 512 draws and 2,048 commands a frame ([#4361](https://github.com/amritk/nish/pull/4361))
- checker: Follow wide types and paths in the loop pre-pass, and print NL2559 and NL2523 once ([#4588](https://github.com/amritk/nish/pull/4588))
- runtime: WP117 S3 — pictures painted in code ([#4616](https://github.com/amritk/nish/pull/4616))
- interop: An exported async function runs to its end in a Node addon ([#4632](https://github.com/amritk/nish/pull/4632))
- runtime: WP114 S3 — characters that move on a skeleton ([#4641](https://github.com/amritk/nish/pull/4641))
- cli: WP38 S19 — a WASI build takes --cpu simd128 ([#4628](https://github.com/amritk/nish/pull/4628))

### Fixed

- checker: Resolve a call to a local function before any builtin of its name ([#4398](https://github.com/amritk/nish/pull/4398))
- runtime: Static file answers no longer keep memory after each request ([#4624](https://github.com/amritk/nish/pull/4624))

### Performance

- runtime: Scan YAML text sixteen bytes at a time ([#4586](https://github.com/amritk/nish/pull/4586))
- runtime: Unmask WebSocket payloads sixteen bytes at a time ([#4622](https://github.com/amritk/nish/pull/4622))

### Changed

- runtime: WP68 S8 — the byte-buffer grow ([#4587](https://github.com/amritk/nish/pull/4587))
- runtime: The JSON writer escapes through std/molecules/json-escape.ts (WP68 S5) ([#4589](https://github.com/amritk/nish/pull/4589))

### Documentation

- security: Name the fuzz runs of websocket-client and tls-server-flight ([#4580](https://github.com/amritk/nish/pull/4580))
- plan: Drop the WebGL 2 follow-up from the code editor plan ([#4591](https://github.com/amritk/nish/pull/4591))
- plans: Plan machine-checked pull request descriptions ([#4567](https://github.com/amritk/nish/pull/4567))
- interop: Teach Dyn<I> as the way to choose a class at run time ([#4625](https://github.com/amritk/nish/pull/4625))
- cli: Warn that a narrow profile can slow untrained code ([#4660](https://github.com/amritk/nish/pull/4660))
- cli: Say when to merge a profile with --sparse ([#4664](https://github.com/amritk/nish/pull/4664))

### Tests

- spec: PRDESC S1 — pin vector 0.9.0 ([#4605](https://github.com/amritk/nish/pull/4605))
- self: VSPEC S8d — RFC 7541 HPACK integer and Huffman decoding ([#4606](https://github.com/amritk/nish/pull/4606))
- bench: WP38 S20 — measure 256-bit vectors against pairs of 128-bit ones ([#4617](https://github.com/amritk/nish/pull/4617))
- cli: Examples-strict S10 — refuse a new opt-out under examples/ ([#4585](https://github.com/amritk/nish/pull/4585))
- bench: WP38 S18 — measure fast-math as the default ([#4634](https://github.com/amritk/nish/pull/4634))
- self: Declare the byte-buffer grow in the two WebSocket unmask programs ([#4651](https://github.com/amritk/nish/pull/4651))

### CI

- Add an LLVM 21 trial lane and a probe of what it changes ([#4583](https://github.com/amritk/nish/pull/4583))


## [0.78.0] - 2026-12-31

### Breaking changes

- runtime: WP100 S4 — the postgres connection lifecycle on std/fsm ([#4286](https://github.com/amritk/nish/pull/4286))
- runtime: Send meshes to the GPU as they are declared ([#4326](https://github.com/amritk/nish/pull/4326))
- checker: WP110 S3 — labels move behind the compat feature labels ([#4331](https://github.com/amritk/nish/pull/4331))
- checker: Bounded waits answer a WaitOutcome, and std reads it ([#4257](https://github.com/amritk/nish/pull/4257))
- runtime: An awaitAll of Results cancels its other calls on the first Err ([#4419](https://github.com/amritk/nish/pull/4419))
- interop: Examples-strict S9b — game-net-chat's server builds strict ([#4465](https://github.com/amritk/nish/pull/4465))

### Added

- interop: WP99 S18 — emit-hpp, a C++ header with RAII handles and std::expected results ([#4315](https://github.com/amritk/nish/pull/4315))
- interop: WP115 S6 — a starter that installs and plays offline ([#4353](https://github.com/amritk/nish/pull/4353))
- std: Nish/property, property tests that shrink and replay ([#4350](https://github.com/amritk/nish/pull/4350))
- checker: Array and string `includes` (WP105 S2) ([#4314](https://github.com/amritk/nish/pull/4314))
- std: WP69 S3 — external references and the nish/json-schema-file loader ([#4316](https://github.com/amritk/nish/pull/4316))
- runtime: Add nish/host/save, one save on a page and on the desktop ([#4352](https://github.com/amritk/nish/pull/4352))
- interop: A page that runs Jolt ([#4351](https://github.com/amritk/nish/pull/4351))
- ui: WP116 S2 — the text, its undo and its cursors ([#4359](https://github.com/amritk/nish/pull/4359))
- interop: WP116 S1 — a bare phone prototype the owner tries ([#4354](https://github.com/amritk/nish/pull/4354))
- runtime: WP115 S4 — the screen stays on, turns and clears the notch ([#4279](https://github.com/amritk/nish/pull/4279))
- interop: WP116 S8 — errors without pressing Run ([#4385](https://github.com/amritk/nish/pull/4385))
- runtime: Nish/page/gfx-help, the screen a browser without WebGPU shows ([#4392](https://github.com/amritk/nish/pull/4392))
- interop: Input routing, focus and the basic controls in nish/ui (WP92 S9) ([#4355](https://github.com/amritk/nish/pull/4355))
- checker: A bare number warns, and the compiler stops writing it ([#4380](https://github.com/amritk/nish/pull/4380))
- interop: A page passes a string to a wasm export ([#4388](https://github.com/amritk/nish/pull/4388))
- interop: A wasm export can answer `Result<string, E>` and `string | null` ([#4410](https://github.com/amritk/nish/pull/4410))
- ui: WP116 S3 — colours, brackets and names from the text ([#4394](https://github.com/amritk/nish/pull/4394))
- interop: WP99 S5 — structs passed and returned by value, classified per target C ABI, with a conformance harness ([#4404](https://github.com/amritk/nish/pull/4404))
- interop: Theme, DTCG design tokens and the token importer (WP92 S11) ([#4415](https://github.com/amritk/nish/pull/4415))
- checker: RaceAll, the first lane to end cancels the rest ([#4421](https://github.com/amritk/nish/pull/4421))
- interop: WP99 S16 — emit-rust bindings and a cargo build fragment, and Rust static libraries in a Nish program ([#4360](https://github.com/amritk/nish/pull/4360))
- interop: ListSignal, a list in nish/signals that knows which items changed (WP97 S11) ([#4466](https://github.com/amritk/nish/pull/4466))
- interop: WP115 S7 — a page that runs Box3D ([#4462](https://github.com/amritk/nish/pull/4462))
- interop: WP97 S9 — nish/vite builds an entry that imports other modules ([#4479](https://github.com/amritk/nish/pull/4479))
- runtime: WP112 S5 — guns, grenades and the bomb ([#4480](https://github.com/amritk/nish/pull/4480))
- std: WP69 S4 — the nish/json-schema-http loader and its security record ([#4467](https://github.com/amritk/nish/pull/4467))
- runtime: WP112 S8 — written music with layers ([#4478](https://github.com/amritk/nish/pull/4478))
- interop: WP112 S4 — rooms ([#4498](https://github.com/amritk/nish/pull/4498))
- interop: WP99 S6 — unions, bitfields, packed and aligned structs, anonymous nested members ([#4475](https://github.com/amritk/nish/pull/4475))
- runtime: WP119 S6 — noise a program and its shaders agree on ([#4535](https://github.com/amritk/nish/pull/4535))
- interop: Add scroll containers and virtualList (WP92 S12) ([#4494](https://github.com/amritk/nish/pull/4494))
- interop: WP97 S3 — byte arrays and strings through name-Async addon exports ([#4492](https://github.com/amritk/nish/pull/4492))
- interop: WP112 S10 — ears measured from a real head ([#4543](https://github.com/amritk/nish/pull/4543))
- runtime: WP112 S7 — ambience that never repeats ([#4488](https://github.com/amritk/nish/pull/4488))
- runtime: WP112 S9 — music that writes itself ([#4542](https://github.com/amritk/nish/pull/4542))
- codegen: Nish programs build for Android ([#4528](https://github.com/amritk/nish/pull/4528))
- checker: Unicode `toUpperCase` and `toLowerCase` on strings ([#4381](https://github.com/amritk/nish/pull/4381))

### Fixed

- runtime: A page's frame makes 64 bytes less garbage ([#4336](https://github.com/amritk/nish/pull/4336))
- checker: Keep an array grown through a helper's answer ([#4309](https://github.com/amritk/nish/pull/4309))
- interop: Link a wasm32 page that uses Map or Set, keyed from the host's random source ([#4413](https://github.com/amritk/nish/pull/4413))
- codegen: Link `indexOfAny` and `nish/regex` into freestanding wasm modules ([#4408](https://github.com/amritk/nish/pull/4408))
- interop: WP116 S1 — fixes after the owner's first phone test ([#4412](https://github.com/amritk/nish/pull/4412))
- checker: Name the export that lets a host reach a function reference ([#4414](https://github.com/amritk/nish/pull/4414))
- codegen: Export only the root package's functions from a wasm-host module ([#4409](https://github.com/amritk/nish/pull/4409))
- interop: Give the phone test page a font under an allowed licence ([#4487](https://github.com/amritk/nish/pull/4487))
- self: Refuse a host name whose last label is all digits in std/json-format ([#4485](https://github.com/amritk/nish/pull/4485))
- interop: The browser scrolls the phone test page's text ([#4500](https://github.com/amritk/nish/pull/4500))
- checker: Give a literal the type its place already has ([#4531](https://github.com/amritk/nish/pull/4531))
- runtime: Allow host-name labels with -- third and fourth in std/json-format, and hold nish/json-schema to ajv's answers (WP69 S5) ([#4534](https://github.com/amritk/nish/pull/4534))

### Performance

- runtime: PgBatcher per-key cost for colliding int keys stays flat ([#4473](https://github.com/amritk/nish/pull/4473))
- codegen: Poly1305 on 64-bit limbs where the wide multiply is native ([#4474](https://github.com/amritk/nish/pull/4474))
- interop: The HttpArena entry runs Nish 0.77.0 and writes small gzip bodies ([#4397](https://github.com/amritk/nish/pull/4397))

### Changed

- self: WP95 S4 — numeric enums for closed families of kind constants ([#4300](https://github.com/amritk/nish/pull/4300))

### Documentation

- plans: Add WP117, models and pictures made in code ([#4323](https://github.com/amritk/nish/pull/4323))
- plans: A stage's Owns names the files that pin what it changes ([#4347](https://github.com/amritk/nish/pull/4347))
- Check both number modes and the guide's limits before pushing ([#4348](https://github.com/amritk/nish/pull/4348))
- Add a State Machines guide page and an LLM template for nish/fsm ([#4356](https://github.com/amritk/nish/pull/4356))
- plans: Test only what a pull request changed ([#4375](https://github.com/amritk/nish/pull/4375))
- agents: Drop the limits on stages at once and on open pull requests ([#4382](https://github.com/amritk/nish/pull/4382))
- security: A security index without running totals ([#4399](https://github.com/amritk/nish/pull/4399))
- checker: Qualify the two label passages in LANGUAGE.md ([#4451](https://github.com/amritk/nish/pull/4451))
- plans: A host sees only the exports of named files ([#4460](https://github.com/amritk/nish/pull/4460))
- interop: Write down the JSON table format and check it against the field kinds ([#4459](https://github.com/amritk/nish/pull/4459))
- Describe the quick and moved CI jobs, sync-main and reserved codes in the guides ([#4424](https://github.com/amritk/nish/pull/4424))
- plans: Add WP120, phone apps, and WP119, frames the GPU drives ([#4443](https://github.com/amritk/nish/pull/4443))
- cli: VSPEC S9b — clear the SCRAM bare-integer warnings ([#4495](https://github.com/amritk/nish/pull/4495))
- Merge main first when the test sections' std lists changed ([#4550](https://github.com/amritk/nish/pull/4550))

### Tests

- Declare the differences main has from 0.77.0 ([#4379](https://github.com/amritk/nish/pull/4379))
- Build the SQLite test programs without optimisation ([#4401](https://github.com/amritk/nish/pull/4401))
- A shared program for many tests ([#4406](https://github.com/amritk/nish/pull/4406))
- Add a key for what a link program tests ([#4407](https://github.com/amritk/nish/pull/4407))
- Hold the suite to a time budget ([#4422](https://github.com/amritk/nish/pull/4422))
- self: Specify std/json-format's hostname, IP address and email checkers ([#4461](https://github.com/amritk/nish/pull/4461))
- self: Specify RFC 9557 zoned date-times in std/temporal ([#4476](https://github.com/amritk/nish/pull/4476))
- self: SHA test 3, one million a ([#4482](https://github.com/amritk/nish/pull/4482))
- self: Declare the seed's refusal of std_postgres_batch_sizing ([#4501](https://github.com/amritk/nish/pull/4501))
- self: VSPEC S6 — RFC 2104 and RFC 8018 in the HMAC and PBKDF2 specs, HmacKey, and the §11 labels ([#4496](https://github.com/amritk/nish/pull/4496))
- self: VSPEC S8a — RFC 9001 QUIC initial secrets ([#4525](https://github.com/amritk/nish/pull/4525))
- self: Check the JSON Schema guide's output and a deeply nested value ([#4530](https://github.com/amritk/nish/pull/4530))
- self: VSPEC S13 — RFC 8448 TLS 1.3 key schedule ([#4533](https://github.com/amritk/nish/pull/4533))
- spec: VSPEC S8 — the class exports the existing specs leave out ([#4502](https://github.com/amritk/nish/pull/4502))
- self: VSPEC S17 — RFC 7515 Appendix C base64url in std/crypto/base64url ([#4551](https://github.com/amritk/nish/pull/4551))

### Build

- Regenerate every generated file with one command ([#4402](https://github.com/amritk/nish/pull/4402))
- Plans reserve their diagnostic codes ([#4405](https://github.com/amritk/nish/pull/4405))

### CI

- Run the Metal job only on the Release PR, for up to 40 minutes ([#4378](https://github.com/amritk/nish/pull/4378))
- Report what CI costs over a period ([#4400](https://github.com/amritk/nish/pull/4400))
- A file no test reads runs no tests ([#4403](https://github.com/amritk/nish/pull/4403))
- Unpack the Windows programs with tar, not in the download action ([#4395](https://github.com/amritk/nish/pull/4395))
- Compare compilers with the pull request's starting point ([#4411](https://github.com/amritk/nish/pull/4411))
- Run the bookkeeping checks before the test shards ([#4416](https://github.com/amritk/nish/pull/4416))
- Run only the link programs that moved ([#4420](https://github.com/amritk/nish/pull/4420))
- Fail nish-cmp's second pass on a cut log, and keep one shard to a machine ([#4423](https://github.com/amritk/nish/pull/4423))
- Run every link program with no output key when src/, std/ or runtime/ changes ([#4483](https://github.com/amritk/nish/pull/4483))
- self: Settle the review notes of CI by output ([#4493](https://github.com/amritk/nish/pull/4493))
- Compare link programs on four machines and fail closed ([#4486](https://github.com/amritk/nish/pull/4486))
- Run five sections, not six shards, when only docs/AI.md changes ([#4499](https://github.com/amritk/nish/pull/4499))
- Hold the plan of a run that compares on a tree made for it ([#4520](https://github.com/amritk/nish/pull/4520))
- Run the full suite when a pull request is ready, not on every push ([#4521](https://github.com/amritk/nish/pull/4521))
- Deal test shards by what each section and program costs ([#4526](https://github.com/amritk/nish/pull/4526))
- Run quick's checks side by side, and no link programs for a README ([#4532](https://github.com/amritk/nish/pull/4532))
- Start a test section only for the std/ modules it reaches ([#4536](https://github.com/amritk/nish/pull/4536))
- Hold a section to its row of std/ reads only on Linux ([#4545](https://github.com/amritk/nish/pull/4545))
- Repair the three checks that stopped the 0.78.0 release ([#4559](https://github.com/amritk/nish/pull/4559))


## [0.77.0] - 2026-12-28

### Breaking changes

- runtime: BufferPool.give and giveSecret answer false for a misused give ([#3996](https://github.com/amritk/nish/pull/3996))
- checker: Refuse a handle that outlives the handle it was opened from ([#4182](https://github.com/amritk/nish/pull/4182))
- checker: A `switch` case that runs into the next one is an error (WP110 S1) ([#4249](https://github.com/amritk/nish/pull/4249))
- checker: WP110 S2 — an assignment is a statement, not a value ([#4313](https://github.com/amritk/nish/pull/4313))

### Added

- runtime: Warn of an OpenID Connect RSA key with the ROCA weakness ([#4199](https://github.com/amritk/nish/pull/4199))
- runtime: WP113 S4 — basic shapes ([#4187](https://github.com/amritk/nish/pull/4187))
- runtime: WP112 S3 — the 3D mixer ([#4178](https://github.com/amritk/nish/pull/4178))
- runtime: WP113 S2 — images that stay smooth at a distance ([#4203](https://github.com/amritk/nish/pull/4203))
- runtime: The TLS 1.2 PRF and AEAD record protection ([#4189](https://github.com/amritk/nish/pull/4189))
- checker: Nish/json-schema validates draft 2020-12 schemas at run time (WP69 S1) ([#4143](https://github.com/amritk/nish/pull/4143))
- runtime: WP76 S3 — concurrent async fetches share one pooled h2 connection ([#4188](https://github.com/amritk/nish/pull/4188))
- runtime: WP113 S6 — bloom in two calls ([#4241](https://github.com/amritk/nish/pull/4241))
- checker: Enum ordinals, an enum value's dense index and an enum's member count ([#4224](https://github.com/amritk/nish/pull/4224))
- runtime: C sources and wasm libraries in a page link ([#4248](https://github.com/amritk/nish/pull/4248))
- interop: Bind callback parameters and C array globals in c-import ([#4227](https://github.com/amritk/nish/pull/4227))
- runtime: WP115 S5 — nish/host/device, vibrate and share ([#4255](https://github.com/amritk/nish/pull/4255))
- runtime: WP115 S3 — when a touch really happened ([#4258](https://github.com/amritk/nish/pull/4258))
- runtime: Nish/fsm, a table-driven state machine over three enums ([#4260](https://github.com/amritk/nish/pull/4260))
- checker: WP110 S5 — importing a memory function from nish:unsafe warns ([#4259](https://github.com/amritk/nish/pull/4259))
- checker: Array `reduce` with a start value and `find` ([#4225](https://github.com/amritk/nish/pull/4225))
- runtime: Client certificates in the TLS 1.3 client and both fetch clients ([#4197](https://github.com/amritk/nish/pull/4197))
- interop: WP99 S15 — the C header writes enums, handle classes and declare class structs ([#4261](https://github.com/amritk/nish/pull/4261))
- runtime: FsmTrace and the Mermaid and DOT export in nish/fsm ([#4276](https://github.com/amritk/nish/pull/4276))
- runtime: WP69 S2 — draft-04, draft-06, draft-07 and 2019-09, and pattern translation ([#4278](https://github.com/amritk/nish/pull/4278))
- std: SQL functions written in Nish, for nish/sqlite ([#4268](https://github.com/amritk/nish/pull/4268))
- runtime: WP113 S7 — the courtyard demo ([#4250](https://github.com/amritk/nish/pull/4250))
- interop: WP115 S2 — call C from a page's module ([#4265](https://github.com/amritk/nish/pull/4265))
- runtime: Nish/png, a PNG decoder ([#4304](https://github.com/amritk/nish/pull/4304))
- interop: WP99 S19 — c-import reads a C++ header through a generated extern C shim ([#4269](https://github.com/amritk/nish/pull/4269))
- runtime: The macOS Keychain's trusted roots in pkiLoadSystemRoots ([#4201](https://github.com/amritk/nish/pull/4201))
- runtime: Load a picture file into an image layer with nish/gfx/picture ([#4324](https://github.com/amritk/nish/pull/4324))
- runtime: The opt-in TLS 1.2 client handshake and HttpOptions.minTlsVersion ([#4306](https://github.com/amritk/nish/pull/4306))

### Fixed

- runtime: Answer 500 when a response field is refused, not a panic ([#4207](https://github.com/amritk/nish/pull/4207))
- runtime: Refuse a percent-encoded octet in an IPvFuture address in isUri and isIri ([#4208](https://github.com/amritk/nish/pull/4208))
- checker: An element reference counts a second name for its array ([#4166](https://github.com/amritk/nish/pull/4166))
- runtime: Refuse a hostname label IDNA reserves and run every format test of the suite ([#4243](https://github.com/amritk/nish/pull/4243))
- runtime: Keep a gRPC server's memory flat over any number of calls ([#4246](https://github.com/amritk/nish/pull/4246))
- runtime: Give propertyNames a longest member name, documented and tested ([#4263](https://github.com/amritk/nish/pull/4263))
- runtime: Unsent response bytes wait in shared blocks ([#4264](https://github.com/amritk/nish/pull/4264))
- runtime: Finish a response without its trailers on HTTP/1.1 and HTTP/3, not a panic ([#4262](https://github.com/amritk/nish/pull/4262))
- codegen: Compile a `?.` chain that ends in an array callback method ([#4299](https://github.com/amritk/nish/pull/4299))
- runtime: Finish an empty HTTP/2 response without its trailers, not a panic ([#4283](https://github.com/amritk/nish/pull/4283))

### Performance

- codegen: Test a string argument for NUL once a loop, and fill a returned string in place ([#4242](https://github.com/amritk/nish/pull/4242))
- runtime: Spend less time per body in HTTP_ENCODER_SMALL ([#4267](https://github.com/amritk/nish/pull/4267))
- runtime: Carry 32 streams in a QUIC packet, and find a TLS record's padding eight bytes at a time ([#4266](https://github.com/amritk/nish/pull/4266))
- runtime: Keep one server turn to about 256 requests ([#4275](https://github.com/amritk/nish/pull/4275))
- runtime: Serve HTTP/3 with fewer walks over a connection's streams ([#4277](https://github.com/amritk/nish/pull/4277))

### Changed

- std: Share one hex decoder from std/atoms/hex.ts ([#3763](https://github.com/amritk/nish/pull/3763))

### Documentation

- Merge main into a pull request only when it shares goldens with it ([#4195](https://github.com/amritk/nish/pull/4195))
- runtime: WP103 S1 — the design note and the enum spike ([#4198](https://github.com/amritk/nish/pull/4198))
- runtime: Ring view floor — memcpy-Ir column, A-vs-A band and floor sweep ([#3527](https://github.com/amritk/nish/pull/3527))
- interop: Put C++ and Rust first in the WP99 plan ([#4226](https://github.com/amritk/nish/pull/4226))
- interop: Record the issue of WP99 S26 in the plan ([#4254](https://github.com/amritk/nish/pull/4254))
- plans: Add WP115, phone games and C libraries in web pages ([#4219](https://github.com/amritk/nish/pull/4219))
- plans: Add WP116, a Nish code editor for phones and computers ([#4298](https://github.com/amritk/nish/pull/4298))

### Tests

- spec: Hold the json-format time, URI, IRI, UUID and template checks to their RFCs (VSPEC S10a) ([#4163](https://github.com/amritk/nish/pull/4163))
- spec: Hold std/compress to RFC 1950, 1951 and 1952 (VSPEC S12) ([#4186](https://github.com/amritk/nish/pull/4186))
- self: Run a link program under its `ulimit` file in the Nish runner ([#4332](https://github.com/amritk/nish/pull/4332))
- codegen: Five Benchmarks Game programs against Blood ([#4333](https://github.com/amritk/nish/pull/4333))

### Build

- deps-dev: Bump knip from 6.56.0 to 6.57.0 in the npm group ([#4169](https://github.com/amritk/nish/pull/4169))

### CI

- Let Cloudflare build and deploy the playground from main ([#4209](https://github.com/amritk/nish/pull/4209))
- Bump the actions group with 3 updates ([#4168](https://github.com/amritk/nish/pull/4168))
- Remove the local CI run and its receipts ([#4251](https://github.com/amritk/nish/pull/4251))


## [0.76.0] - 2026-12-26

### Breaking changes

- runtime: WP111 S16 — udpSendBatch takes an ECN mark a message, and Http3Server batches its sends ([#3949](https://github.com/amritk/nish/pull/3949))
- cli: Two memories by default for the wasm-host profile ([#3544](https://github.com/amritk/nish/pull/3544))
- checker: Refuse a module constant that reads one declared below it ([#4103](https://github.com/amritk/nish/pull/4103))

### Added

- cli: WP78 S2 — the other macOS architecture on a macOS host ([#3961](https://github.com/amritk/nish/pull/3961))
- runtime: WP70 S2 — jsonc-parser's recovery, as @stoplight/json drives it ([#3953](https://github.com/amritk/nish/pull/3953))
- runtime: WP111 S5 — shadow maps and an antialiased pass straight into the window ([#3957](https://github.com/amritk/nish/pull/3957))
- interop: WP97 S6 — the Nish store, with React, Vue and Solid bindings ([#3960](https://github.com/amritk/nish/pull/3960))
- runtime: PQ signatures M1 — ML-DSA-65 verify in std/crypto/mldsa ([#3958](https://github.com/amritk/nish/pull/3958))
- cli: WP62 S5 — the schema corpus and the guide page ([#3891](https://github.com/amritk/nish/pull/3891))
- interop: Add nish/glob, fast-glob's and minimatch's dialects (WP70 S6) ([#3670](https://github.com/amritk/nish/pull/3670))
- checker: A class or interface may be renamed on import ([#3990](https://github.com/amritk/nish/pull/3990))
- interop: Load YAML non-finite numbers and resolved keys on request ([#3948](https://github.com/amritk/nish/pull/3948))
- runtime: Add std/ui/layout, flexbox layout for std/ui ([#3836](https://github.com/amritk/nish/pull/3836))
- cli: Add a release recipe for Linux and macOS on x86-64 and ARM64 ([#4014](https://github.com/amritk/nish/pull/4014))
- cli: Link a static or shared library for a C host with --lib ([#3682](https://github.com/amritk/nish/pull/3682))
- interop: Declare const and declare let bind a C global variable ([#3649](https://github.com/amritk/nish/pull/3649))
- interop: HttpHandler answers the newest request first and sheds under overload ([#4080](https://github.com/amritk/nish/pull/4080))
- runtime: Add the nish/ui display list and CPU reference painter ([#4087](https://github.com/amritk/nish/pull/4087))
- interop: I8 and i16, and c-import maps signed char, short, _Bool and plain char ([#3822](https://github.com/amritk/nish/pull/3822))
- interop: C-import writes handle classes for owned results, and C wrappers for macros and static inline functions ([#3838](https://github.com/amritk/nish/pull/3838))
- runtime: PQ signatures M3 — verify ML-DSA-65 JWTs ([#4081](https://github.com/amritk/nish/pull/4081))
- runtime: WP112 S2 — a live stereo stream, on the desktop and in the browser ([#4141](https://github.com/amritk/nish/pull/4141))
- cli: Carve the wall in the opening of nish break ([#3984](https://github.com/amritk/nish/pull/3984))
- runtime: WP112 S1 — the parts every sound is made of ([#4142](https://github.com/amritk/nish/pull/4142))
- cli: A package links archives, objects, frameworks and what pkg-config answers ([#4156](https://github.com/amritk/nish/pull/4156))
- runtime: WP76 S2 — h2 negotiated by ALPN under fetchSync, FetchSyncClient and fetch, on by default ([#4076](https://github.com/amritk/nish/pull/4076))
- cli: Nish schema --emit-schema writes the schema of a generated module ([#4101](https://github.com/amritk/nish/pull/4101))
- runtime: WP113 S5 — shader functions to call from your own shader ([#4159](https://github.com/amritk/nish/pull/4159))
- codegen: WP60 S2 — Dyn of an interface in locals, parameters, returns and calls ([#3924](https://github.com/amritk/nish/pull/3924))
- runtime: PQ signatures M2 — ML-DSA-65 certificate chains in x509 and pki ([#4085](https://github.com/amritk/nish/pull/4085))
- runtime: WP113 S3 — turns, cameras, culling and rays ([#4164](https://github.com/amritk/nish/pull/4164))
- runtime: The Linux Secret Service backend through secret-tool, and the auto backend ([#4084](https://github.com/amritk/nish/pull/4084))
- runtime: Add TrueType fonts, the glyph atlas and text layout ([#4120](https://github.com/amritk/nish/pull/4120))
- runtime: WP113 S1 — images a 3D shape can sample ([#4165](https://github.com/amritk/nish/pull/4165))
- runtime: WP112 S6 — footsteps, impacts and effects ([#4179](https://github.com/amritk/nish/pull/4179))
- runtime: Nish/compress/inflate-reader, and the HTTP clients on it ([#4180](https://github.com/amritk/nish/pull/4180))

### Fixed

- runtime: Number the differing line in std/testing's eqLines as an f64 ([#3951](https://github.com/amritk/nish/pull/3951))
- runtime: The sandbox keeps to its documented rules for file metadata ([#3985](https://github.com/amritk/nish/pull/3985))
- hooks: Correct the instruction files and the attribution hook ([#3770](https://github.com/amritk/nish/pull/3770))
- runtime: TLS, certificate, JWT and Postgres checks follow their documented rules ([#3963](https://github.com/amritk/nish/pull/3963))
- cli: Grants follow the package directory ([#3900](https://github.com/amritk/nish/pull/3900))
- checker: Keep a returned sort or wrap result for its caller ([#3876](https://github.com/amritk/nish/pull/3876))
- checker: Name only a fix that compiles for a function parameter in a region arrow ([#4033](https://github.com/amritk/nish/pull/4033))
- codegen: --emit-ts keeps the grouping of a compound assignment's right side ([#4061](https://github.com/amritk/nish/pull/4061))
- runtime: Nish/net/oidc no longer verifies with a JWK whose key_ops leaves out verify ([#4025](https://github.com/amritk/nish/pull/4025))
- interop: --emit-ts keeps a rewritten statement apart from the line above ([#4083](https://github.com/amritk/nish/pull/4083))
- checker: WP32 S8 — the refusals of a Map's entries read as rules ([#4078](https://github.com/amritk/nish/pull/4078))
- runtime: A PgAsyncPool reconnect gives back what it allocates ([#4082](https://github.com/amritk/nish/pull/4082))

### Performance

- runtime: WP111 S6 — what a frame and a start cost in the page runtime ([#3991](https://github.com/amritk/nish/pull/3991))
- json: WP109 S7 — a faster JSON writer ([#3989](https://github.com/amritk/nish/pull/3989))
- net: WP109 S11 — the gaps nobody has explained, and the ties: an HTTP server makes slots and requests when first used ([#3997](https://github.com/amritk/nish/pull/3997))
- runtime: WP49 S6 — serve reads each clock once a turn, towards the async entries within the explicit ones' noise band on plaintext, json and db ([#3857](https://github.com/amritk/nish/pull/3857))
- runtime: X25519 on five 51-bit limbs where the wide multiply is native ([#4032](https://github.com/amritk/nish/pull/4032))

### Documentation

- interop: Name the store in its guide page's title ([#4007](https://github.com/amritk/nish/pull/4007))
- cli: Measure the C runtime as native objects in a speed link ([#3994](https://github.com/amritk/nish/pull/3994))
- interop: Add the callback and array-global stage to the WP99 plan ([#4013](https://github.com/amritk/nish/pull/4013))
- cli: Publish nishlang.com on every merge to main ([#4015](https://github.com/amritk/nish/pull/4015))
- plan: WP108 — measure a language server in Nish and plan its gaps ([#3706](https://github.com/amritk/nish/pull/3706))
- interop: Say which classes keep their name in the C header ([#4009](https://github.com/amritk/nish/pull/4009))
- runtime: WP111 S7 — record why the nish/gfx worker layout did not ship ([#4005](https://github.com/amritk/nish/pull/4005))
- Split Semantics decisions into pages that start simple ([#3758](https://github.com/amritk/nish/pull/3758))
- Tell agents to run ci:local before they push ([#4059](https://github.com/amritk/nish/pull/4059))
- plan: Plan one signals store for nish/ui and web pages (WP97 S9 to S14) ([#4056](https://github.com/amritk/nish/pull/4056))
- runtime: PostgreSQL bench figures give queries per second with IQR and band ([#4071](https://github.com/amritk/nish/pull/4071))
- guide: WP61 S3 — the Typed JSON guide page, error-code table and benchmarks ([#4079](https://github.com/amritk/nish/pull/4079))
- sqlite: Record that a slot-free readRow is no faster ([#4086](https://github.com/amritk/nish/pull/4086))
- net: WP109 S12 — measure everything again ([#4099](https://github.com/amritk/nish/pull/4099))
- interop: Measure newest first and shedding past saturation, and decline them as defaults ([#4100](https://github.com/amritk/nish/pull/4100))
- plan: Plan WP113, a small 3D toolkit for nish/gfx ([#4132](https://github.com/amritk/nish/pull/4132))
- runtime: WP59 S4 — the security record, WH-10's "what stays" closed ([#4155](https://github.com/amritk/nish/pull/4155))
- plan: Plan WP114, big 3D scenes and moving characters for nish/gfx ([#4153](https://github.com/amritk/nish/pull/4153))
- Fail CI on a paragraph or list item over 120 words, with today's breaches listed ([#4077](https://github.com/amritk/nish/pull/4077))

### Tests

- self: Declare every program main moves past 0.75.0 in nish-cmp ([#4008](https://github.com/amritk/nish/pull/4008))
- Prepare the suite to be split ([#3987](https://github.com/amritk/nish/pull/3987))
- interop: A client-level case for each HTTP/2 frame error it refuses ([#4006](https://github.com/amritk/nish/pull/4006))
- runtime: Cover the content decoder's untested paths ([#3945](https://github.com/amritk/nish/pull/3945))
- runtime: Compare the lowest of a few runs in the peak-memory checks ([#4029](https://github.com/amritk/nish/pull/4029))
- self: Declare each change's nish-cmp differences in a file of its own ([`7eb1643`](https://github.com/amritk/nish/commit/7eb1643))
- Split tests/run.js by area ([#4016](https://github.com/amritk/nish/pull/4016))
- runtime: Run four more Wycheproof files against std/crypto ([#4022](https://github.com/amritk/nish/pull/4022))
- Record what each section reads ([#4093](https://github.com/amritk/nish/pull/4093))
- self: Compile wasm32 goldens for one memory in the Nish runner ([#4133](https://github.com/amritk/nish/pull/4133))
- spec: Hold JSON Pointer syntax and escaping to RFC 6901 (VSPEC S4) ([#4134](https://github.com/amritk/nish/pull/4134))
- spec: Hold QUIC varints and packet numbers to RFC 9000 (VSPEC S3) ([#4135](https://github.com/amritk/nish/pull/4135))
- spec: Hold HTTP-date and field validity to RFC 9110 (VSPEC S14) ([#4145](https://github.com/amritk/nish/pull/4145))
- spec: Hold websocketIsUtf8 to RFC 3629 (VSPEC S15) ([#4154](https://github.com/amritk/nish/pull/4154))
- runtime: Check that a panicking fuzz target is reported as a crash ([#4069](https://github.com/amritk/nish/pull/4069))

### CI

- Compare main with each new release right after it is published ([#4023](https://github.com/amritk/nish/pull/4023))
- Raise the test job's time limit from 25 to 40 minutes ([#4049](https://github.com/amritk/nish/pull/4049))
- Do not repeat checks the session ran ([#4028](https://github.com/amritk/nish/pull/4028))
- Run only the related checks ([#4109](https://github.com/amritk/nish/pull/4109))
- Stop merges to main from conflicting with the release pull request ([#4171](https://github.com/amritk/nish/pull/4171))
- Run what a pull request changed, and take a cloud session's local run as proof ([#4175](https://github.com/amritk/nish/pull/4175))
- Run the golden runner job under the ci:full label ([#4181](https://github.com/amritk/nish/pull/4181))


## [0.75.0] - 2026-12-24

### Breaking changes

- json: Restore byte-identical IR for a class with neither constraints nor coerce ([#3608](https://github.com/amritk/nish/pull/3608))
- checker: Accept bitwise operators in an element index ([#3837](https://github.com/amritk/nish/pull/3837))
- runtime: WP111 S15 — page files loaded only when a program uses them ([#3832](https://github.com/amritk/nish/pull/3832))

### Added

- checker: Interface method signatures and T extends I ([#3597](https://github.com/amritk/nish/pull/3597))
- std: Byte search on u8[]: equalBytes and compareBytes ([#3609](https://github.com/amritk/nish/pull/3609))
- interop: WP70 S4 — zero-based lines and UTF-16 columns in YamlLineIndex ([#3630](https://github.com/amritk/nish/pull/3630))
- std: Write multipart/form-data bodies in nish/net/multipart ([#3638](https://github.com/amritk/nish/pull/3638))
- std: Encode URL components, query pairs and form bodies in nish/net/url ([#3643](https://github.com/amritk/nish/pull/3643))
- std: Decode gzip and deflate response bodies in the fetch clients ([#3659](https://github.com/amritk/nish/pull/3659))
- cli: Write JSON Schema validation keywords into nish schema classes ([#3642](https://github.com/amritk/nish/pull/3642))
- std: Read server-sent events with nish/net/sse ([#3641](https://github.com/amritk/nish/pull/3641))
- interop: WP70 S5 — std/collate.ts, Unicode collation ([#3652](https://github.com/amritk/nish/pull/3652))
- std: WP77 S1 — nish/credential's API and its file backend, with its security record ([#3632](https://github.com/amritk/nish/pull/3632))
- interop: Add readCBytes and writeCBytes to nish:unsafe ([#3646](https://github.com/amritk/nish/pull/3646))
- runtime: Add std/signals, the reactive runtime ([#3671](https://github.com/amritk/nish/pull/3671))
- interop: C-import takes -I, -D, --std, --include and --max-ast-bytes ([#3648](https://github.com/amritk/nish/pull/3648))
- playground: WP98 S4 — playground.nishlang.com on Cloudflare Pages, deployed from each release ([#3774](https://github.com/amritk/nish/pull/3774))
- runtime: Add std/ui/node and std/ui/dirty, headless UI bindings ([#3775](https://github.com/amritk/nish/pull/3775))
- checker: Field initializers that are not literals (WP65 S3) ([#3626](https://github.com/amritk/nish/pull/3626))
- runtime: WP111 S2 — the bar, the harness and the design note ([#3823](https://github.com/amritk/nish/pull/3823))
- net: WP109 S2 — spread connections over every worker ([#3769](https://github.com/amritk/nish/pull/3769))
- codegen: WP56 S2 — builder() from nish:string ([#3707](https://github.com/amritk/nish/pull/3707))
- runtime: Add std/ui/app, std/ui on the std/gfx idle loop ([#3830](https://github.com/amritk/nish/pull/3830))
- runtime: Enable Arm DIT around std/crypto on aarch64 ([#3663](https://github.com/amritk/nish/pull/3663))
- runtime: WP109 S8 — smaller gzip bodies for small responses ([#3844](https://github.com/amritk/nish/pull/3844))
- cli: WP62 S4b — nish schema reads x-nish and writes coerce classes with --coerce ([#3847](https://github.com/amritk/nish/pull/3847))
- runtime: WP111 S14 — a datagram server rig, and its process layout and build ([#3869](https://github.com/amritk/nish/pull/3869))
- runtime: WP111 S10 — rate, low-pass and a soft limit in nish/gfx/audio ([#3887](https://github.com/amritk/nish/pull/3887))
- checker: WP61 — bound the work a body chooses per constrained value (pattern and multipleOf) ([#3877](https://github.com/amritk/nish/pull/3877))
- runtime: WP111 S3 — nish/gfx/mesh, indexed instanced meshes and culling ([#3884](https://github.com/amritk/nish/pull/3884))
- runtime: WP111 S11 — nish/host/datagram, WebTransport datagrams for a page ([#3868](https://github.com/amritk/nish/pull/3868))
- runtime: WP111 S4 — reversed depth, depth-only passes and bias ([#3903](https://github.com/amritk/nish/pull/3903))
- runtime: WP111 S12 — nish/host/fetch, a bounded request from a page's module ([#3919](https://github.com/amritk/nish/pull/3919))
- runtime: WP76 S1 — nish/net/http2-client, a sans-IO HTTP/2 client connection, with its security record ([#3947](https://github.com/amritk/nish/pull/3947))
- runtime: WP77 S2 — the macOS Keychain backend through /usr/bin/security -i ([#3955](https://github.com/amritk/nish/pull/3955))
- runtime: WP111 S9 — pointer lock, late mouse look, physical keys and gyro ([#3925](https://github.com/amritk/nish/pull/3925))
- checker: Two modules may each keep a private class or interface of one name ([#3974](https://github.com/amritk/nish/pull/3974))

### Fixed

- runtime: Write each console.log line in one call ([#3689](https://github.com/amritk/nish/pull/3689))
- checker: Out-of-range numbers take their default under coerce, and booleans read only true, false, 1 and 0 ([#3667](https://github.com/amritk/nish/pull/3667))
- self: Close three gaps in the attribution hook ([#3715](https://github.com/amritk/nish/pull/3715))
- runtime: Refuse a non-critical nameConstraints and a wildcard over a public suffix ([#3714](https://github.com/amritk/nish/pull/3714))
- self: Report bare repository links to missing files ([#3814](https://github.com/amritk/nish/pull/3814))
- runtime: Keep the playground tab alive when a program prints in an endless loop ([#3816](https://github.com/amritk/nish/pull/3816))
- checker: Correct what NL2335, NL2394, NL2458 and NL2469 say ([#3864](https://github.com/amritk/nish/pull/3864))
- runtime: Keep YAML parsing linear in the length of the text ([#3889](https://github.com/amritk/nish/pull/3889))
- runtime: A gRPC call slot reuses its message buffer ([#3878](https://github.com/amritk/nish/pull/3878))
- runtime: Bound the static file bytes waiting to be sent, and time out HTTP/2 writes ([#3888](https://github.com/amritk/nish/pull/3888))
- runtime: Keep gzip header and text replacement cost linear in the input ([#3944](https://github.com/amritk/nish/pull/3944))
- runtime: Limit a written SQLite expression to 100 levels ([#3928](https://github.com/amritk/nish/pull/3928))
- runtime: End a regex search's group pass where the match ends ([#3950](https://github.com/amritk/nish/pull/3950))
- cli: Nish schema writes plain text into the source it generates ([#3979](https://github.com/amritk/nish/pull/3979))

### Performance

- runtime: Close or explain the bcrypt single-path gap to gcc ([#3657](https://github.com/amritk/nish/pull/3657))
- runtime: Write lengths and Postgres integers two digits a step ([#3704](https://github.com/amritk/nish/pull/3704))
- runtime: Narrow the SHA-256 scalar gap to OpenSSL ([#3645](https://github.com/amritk/nish/pull/3645))
- codegen: WithCapacity and grow on arrays, and drop the zero fill a counted loop overwrites ([#3640](https://github.com/amritk/nish/pull/3640))
- net: Ask a static file its time only when it is the file sent ([#3777](https://github.com/amritk/nish/pull/3777))
- runtime: WP109 S3 — send once per turn, not once per response ([#3813](https://github.com/amritk/nish/pull/3813))
- net: WP109 S6 — HTTP/3 send path ([#3859](https://github.com/amritk/nish/pull/3859))
- runtime: WP109 S9 — faster RSA signing ([#3866](https://github.com/amritk/nish/pull/3866))
- self: The test runner verifies each distinct module once ([#3946](https://github.com/amritk/nish/pull/3946))
- codegen: WP41 S4 — a cheaper wasm32 lowering for mulHigh, with one middle-column product left unmasked ([#3981](https://github.com/amritk/nish/pull/3981))
- net: WP109 S4 — cheaper HTTP/2, gRPC and WebSocket messages ([#3890](https://github.com/amritk/nish/pull/3890))

### Changed

- self: WP95 S2 — ?? and ?. in place of null-test ternaries ([#3601](https://github.com/amritk/nish/pull/3601))
- self: WP95 S3 — for-of in place of index loops that only read the element ([#3647](https://github.com/amritk/nish/pull/3647))
- interop: WP68 S4 — read a big-endian u32 with shifts in nish/bytes ([#3762](https://github.com/amritk/nish/pull/3762))
- codegen: Spell a member's symbol from its owner's symbol ([#3952](https://github.com/amritk/nish/pull/3952))

### Documentation

- Regate WP49 stage 6 with the unchanged run.sh on main, db cells included ([#3579](https://github.com/amritk/nish/pull/3579))
- Bring wp28 §7.4, wp22 §3 and the networking guide in line with stored closures ([#3587](https://github.com/amritk/nish/pull/3587))
- bench: Record the result row's remaining gap against Rust native ([#3600](https://github.com/amritk/nish/pull/3600))
- WP71 S4 — measure where nish lands on HttpArena before entering ([#3606](https://github.com/amritk/nish/pull/3606))
- WP38 S14 — re-measure x86-64-v4 with 256-bit vectors and no gathers ([#3629](https://github.com/amritk/nish/pull/3629))
- WP56 S0 — the baseline, a 25 MB spec, a generator written two ways, peak memory at 1,000 to 8,000 files ([#3627](https://github.com/amritk/nish/pull/3627))
- WP92 S1 — the signals design note ([#3637](https://github.com/amritk/nish/pull/3637))
- WP38 S15 — the simd128 level for the wasm and wasi profiles, measured, not built ([#3644](https://github.com/amritk/nish/pull/3644))
- guide: WP56 S1 — the patterns with today's tools, a guide page and file I/O inside a region ([#3636](https://github.com/amritk/nish/pull/3636))
- Say what a spawnPipedWithin deadline leaves running ([#3658](https://github.com/amritk/nish/pull/3658))
- self: Check WP68 S1 against main and record the owner's decisions ([#3669](https://github.com/amritk/nish/pull/3669))
- net: Record why PgBatcher merges reads only ([#3628](https://github.com/amritk/nish/pull/3628))
- Fix the stale lines the issue sweep missed ([#3668](https://github.com/amritk/nish/pull/3668))
- plan: Add vector spec stages S13-S17 and file the S7 gaps ([#3678](https://github.com/amritk/nish/pull/3678))
- WP38 S11 — decide whether checksum.ll may move for every nish/compress importer ([#3625](https://github.com/amritk/nish/pull/3625))
- self: Correct the testing and style guides and give the moved rules a home ([#3700](https://github.com/amritk/nish/pull/3700))
- Say that a killed program's own children can keep running ([#3703](https://github.com/amritk/nish/pull/3703))
- Trim LANGUAGE.md Builtins to its rules and settle the spec inconsistencies ([#3672](https://github.com/amritk/nish/pull/3672))
- self: Correct the compiler guides and give the moved rules a home ([#3701](https://github.com/amritk/nish/pull/3701))
- self: Correct the rules card, llms.txt and the writing-nish skill ([#3702](https://github.com/amritk/nish/pull/3702))
- self: Repair citations of the instruction files and check their links in CI ([#3691](https://github.com/amritk/nish/pull/3691))
- self: Cut CLAUDE.md to what every session needs and correct AGENTS.md ([#3720](https://github.com/amritk/nish/pull/3720))
- self: Make the rules card fit in fewer reads ([#3726](https://github.com/amritk/nish/pull/3726))
- interop: Plan updatable table views for typed JSON on the web ([#3699](https://github.com/amritk/nish/pull/3699))
- self: Measure a change against its own merge-base ([#3744](https://github.com/amritk/nish/pull/3744))
- interop: WP71 S4d — the placement table, and what it says about entering ([#3749](https://github.com/amritk/nish/pull/3749))
- checker: Say that an arrow given to a method can capture ([#3759](https://github.com/amritk/nish/pull/3759))
- cli: Document the playground in the header, the guide and the notices ([#3771](https://github.com/amritk/nish/pull/3771))
- self: Correct seven rules on the rules card ([#3772](https://github.com/amritk/nish/pull/3772))
- self: Correct stale docs and comments outside the reference ([#3773](https://github.com/amritk/nish/pull/3773))
- plan: WP111 — fast 3D pages and real-time servers ([#3806](https://github.com/amritk/nish/pull/3806))
- plan: Plan the tighter surface (WP110) and narrow WP28, WP99, WP104, WP105 and WP107 ([#3786](https://github.com/amritk/nish/pull/3786))
- self: Correct the reference and guide passages ([#3809](https://github.com/amritk/nish/pull/3809))
- interop: Plan reviewed annotations for libc, zlib, sqlite and OpenSSL ([#3835](https://github.com/amritk/nish/pull/3835))
- runtime: Keep the JSON repair log always on, by a measured cause ([#3845](https://github.com/amritk/nish/pull/3845))
- self: Require an old-against-new run for regex checks ([#3833](https://github.com/amritk/nish/pull/3833))
- interop: Plan handle classes for C functions that return a handle through a pointer ([#3861](https://github.com/amritk/nish/pull/3861))
- plan: Bring the WP56 plan up to date for its second run ([#3751](https://github.com/amritk/nish/pull/3751))
- runtime: WP109 S10 — keep the AES-GCM kernels as they are, by a measured share ([#3867](https://github.com/amritk/nish/pull/3867))
- Try a guide's conditions before writing them ([#3892](https://github.com/amritk/nish/pull/3892))
- checker: Correct the contract entry and the NL2458 example ([#3895](https://github.com/amritk/nish/pull/3895))
- plan: Plan ML-DSA-65 signature verification in three stages ([#3904](https://github.com/amritk/nish/pull/3904))
- interop: Refresh the web-frameworks entry for Nish 0.74.0 and its upstream commit ([#3923](https://github.com/amritk/nish/pull/3923))
- runtime: CI S8 — re-measure the nish/sqlite link cost after the adapter change ([#3921](https://github.com/amritk/nish/pull/3921))
- plan: Plan nish/sound, realistic positional game sound and music (WP112) ([#3942](https://github.com/amritk/nish/pull/3942))
- interop: WP97 S1 — the design note, the Vite seams and a measured spike ([#3922](https://github.com/amritk/nish/pull/3922))
- plan: Plan pull requests that run only related checks ([#3971](https://github.com/amritk/nish/pull/3971))

### Tests

- codegen: WP95 S1 — the zero-cost audit — which new spellings compile to the same or better code ([#3594](https://github.com/amritk/nish/pull/3594))
- interop: Name the cause of the async entry's non-2xx answers ([#3635](https://github.com/amritk/nish/pull/3635))
- interop: Show the TechEmpower updates lock their rows in one order ([#3654](https://github.com/amritk/nish/pull/3654))
- interop: Bring the HttpArena entry to its current board and add the placement harness ([#3639](https://github.com/amritk/nish/pull/3639))
- codegen: Extend the disassembly check to the crypto loops held by discipline ([#3650](https://github.com/amritk/nish/pull/3650))
- Make net_prefork's reaped check able to fail ([#3661](https://github.com/amritk/nish/pull/3661))
- Make a failing net_relay identity check explain itself ([#3664](https://github.com/amritk/nish/pull/3664))
- codegen: WP38 S12 — cover Math.sign on infinities and subnormals ([#3633](https://github.com/amritk/nish/pull/3633))
- interop: WP70 S1 — JSON ranges checked against jsonc-parser ([#3631](https://github.com/amritk/nish/pull/3631))
- interop: WP71 S4c — measure the HTTP/2, HTTP/3, TLS and gRPC profiles against the board ([#3688](https://github.com/amritk/nish/pull/3688))
- codegen: Name which SSE4.1 rounding path ran, and record what it measures ([#3679](https://github.com/amritk/nish/pull/3679))
- interop: WP71 S4b — measure the HTTP/1.1, database and WebSocket profiles against the board ([#3713](https://github.com/amritk/nish/pull/3713))
- codegen: Measure the P-256 timing readings on Intel Ice Lake with a nonzero fixed class ([#3634](https://github.com/amritk/nish/pull/3634))
- codegen: Check std/crypto for secret-dependent branches and addresses under Valgrind ([#3651](https://github.com/amritk/nish/pull/3651))
- cli: Cover specs/ in the licence check and close the vector RFC follow-ups ([#3656](https://github.com/amritk/nish/pull/3656))
- interop: Declare the textUnitsAreBytes export behind zero-based lines and UTF-16 columns ([#3765](https://github.com/amritk/nish/pull/3765))
- interop: WP109 S1 — measure a local build on the placement harness ([#3766](https://github.com/amritk/nish/pull/3766))
- runtime: Wait for the playground's drawn exit line before reading its terminal ([#3815](https://github.com/amritk/nish/pull/3815))
- runtime: Count a page's servers after Node has closed them ([#3840](https://github.com/amritk/nish/pull/3840))
- self: WP41 S5 — the P-256 constant-time fixture on mulHigh instead of its own four-product helper ([#3927](https://github.com/amritk/nish/pull/3927))
- runtime: Write region_file_io's files where both runners have a directory ([#3943](https://github.com/amritk/nish/pull/3943))
- runtime: Count sha256-block instructions and rank the next SHA-256 and JWT cuts ([#3959](https://github.com/amritk/nish/pull/3959))

### CI

- self: WP95 S0 — the gates — idiom counter, same-IR report, compiler-speed row, Nish-0 widened ([#3578](https://github.com/amritk/nish/pull/3578))
- Refit the shard costs and run nish-cmp four programs at a time ([#3662](https://github.com/amritk/nish/pull/3662))
- Split the fixed work that holds two test shards up ([#3719](https://github.com/amritk/nish/pull/3719))
- Lock the Release PR once its run is approved, and tag the commit it tested ([#3787](https://github.com/amritk/nish/pull/3787))
- Rebalance the test shards from recent green runs ([#3862](https://github.com/amritk/nish/pull/3862))
- Run on a pull request only what it can break, and nothing on main ([#3962](https://github.com/amritk/nish/pull/3962))
- A skipped job takes no machine ([#3980](https://github.com/amritk/nish/pull/3980))


## [0.74.0] - 2026-12-21

### Added

- checker: WP61 S1 — constraints in decode ([#3474](https://github.com/amritk/nish/pull/3474))
- checker: WP61 S2 — coercion ([#3510](https://github.com/amritk/nish/pull/3510))
- runtime: WP59 S1 — a second memory added after wasm-ld and exported as memory, behind a build flag ([#3526](https://github.com/amritk/nish/pull/3526))
- runtime: WP59 S2 — every crossing goes through the exchange area under two memories ([#3542](https://github.com/amritk/nish/pull/3542))

### Performance

- codegen: Early index guards for counted loops, boolean[] elements as i8 slots ([#3457](https://github.com/amritk/nish/pull/3457))
- runtime: WP49 S7 — awaitAll lanes, a lazy region for members that never wait ([#3509](https://github.com/amritk/nish/pull/3509))
- runtime: Serve pipelined bursts depth-first to bring the async entries within the explicit ones' noise band on plaintext ([#3518](https://github.com/amritk/nish/pull/3518))
- json: Wider plain-string skip in the tokenizer ([#3463](https://github.com/amritk/nish/pull/3463))
- runtime: Keep each ring connection in its slot's 128-byte record ([#3550](https://github.com/amritk/nish/pull/3550))
- codegen: Turn off SLP's horizontal-reduction seed for vec3, pin boolean[] elements as i8 slots ([#3566](https://github.com/amritk/nish/pull/3566))

### Changed

- self: Group src/ into domain folders ([#3529](https://github.com/amritk/nish/pull/3529))
- codegen: Spell a struct's IR type from its symbol ([#3543](https://github.com/amritk/nish/pull/3543))

### Documentation

- Plan WP107, the TypeScript a ported program still trips on ([#3541](https://github.com/amritk/nish/pull/3541))
- plan: Tighten WP107 after an adversarial review ([#3551](https://github.com/amritk/nish/pull/3551))
- plan: Review the playground, interop and unfiled plans ([#3553](https://github.com/amritk/nish/pull/3553))
- plan: Review the UI and error-cause plans ([#3554](https://github.com/amritk/nish/pull/3554))
- plan: Review the network and HTTP plans ([#3555](https://github.com/amritk/nish/pull/3555))
- plan: Review the language-surface plans ([#3556](https://github.com/amritk/nish/pull/3556))
- plan: Review the frameworks, databases and compression plans ([`d86a0a5`](https://github.com/amritk/nish/commit/d86a0a5))
- plan: Record WP107's decisions and require a plan review before a plan merges ([#3552](https://github.com/amritk/nish/pull/3552))
- plan: Review the memory, async and linking plans ([#3557](https://github.com/amritk/nish/pull/3557))
- plan: Review the security, crypto and JSON plans ([#3560](https://github.com/amritk/nish/pull/3560))
- plan: Review the language-core plans ([#3561](https://github.com/amritk/nish/pull/3561))
- plan: Review the tooling, CI and docs plans ([#3562](https://github.com/amritk/nish/pull/3562))
- Record the /plaintext 1,024 profile and why no cut closes the async gap ([#3565](https://github.com/amritk/nish/pull/3565))
- State the narrowed NL2733 rule in docs/AI.md ([#3569](https://github.com/amritk/nish/pull/3569))
- Name the closure-signals bench commit main reaches ([#3570](https://github.com/amritk/nish/pull/3570))
- Judge a gate by the command it names ([#3564](https://github.com/amritk/nish/pull/3564))
- Require removing a reached bench/instructions-exempt.txt line in the same PR ([#3494](https://github.com/amritk/nish/pull/3494))
- Re-take the stage 6 gap profile on main, with the 1,024 split ([#3574](https://github.com/amritk/nish/pull/3574))

### Tests

- codegen: Run a closure stored as a Map value on wasm32 ([#3571](https://github.com/amritk/nish/pull/3571))
- checker: Provoke NL2610 through a closure and pin the promotion of its captures ([#3573](https://github.com/amritk/nish/pull/3573))


## [0.73.0] - 2026-12-19

### Breaking changes

- checker: Remove the twelve file builtin Result bridges ([#3460](https://github.com/amritk/nish/pull/3460))

### Added

- checker: Typed JSON optional fields take constructor defaults ([#3441](https://github.com/amritk/nish/pull/3441))
- checker: Allow function-typed class fields in sidecar builds ([#3451](https://github.com/amritk/nish/pull/3451))
- checker: Pass a field or element reference argument, read once at the call ([#3448](https://github.com/amritk/nish/pull/3448))
- cli: WP62 S2 — nish schema for plain objects, tagged-union state ([#3454](https://github.com/amritk/nish/pull/3454))
- cli: Reuse cached module objects in debug --link builds (WP21 S4) ([#3466](https://github.com/amritk/nish/pull/3466))
- checker: A UTC Date object under the compatibility dialect's date feature ([#3452](https://github.com/amritk/nish/pull/3452))
- checker: Store capturing arrows as inline-environment closures ([#3459](https://github.com/amritk/nish/pull/3459))
- cli: WP62 S3 — nish schema follows $ref, $defs, maps, nullables, tagged unions and the allOf merge ([#3489](https://github.com/amritk/nish/pull/3489))
- Add the playground page with editor, terminal, Run and Stop, diagnostics, examples and share links (WP98 S3) ([#3467](https://github.com/amritk/nish/pull/3467))

### Fixed

- runtime: ReopenCursorCode reopens a cursor without allocating ([#3461](https://github.com/amritk/nish/pull/3461))

### Performance

- codegen: Hold tagged-union state only in the union decoder ([#3440](https://github.com/amritk/nish/pull/3440))
- runtime: Prefetch each completion's connection state on ring listeners ([#3455](https://github.com/amritk/nish/pull/3455))
- bench: Interleaved headline harness, fresh JSON baseline and gap attribution ([#3453](https://github.com/amritk/nish/pull/3453))
- runtime: Cheaper par partitioner for par-nbody ([#3462](https://github.com/amritk/nish/pull/3462))
- codegen: Fib 5% faster than C and Rust native, overflow check kept ([#3458](https://github.com/amritk/nish/pull/3458))
- interop: Call a C handle without an arena scope, and survey what c-import binds ([#3450](https://github.com/amritk/nish/pull/3450))
- codegen: Hint Ok as the likely Result outcome, result 2.3x faster ([#3464](https://github.com/amritk/nish/pull/3464))

### Documentation

- plan: Plan typed JSON for whole OpenAPI documents ([#3439](https://github.com/amritk/nish/pull/3439))
- Mark WP48, 32-bit references for linked classes, landed ([#3445](https://github.com/amritk/nish/pull/3445))
- Measure YoWASP clang and wasm-ld on Nish's wasm32 IR for the playground (WP98 S1) ([#3446](https://github.com/amritk/nish/pull/3446))
- Sweep the guide, AI.md and README for claims the compiler has outgrown ([#3456](https://github.com/amritk/nish/pull/3456))
- bench: Re-record the headline tables and close the gaps note ([#3481](https://github.com/amritk/nish/pull/3481))
- Narrow WP28 C2b to what strict mode now covers ([#3492](https://github.com/amritk/nish/pull/3492))

### Tests

- codegen: Add a signals-shaped closure acceptance program and its cost ([#3493](https://github.com/amritk/nish/pull/3493))

### Build

- Run playground programs from source to output in Node, held to nish --profile wasi (WP98 S2) ([#3449](https://github.com/amritk/nish/pull/3449))
- Add a script and a manual workflow for our own WebAssembly-only LLVM (WP98 S6) ([#3447](https://github.com/amritk/nish/pull/3447))
- deps-dev: Bump the npm group with 3 updates ([#3476](https://github.com/amritk/nish/pull/3476))

### CI

- Install tshark's local .debs offline on an apt cache hit ([#3475](https://github.com/amritk/nish/pull/3475))
- Bump the actions group with 2 updates ([#3477](https://github.com/amritk/nish/pull/3477))


## [0.72.0] - 2026-12-18

### Added

- checker: Capture-free arrows in value position ([#3354](https://github.com/amritk/nish/pull/3354))
- interop: Pass a top-level function to C as a callback ([#3383](https://github.com/amritk/nish/pull/3383))

### Fixed

- self: Keep a std/ module's relative import of std/ in package nish ([#3344](https://github.com/amritk/nish/pull/3344))
- checker: Name a generic alias's unused type parameter in NL2301 ([#3380](https://github.com/amritk/nish/pull/3380))
- self: Std/gpu wasm32 twins import each other by nish/ path ([#3404](https://github.com/amritk/nish/pull/3404))

### Performance

- runtime: Start async tasks in place and hash static routes in 16-byte blocks, toward the async entries within the explicit ones' noise band ([#3317](https://github.com/amritk/nish/pull/3317))
- runtime: Read nish/sqlite's integer and UTF-8 text columns without SQLite's locked calls ([#3381](https://github.com/amritk/nish/pull/3381))
- runtime: CountRange counts back from where the cursor stands, and reads a leaf's cells from fields loaded once ([#3379](https://github.com/amritk/nish/pull/3379))
- codegen: Test a string for NUL in place under 32 bytes and with one strchr above, and copy a C string after one strchr ([#3382](https://github.com/amritk/nish/pull/3382))
- codegen: One instantiation per reference set ([#3402](https://github.com/amritk/nish/pull/3402))
- runtime: Hold small io_uring receives as views instead of copying them ([#3410](https://github.com/amritk/nish/pull/3410))
- runtime: Send small ring writes from per-ring arena pages ([#3414](https://github.com/amritk/nish/pull/3414))

### Changed

- interop: Read http1 server sockets straight into the parser's input ([#3419](https://github.com/amritk/nish/pull/3419))

### Documentation

- Measure which compiler and std classes the compact-ref rule picks ([#3359](https://github.com/amritk/nish/pull/3359))
- WP51 S2 acceptance — per-call-site instantiation and refused field or element arguments ([#3363](https://github.com/amritk/nish/pull/3363))
- Re-measure the par-json-lines row with a noise band ([#3387](https://github.com/amritk/nish/pull/3387))
- A record's counts and citations move together ([#3335](https://github.com/amritk/nish/pull/3335))
- Scope the security-row citation rules to docs/security rows ([#3386](https://github.com/amritk/nish/pull/3386))
- Require measurement tables to state their evidence and IR-moving PRs to list their reruns ([#3398](https://github.com/amritk/nish/pull/3398))
- Require a perf PR's slower rows past their band to name a measured cause ([#3423](https://github.com/amritk/nish/pull/3423))

### Tests

- cli: Pin the json-lines guide example's printed line ([#3388](https://github.com/amritk/nish/pull/3388))
- interop: Split-request and short-read tests for nish:net reads on ring and epoll ([#3409](https://github.com/amritk/nish/pull/3409))
- runtime: Count cache misses per request in callgrind.sh ([#3403](https://github.com/amritk/nish/pull/3403))

### CI

- Nish-cmp compares the compact programs without sidecars, and the based ref32 decode runs on macOS ([`257b49c`](https://github.com/amritk/nish/commit/257b49c))


## [0.71.0] - 2026-12-17

### Added

- std: IndexOfByte, a lane-wise byte search in std/bytes.ts ([#3303](https://github.com/amritk/nish/pull/3303))
- std: Nish/json-lines, NDJSON records found serially and checked in parallel ([#3312](https://github.com/amritk/nish/pull/3312))

### Fixed

- tests: Cap nish-cmp's and layout-survey's compiles by memory, not cores ([#3253](https://github.com/amritk/nish/pull/3253))
- gfx: Latch a tap that goes down and up within one step in GfxActionMap ([#3255](https://github.com/amritk/nish/pull/3255))
- interop: Wp33 — emit-ts folds a u32 constant-table element from an i64 constant in the element type ([#3308](https://github.com/amritk/nish/pull/3308))
- interop: NL4014 stops refusing uncalled generics whose zero or copy every instance writes alike ([#3309](https://github.com/amritk/nish/pull/3309))
- std: Answer DNS_ERR_ARGUMENT for the windows dns callers compute ([#3306](https://github.com/amritk/nish/pull/3306))
- runtime: Huge pages never fault in while a server serves ([#3311](https://github.com/amritk/nish/pull/3311))
- tests: Compare net_proto_getsum's frames without the date header ([#3300](https://github.com/amritk/nish/pull/3300))
- std: Import nish/release's modules by package, so a nish/release program builds with --deny-panics alone ([#3318](https://github.com/amritk/nish/pull/3318))
- runtime: Link __multi3 into wasm modules that call it ([#3254](https://github.com/amritk/nish/pull/3254))

### Performance

- runtime: The io_uring/net crossings of a request cost fewer instructions ([#3305](https://github.com/amritk/nish/pull/3305))
- runtime: Nish/sqlite cursor entries answer their hit paths without a frame or a stack canary ([#3310](https://github.com/amritk/nish/pull/3310))
- codegen: WP93 S2: call through a set wider than eight by a masked table ([#3288](https://github.com/amritk/nish/pull/3288))
- codegen: A word-sized Result returned from a std/ export travels as its arms ([#3301](https://github.com/amritk/nish/pull/3301))
- runtime: Nish/sqlite cursor entries check a missed handle's slot inline ([#3334](https://github.com/amritk/nish/pull/3334))

### Documentation

- guide: Gpu.md and gfx-games.md list the Windows gfx commands ([#3297](https://github.com/amritk/nish/pull/3297))
- runtime: Measure the reserved-range arena on sibling.ts on main (WP48 S4a) ([#3338](https://github.com/amritk/nish/pull/3338))
- codegen: Record WP93 S2's K=8 rows and a re-run on main ([#3340](https://github.com/amritk/nish/pull/3340))
- checker: Say what a generic alias and a heap argument allow ([#3341](https://github.com/amritk/nish/pull/3341))
- codegen: A measured recipe for loops that vectorise ([#3332](https://github.com/amritk/nish/pull/3332))

### Tests

- gfx: Pass --enable-unsafe-swiftshader so Chrome 159 answers a WebGPU adapter ([#3299](https://github.com/amritk/nish/pull/3299))
- gfx: The game starter runs natively in the lavapipe lane ([#3298](https://github.com/amritk/nish/pull/3298))
- interop: Compile the classes nish proto writes from benchmark.proto under the default panic rule ([#3302](https://github.com/amritk/nish/pull/3302))
- interop: Check each bidirectional gRPC reply before the next message ([#3326](https://github.com/amritk/nish/pull/3326))
- spec: Hold QUIC's key schedule and header protection to RFC 9001 ([#3325](https://github.com/amritk/nish/pull/3325))
- codegen: Run fnref_generic_alias under --profile wasi ([#3342](https://github.com/amritk/nish/pull/3342))
- bench: Par-json-lines, a data-parallel bench of nish/json-lines ([#3345](https://github.com/amritk/nish/pull/3345))

### Build

- deps-dev: Bump the npm group with 2 updates ([#3080](https://github.com/amritk/nish/pull/3080))


## [0.70.0] - 2026-12-16

### Added

- checker: WP93 S1 — generic function-type aliases, so a factory can store its function ([#3287](https://github.com/amritk/nish/pull/3287))


## [0.69.0] - 2026-12-16

### Added

- cli: Nish proto reads a .proto with stream methods, and the acceptance gaps pinned ([#3277](https://github.com/amritk/nish/pull/3277))

### Performance

- runtime: Read a stepped or sought table row with no extra call ([#3279](https://github.com/amritk/nish/pull/3279))
- runtime: CountRange reads each entry in place and its counts back in one call ([#3280](https://github.com/amritk/nish/pull/3280))

### Documentation

- checker: Close out router prover perf S6 ([#3276](https://github.com/amritk/nish/pull/3276))


## [0.68.1] - 2026-12-16

### Performance

- runtime: Keep a closed cursor's block for its shape's next open ([#3272](https://github.com/amritk/nish/pull/3272))


## [0.68.0] - 2026-12-16

### Added

- runtime: Run threads and SQLite on Windows (WP79 S3b) ([#3249](https://github.com/amritk/nish/pull/3249))
- cli: Opt-in speed (LTO) and SIMD links for the wasm profiles ([#3271](https://github.com/amritk/nish/pull/3271))
- interop: Percent-decode $ref fragments in jsonResolveRef ([#3268](https://github.com/amritk/nish/pull/3268))
- checker: Keep unknown JSON keys in a rest field ([#3270](https://github.com/amritk/nish/pull/3270))

### Fixed

- checker: Narrow a Map.get value by its union tag after !== undefined ([#3269](https://github.com/amritk/nish/pull/3269))

### Performance

- self: Inline writePost's key stores in bench/sqlite-feed ([#3250](https://github.com/amritk/nish/pull/3250))
- runtime: CountRange seeks from the leaf its cursor is on ([#3261](https://github.com/amritk/nish/pull/3261))

### Documentation

- Require perf PR bodies to carry their numbers and settled follow-ups to link their answer ([#3251](https://github.com/amritk/nish/pull/3251))
- runtime: Measure each io_uring setup flag alone ([#3258](https://github.com/amritk/nish/pull/3258))
- runtime: Measure the io_uring EXT_ARG wait (#3230) ([#3259](https://github.com/amritk/nish/pull/3259))
- runtime: Measure registered socket files and the ring's send copy (#3230) ([#3260](https://github.com/amritk/nish/pull/3260))

### Tests

- runtime: Count the ring layer's cycles at 250,000 connections and record the prefetch candidates ([#3262](https://github.com/amritk/nish/pull/3262))

### CI

- self: Parallelize the slowest serial checks and refit the shard costs ([`4609c6b`](https://github.com/amritk/nish/commit/4609c6b))


## [0.67.0] - 2026-12-15

### Breaking changes

- net: X25519MLKEM768 on the TLS server and QUIC ([#3082](https://github.com/amritk/nish/pull/3082))
- checker: Remove the four file twins in favour of the Result file forms ([#2999](https://github.com/amritk/nish/pull/2999))

### Added

- cli: Cross-link Nish programs for the other Linux architecture with --target and a sysroot ([#3056](https://github.com/amritk/nish/pull/3056))
- runtime: WP101 S3 — game audio in std, nish/synth sounds played natively and on the web ([#3075](https://github.com/amritk/nish/pull/3075))
- gfx: WP101 S4 — the CPU ray tracer, glass and mirror spheres refined to a clean image in Nish threads ([#3079](https://github.com/amritk/nish/pull/3079))
- gfx: WP101 S6 — the SDF gothic nave, one fragment shader at native size ([#3074](https://github.com/amritk/nish/pull/3074))
- cli: Link Windows x86-64 executables from Linux through mingw-w64 ([#3076](https://github.com/amritk/nish/pull/3076))
- gfx: WP101 S7 — the neon arena shooter, crisp vector sprites, alpha lights and a HUD ([#3091](https://github.com/amritk/nish/pull/3091))
- runtime: WP102 S2 — a byte-record ring over module storage, both halves ([#3107](https://github.com/amritk/nish/pull/3107))
- runtime: WP102 S3 — nish/host/socket and its page half ([#3108](https://github.com/amritk/nish/pull/3108))
- runtime: Nish/gfx/mat4, column-major 4x4 matrices for a 3D camera ([#3118](https://github.com/amritk/nish/pull/3118))
- runtime: HDR float targets and depth in nish/gfx/pass ([#3119](https://github.com/amritk/nish/pull/3119))
- runtime: CPU writes into gfx storage, a wide frame uniform and a pixel-ratio cap ([#3121](https://github.com/amritk/nish/pull/3121))
- runtime: The neon trails demo, a 3D arena drawn through HDR bloom ([#3130](https://github.com/amritk/nish/pull/3130))
- gfx: An Info display and a shareable address for each gfx demo ([#3120](https://github.com/amritk/nish/pull/3120))
- runtime: Run files, environment, terminal and processes on Windows (WP79 S3) ([#3167](https://github.com/amritk/nish/pull/3167))
- runtime: Say why a page cannot run a gfx game, and what to do ([#3171](https://github.com/amritk/nish/pull/3171))
- checker: Unwrapped JSON unions picked by kind, and JsonRaw for any value ([#3184](https://github.com/amritk/nish/pull/3184))
- checker: Follow a `$ref` in typed JSON with the `ref` option ([#3183](https://github.com/amritk/nish/pull/3183))
- checker: Move src to the file bridges and flip the twelve real names to Result ([#3179](https://github.com/amritk/nish/pull/3179))
- cli: Cross-link std/gpu and std/gfx programs for Windows, drawn on DX12 ([#3133](https://github.com/amritk/nish/pull/3133))
- checker: Correctness rules for code that compiles and is wrong ([#2873](https://github.com/amritk/nish/pull/2873))
- std: Add gzipInto, a fast allocation-free fixed-Huffman gzip encoder ([#3198](https://github.com/amritk/nish/pull/3198))
- runtime: Run sockets, async and fetch on Windows with its root store (WP79 S4) ([#3181](https://github.com/amritk/nish/pull/3181))

### Fixed

- runtime: End daylight time in a TZif rule year whose start and end meet ([#3085](https://github.com/amritk/nish/pull/3085))
- checker: Prove temporal's last 18 sites, so a --deny-panics caller of add builds ([#2944](https://github.com/amritk/nish/pull/2944))
- runtime: Probe a QUIC space whose lost CRYPTO data waits on the window ([#3093](https://github.com/amritk/nish/pull/3093))
- runtime: Stop the ray tracer demo's runaway spin and moving grain ([#3128](https://github.com/amritk/nish/pull/3128))
- checker: Track an object's foreign memory per field ([#3129](https://github.com/amritk/nish/pull/3129))
- checker: Prove a range bound read off another holder's length ([#3173](https://github.com/amritk/nish/pull/3173))
- cli: Keep the name section and DWARF in -g wasm builds ([#3180](https://github.com/amritk/nish/pull/3180))
- runtime: Link parseFloat and typed JSON's numbers on wasm32 ([#3182](https://github.com/amritk/nish/pull/3182))

### Performance

- runtime: Fit the gallery's fluid grid to the page and draw its smoke on a finer dye grid ([#3098](https://github.com/amritk/nish/pull/3098))
- runtime: Sharpen the fluid demo's smoke with MacCormack, red-black SOR and vorticity confinement ([#3109](https://github.com/amritk/nish/pull/3109))
- codegen: Copy an array slice in one memcpy ([#3185](https://github.com/amritk/nish/pull/3185))
- runtime: Cut the sqlite cursor hot path ([#3196](https://github.com/amritk/nish/pull/3196))
- runtime: Measure and cut the JSON string writer and the feed's copies ([#3195](https://github.com/amritk/nish/pull/3195))
- runtime: Time the sqlite feed against a base checkout ([#3220](https://github.com/amritk/nish/pull/3220))
- runtime: Measure the Nish-side record copy under copyPayload ([#3223](https://github.com/amritk/nish/pull/3223))
- runtime: Write the sqlite feed's fixed keys as inline stores ([#3224](https://github.com/amritk/nish/pull/3224))
- codegen: Give an array pointer loaded from a field or slot its header facts, and tag a field compound assignment like a plain field access ([#3206](https://github.com/amritk/nish/pull/3206))
- runtime: Count io_uring_enter calls by cause, and record the enter cuts measured ([#3221](https://github.com/amritk/nish/pull/3221))

### Documentation

- Name the performance and wasi runs in the Definition of done ([#3092](https://github.com/amritk/nish/pull/3092))
- Close out the post-quantum plan's todos and the signatures note's status ([#3101](https://github.com/amritk/nish/pull/3101))
- WP102 S1 — the design note and its decisions ([#3106](https://github.com/amritk/nish/pull/3106))
- runtime: WP102 S5 — the game-net-chat example and the guide ([#3111](https://github.com/amritk/nish/pull/3111))
- self: Bound every wait in a check that spawns a process ([#3117](https://github.com/amritk/nish/pull/3117))
- plans: Plan WP104 interface extends, WP105 array and string methods, WP106 let capture ([#3160](https://github.com/amritk/nish/pull/3160))
- plans: Plan parallel NDJSON (indexOfByte, nish/json-lines, bench) ([#3166](https://github.com/amritk/nish/pull/3166))
- bench: Measure the SQLite WAL checksum, commit and walMerge cost ([#3194](https://github.com/amritk/nish/pull/3194))
- bench: Record an HS256 verify under AVX2 at x86-64-v3; no cut clears the band ([#3197](https://github.com/amritk/nish/pull/3197))
- runtime: Record why the ring per-CQE and send-path candidates are not kept ([#3199](https://github.com/amritk/nish/pull/3199))
- Require claimed bench gains to be rerunnable from main ([#3218](https://github.com/amritk/nish/pull/3218))
- bench: Benchmark gzipInto against a C twin and zlib -1 ([#3222](https://github.com/amritk/nish/pull/3222))
- Hold bench READMEs to the BENCHMARKS record rules and read the instructions check against a same-container base ([#3207](https://github.com/amritk/nish/pull/3207))
- Re-time the sqlite-feed fixed keys and fix the stale docs ([#3248](https://github.com/amritk/nish/pull/3248))

### Tests

- fuzz: Clamp the tzif target's rule probes so a far last transition cannot overflow ([#3078](https://github.com/amritk/nish/pull/3078))
- Count a WASI sysroot only where wasi-libc's libc.a is ([#3100](https://github.com/amritk/nish/pull/3100))
- checker: Pin rangeVar, the toI32 quotient argument and the wide literal divisor ([#3102](https://github.com/amritk/nish/pull/3102))
- runtime: WP102 S4 — end-to-end, size, speed and the scope checks ([#3110](https://github.com/amritk/nish/pull/3110))
- crypto: Count SHA3-256's instructions, and document TlsServer's 64-byte entropy ([#3123](https://github.com/amritk/nish/pull/3123))
- runtime: Hold the gfx page at its asked frame count so raytrace's compare reads frame 8 ([#3132](https://github.com/amritk/nish/pull/3132))
- runtime: Add the ring per-request cost bench and baseline ([#3193](https://github.com/amritk/nish/pull/3193))
- self: Compile a Windows refusal to IR alone in the Nish golden runner ([#3247](https://github.com/amritk/nish/pull/3247))

### CI

- Bump actions/setup-node from 7.1.0 to 7.2.0 in the actions group ([#3081](https://github.com/amritk/nish/pull/3081))
- interop: Fetch the quic-interop-runner from its forks when upstream is gone ([#3174](https://github.com/amritk/nish/pull/3174))

### Internal

- gfx: WP101 S8 — retire the eight old demos and move their coverage onto the new four ([#3099](https://github.com/amritk/nish/pull/3099))


## [0.66.0] - 2026-12-12

### Breaking changes

- net: X25519MLKEM768 first on the TLS client ([#3050](https://github.com/amritk/nish/pull/3050))

### Added

- runtime: WP101 S1 — native-size rendering, a canvas that tracks its device pixels and a sharp upscale ([#3004](https://github.com/amritk/nish/pull/3004))
- runtime: WP101 S2 — game input in std, exact wheel scroll, touch sticks and gestures, an action map and rumble ([#3051](https://github.com/amritk/nish/pull/3051))
- gfx: WP101 S5 — the GPU fluid, stable-fluids white smoke lit from its own density ([#3052](https://github.com/amritk/nish/pull/3052))
- runtime: Lend gfxPresentPixels's buffer to the frame without a copy (WP101 S1b) ([#3053](https://github.com/amritk/nish/pull/3053))

### Fixed

- codegen: Forget array lengths at an await, and refuse the keyring and file_setattr under --sandbox ([`318280a`](https://github.com/amritk/nish/commit/318280a))
- checker: Let a parallel body own memory it stores into an object of its own ([#3047](https://github.com/amritk/nish/pull/3047))

### Performance

- sqlite: Coalesce sequential WAL frame writes via transparent nish-wal VFS ([`475a0ec`](https://github.com/amritk/nish/commit/475a0ec))

### Documentation

- Add the WP79 design note for Windows as a cross-linked target ([#3055](https://github.com/amritk/nish/pull/3055))
- self: A spec PR records vector spec mutate and keeps survivors in a sidecar ([#3073](https://github.com/amritk/nish/pull/3073))
- plan: Add WP103, async wait outcomes and sibling lane cancel ([`8092fe0`](https://github.com/amritk/nish/commit/8092fe0))

### Tests

- interop: Check every static type's Content-Type over HTTP/3 and record HttpServer's no-step cost ([`8703182`](https://github.com/amritk/nish/commit/8703182))
- spec: Pin vector 0.8.1 and spec tzifParse through its TzifZone ([#3037](https://github.com/amritk/nish/pull/3037))
- spec: Hold std/temporal's date and time readers to RFC 3339 (VSPEC S8b) ([#3041](https://github.com/amritk/nish/pull/3041))
- spec: Cover RFC 1950 and RFC 1952 in std/compress/checksum (VSPEC S2) ([#3038](https://github.com/amritk/nish/pull/3038))
- spec: Add the RFC 3986 percent-decode spec for urlDecode (VSPEC S5) ([#3040](https://github.com/amritk/nish/pull/3040))


## [0.65.0] - 2026-12-11

### Added

- crypto: PQ S3 — ML-KEM-768 (FIPS 203) in std/crypto/mlkem ([#2992](https://github.com/amritk/nish/pull/2992))

### Performance

- runtime: H1 — lazy Http1Server slots, the RSS gap and the throughput run left open after the first change ([#3008](https://github.com/amritk/nish/pull/3008))
- net: 2-tier rbuf cache (256/512B) and zero busy-path epoll/eventfd syscalls ([#3015](https://github.com/amritk/nish/pull/3015))

### Documentation

- Fix json.md's stale json-value cites and add six approved CLAUDE.md rules ([#3013](https://github.com/amritk/nish/pull/3013))
- plan: File WP102, nish/host/socket for wasm32 games in the page ([#3022](https://github.com/amritk/nish/pull/3022))

### CI

- Skip the Release PR merge's main run when its own run tested the tree ([#3009](https://github.com/amritk/nish/pull/3009))


## [0.64.0] - 2026-12-11

### Added

- bench: WP71 S2h — connections-1m-tls, held TLS 1.3 sessions on 8081 ([#2971](https://github.com/amritk/nish/pull/2971))

### Fixed

- net: Revert sub-ms single-slice batch wait (keep ur_flush CQE reap) ([#2972](https://github.com/amritk/nish/pull/2972))

### Performance

- runtime: Profile /plaintext before #1532 against main and cut urlIsHostPort (H1) ([#2996](https://github.com/amritk/nish/pull/2996))
- net: Tighten io_uring rbuf/sendpool caps and raise accept depth ([#2998](https://github.com/amritk/nish/pull/2998))
- net: Raise NISH_POLL_CHUNK from 64 to 256 ([#3001](https://github.com/amritk/nish/pull/3001))
- runtime: G7 — HTTP/2 stream state given to a slot only once its first bytes are the preface ([#3003](https://github.com/amritk/nish/pull/3003))

### Documentation

- plan: Refine WP71 S2h at pickup ([#2977](https://github.com/amritk/nish/pull/2977))
- plans: Split remove-file-twins and add flip-real-names ([#2982](https://github.com/amritk/nish/pull/2982))
- plan: Add WP101, the gfx demos redesign ([#2991](https://github.com/amritk/nish/pull/2991))
- runtime: H1 — a built and measured slot-indexed struct-of-arrays hot block for Http1Server ([#2997](https://github.com/amritk/nish/pull/2997))
- runtime: G5 — the HTTP/3 microsecond pacer's cost at 96 connections ([#3002](https://github.com/amritk/nish/pull/3002))

### Tests

- web-frameworks: Send POST /user with an empty body, upstream's Method dispatch row ([#2978](https://github.com/amritk/nish/pull/2978))
- spec: Hold the WebSocket handshake key and accept value to RFC 6455 under vector 0.8.0 ([#2980](https://github.com/amritk/nish/pull/2980))
- runtime: H3 — HTTP/3 and WebTransport review leftovers from the examples-strict run ([#2995](https://github.com/amritk/nish/pull/2995))

### CI

- Stop the gfx jobs running the gfx-demos gallery ([#2979](https://github.com/amritk/nish/pull/2979))
- Rebalance the test shards and skip the suite for docs notes no code reads ([#3005](https://github.com/amritk/nish/pull/3005))


## [0.63.0] - 2026-12-10

### Added

- bench: WP90 S2 — bench/web-frameworks/, the scenario v2 entry on nish/net/http-server, checked by tests/link ([#2964](https://github.com/amritk/nish/pull/2964))

### Performance

- net: Avoid 8x slicing sub-ms batch waits and reap CQEs after ur_flush ([#2966](https://github.com/amritk/nish/pull/2966))


## [0.62.2] - 2026-12-10

### Fixed

- net: Revert fd_stale and nr_poll_wait early returns (keep 8 KiB send chunk) ([#2961](https://github.com/amritk/nish/pull/2961))


## [0.62.1] - 2026-12-09

### Fixed

- net: Keep fd_stale early return when ur_due masks stale TASKRUN ([#2959](https://github.com/amritk/nish/pull/2959))


## [0.62.0] - 2026-12-09

### Added

- runtime: Result-shaped bridges for the descriptor and stat file builtins ([#2929](https://github.com/amritk/nish/pull/2929))
- gfx: The shrine demo, an isometric action-RPG in a dusk cliff shrine ([#2940](https://github.com/amritk/nish/pull/2940))
- interop: Serve the gfx demos gallery from Cloudflare Pages with screenshot cards ([#2956](https://github.com/amritk/nish/pull/2956))

### Fixed

- checker: Read u64 literals at or above 2^63 as unsigned in the shift-count and duplicate case-label diagnostics ([#2933](https://github.com/amritk/nish/pull/2933))
- interop: Bound the server image's apt step and retry past a stalled mirror ([#2942](https://github.com/amritk/nish/pull/2942))
- interop: Fit the gfx demos gallery to the phone's shape and density, HUD hidden ([#2958](https://github.com/amritk/nish/pull/2958))

### Performance

- net: Skip redundant syscalls on zero-timeout and direct ring polls, halve send chunk size ([#2957](https://github.com/amritk/nish/pull/2957))

### Changed

- interop: Drop the gfx demos' art styles so every demo draws crisp ([#2937](https://github.com/amritk/nish/pull/2937))

### Documentation

- plan: Add WP89 S21, the demos on Cloudflare Pages and in the docs sidebar ([#2939](https://github.com/amritk/nish/pull/2939))
- plan: Add WP100, std/fsm, a table-driven state machine for protocol code ([#2953](https://github.com/amritk/nish/pull/2953))

### Tests

- runtime: Add a connection-burst case to bench/http-server-ring ([#2932](https://github.com/amritk/nish/pull/2932))
- ci: Pin the interop image's bounded apt-get ([#2946](https://github.com/amritk/nish/pull/2946))


## [0.61.0] - 2026-12-07

### Breaking changes

- std: Temporal's fallible calls return a Result ([#2906](https://github.com/amritk/nish/pull/2906))

### Added

- codegen: Add bitsToF32, the inverse of f32ToBits ([#2905](https://github.com/amritk/nish/pull/2905))
- checker: Add Math.ctz64, Math.clz64, Math.popcount64, Math.ctz32 and Math.popcount32 ([#2907](https://github.com/amritk/nish/pull/2907))
- checker: Add Result-shaped byte, mode and exclusive-create file builtins ([#2903](https://github.com/amritk/nish/pull/2903))
- checker: A literal takes a float sibling's or a float binding's type ([#2908](https://github.com/amritk/nish/pull/2908))
- runtime: UdpSendBatch and udpRecvBatch in nish:net ([#2909](https://github.com/amritk/nish/pull/2909))
- checker: Fold module constants of every fixed-width numeric type ([#2911](https://github.com/amritk/nish/pull/2911))
- std: F32 accessors in nish/bytes ([#2925](https://github.com/amritk/nish/pull/2925))
- runtime: Result-shaped bridges for the path file builtins ([#2928](https://github.com/amritk/nish/pull/2928))

### Fixed

- checker: A numeric literal passed to a method takes its parameter's type ([#2926](https://github.com/amritk/nish/pull/2926))
- checker: Read i64 and u64 literals above 2^53 exactly in function bodies ([#2927](https://github.com/amritk/nish/pull/2927))

### Performance

- runtime: A loopback bench of udpSendBatch and udpRecvBatch against single sends ([#2914](https://github.com/amritk/nish/pull/2914))

### Tests

- runtime: Count ring SENDs per response under handler-ring load, name the reachable bench commit ([#2897](https://github.com/amritk/nish/pull/2897))
- Pin copyBytes windows at both ends and bench 13-byte records against a byte walk ([#2924](https://github.com/amritk/nish/pull/2924))


## [0.60.0] - 2026-12-07

### Breaking changes

- checker: Remove readFileSyncOrNull; a Result whose payload is read keeps its arena ([#2893](https://github.com/amritk/nish/pull/2893))

### Added

- checker: Suggest nish:simd for loops LLVM leaves scalar ([#2871](https://github.com/amritk/nish/pull/2871))

### Documentation

- std: WP86 S5 — guide, bench opt-outs and security-record line refs ([#2876](https://github.com/amritk/nish/pull/2876))
- Close WP67 S8 with the compiler's empty cause inventory ([#2880](https://github.com/amritk/nish/pull/2880))
- plan: Split remove-file-twins into the Result file-builtin stages ([#2891](https://github.com/amritk/nish/pull/2891))

### Tests

- runtime: Pin pollWaitBatch's mixed-loop bound and fallbacks, record the 64-event cap ([#2896](https://github.com/amritk/nish/pull/2896))


## [0.59.0] - 2026-12-06

### Breaking changes

- crypto: PQ S1 — raise the RSA public-key floor to 2048 bits ([#2833](https://github.com/amritk/nish/pull/2833))
- runtime: Fail the waiting I/O when the nish:async poller fails ([#2851](https://github.com/amritk/nish/pull/2851))

### Added

- runtime: Run nish:parallel on wasm threads in the browser gallery ([#2828](https://github.com/amritk/nish/pull/2828))
- checker: Refuse a return Err that drops a narrowed failure ([#2815](https://github.com/amritk/nish/pull/2815))
- crypto: Add std/crypto/sha3 with SHA3-256, SHA3-512 and SHAKE ([#2834](https://github.com/amritk/nish/pull/2834))
- runtime: Answer a sized scope's thread start through s.join() ([#2852](https://github.com/amritk/nish/pull/2852))
- std: An embedded time zone database for wasm and deterministic builds, and epochNanosecondsI64 (WP64 S6) ([#2813](https://github.com/amritk/nish/pull/2813))
- cli: Doc field in --json diagnostics, and fixes for the hygiene rules ([#2859](https://github.com/amritk/nish/pull/2859))
- checker: Performance warnings for quadratic and per-iteration patterns ([#2872](https://github.com/amritk/nish/pull/2872))

### Fixed

- runtime: WP83 S7 - crypto and TLS review leftovers from the examples-strict run ([#2814](https://github.com/amritk/nish/pull/2814))
- runtime: WP86 S3 — a failing check for each new JSON and YAML error path; YamlLineIndex column and byteColumn answer a Result ([#2864](https://github.com/amritk/nish/pull/2864))
- std: Prove the ffi-nul and overflow sites at sqlite's adapter crossings (WP87 S4) ([#2865](https://github.com/amritk/nish/pull/2865))
- std: Prove the slice sites left in release (WP87 S3) ([#2867](https://github.com/amritk/nish/pull/2867))
- std: Turn the std panics that are input or environment errors into results ([#2866](https://github.com/amritk/nish/pull/2866))
- std: WP86 S4 — the unchecked access, value guards and caps left in std/json-* ([#2870](https://github.com/amritk/nish/pull/2870))

### Performance

- net: Check WebSocket text for UTF-8 a block of ASCII at a time ([#2849](https://github.com/amritk/nish/pull/2849))

### Changed

- runtime: Make Framebuffer's fields private and its sizes fallible ([#2855](https://github.com/amritk/nish/pull/2855))

### Documentation

- Settle the post-quantum plan's HRR rule and move it up the queue ([#2829](https://github.com/amritk/nish/pull/2829))
- PQ S6 — design post-quantum signatures (ML-DSA, SLH-DSA) ([#2832](https://github.com/amritk/nish/pull/2832))
- compress: Record gzip's re-measured raise, the untested BAD_CALL arm and every code Inflater.inflate answers ([#2840](https://github.com/amritk/nish/pull/2840))
- Teach Error, Failure and the cause chain in the guide (WP67 S7, the user guide and the agents' idiom) ([#2850](https://github.com/amritk/nish/pull/2850))

### Tests

- compress: Sweep the streaming decoders over truncated and corrupted streams ([#2837](https://github.com/amritk/nish/pull/2837))
- self: Write every line of the suite's output before it exits ([#2835](https://github.com/amritk/nish/pull/2835))
- runtime: Pin the Map hash seed failing closed before main ([#2856](https://github.com/amritk/nish/pull/2856))

### Build

- deps-dev: Bump the npm group with 2 updates ([#2838](https://github.com/amritk/nish/pull/2838))

### CI

- Bump the actions group with 2 updates ([#2839](https://github.com/amritk/nish/pull/2839))


## [0.58.0] - 2026-12-05

### Added

- std: WP67 S5 — std keeps every cause ([#2726](https://github.com/amritk/nish/pull/2726))
- std: PlainYearMonth, PlainMonthDay and toLocaleString as toString (WP64 S5) ([#2778](https://github.com/amritk/nish/pull/2778))
- interop: Add the gfx prism demo, a sharp raymarched neon city ([#2777](https://github.com/amritk/nish/pull/2777))
- interop: Add the gfx demos gallery ([#2774](https://github.com/amritk/nish/pull/2774))
- cli: The browser compiler reads the standard library ([#2819](https://github.com/amritk/nish/pull/2819))

### Fixed

- codegen: Pass all-scalar Results by value between Nish functions ([#2779](https://github.com/amritk/nish/pull/2779))

### Documentation

- Plan WP98, a browser playground ([#2789](https://github.com/amritk/nish/pull/2789))
- plan: Sync WP89's plan with the stages filed since ([#2822](https://github.com/amritk/nish/pull/2822))
- Plan WP99, first-class C, C++ and Rust interop ([#2812](https://github.com/amritk/nish/pull/2812))

### CI

- runner: Compile the runtime once per process and deal six shards ([#2821](https://github.com/amritk/nish/pull/2821))


## [0.57.0] - 2026-12-04

### Breaking changes

- runtime: Make readFileSync, writeFileSync and appendFileSync return a Result ([#2691](https://github.com/amritk/nish/pull/2691))

### Added

- interop: Add the gfx raymarch demo ([#2728](https://github.com/amritk/nish/pull/2728))
- interop: Polish the gfx raymarch demo ([#2738](https://github.com/amritk/nish/pull/2738))
- interop: Add the gfx swarm demo and its bench ([#2733](https://github.com/amritk/nish/pull/2733))
- interop: Add compute, storage and instanced additive draws to the gfx pass API ([#2734](https://github.com/amritk/nish/pull/2734))
- interop: OpenDatabase takes a vfs option for SQLite's unix VFSes ([#2743](https://github.com/amritk/nish/pull/2743))
- runtime: Reserve a ring listener's rings at startup with NET_RING_RESERVE ([#2748](https://github.com/amritk/nish/pull/2748))
- interop: Add the gfx diorama demo ([#2752](https://github.com/amritk/nish/pull/2752))
- checker: WP64 S4 — option bags for until, since, round, total and with ([#2689](https://github.com/amritk/nish/pull/2689))
- interop: PollWaitBatchUs, a batch window in microseconds, with minEvents as min_complete ([#2746](https://github.com/amritk/nish/pull/2746))
- interop: Add the gfx terrain demo and its bench ([#2756](https://github.com/amritk/nish/pull/2756))
- interop: Add the gfx particles demo ([#2739](https://github.com/amritk/nish/pull/2739))

### Fixed

- checker: Prove setU32LE's window under the same guard getU32LE passes ([#2751](https://github.com/amritk/nish/pull/2751))
- runtime: Prove or remove the threads.ts and serve.ts sites left from WP80 ([#2765](https://github.com/amritk/nish/pull/2765))
- net: Compare a kept head with the one written just before it, and stop a stale TASKRUN making idle waits enter ([#2768](https://github.com/amritk/nish/pull/2768))

### Performance

- runtime: SHA-256 on AVX2 and BMI2 where x86-64 has no SHA-NI ([#2735](https://github.com/amritk/nish/pull/2735))
- runtime: Wake parked recvs from a FIFO within the ring's free buffers ([#2742](https://github.com/amritk/nish/pull/2742))
- runtime: Read a large ring receive in place, one copy rather than two ([#2750](https://github.com/amritk/nish/pull/2750))

### Documentation

- checker: The --emit-panics report gained the map-seed kind; document every kind ([#2759](https://github.com/amritk/nish/pull/2759))

### Tests

- runtime: Count a JSON feed written with the string scan, putDecimalI32 and putDecimalI64 ([#2694](https://github.com/amritk/nish/pull/2694))


## [0.56.0] - 2026-12-04

### Added

- checker: The class tag, context, timestamp and chain queries ([#2700](https://github.com/amritk/nish/pull/2700))
- checker: WP67 S3 — render a cause chain (errorChain, errorText, toLogJson, toPublic) ([#2707](https://github.com/amritk/nish/pull/2707))
- runtime: WP67 S4 — expect prints the error and every cause ([#2727](https://github.com/amritk/nish/pull/2727))

### Fixed

- runtime: Widen pollWaitBatch's slice sum and correct the batch window's records ([#2705](https://github.com/amritk/nish/pull/2705))
- codegen: Store into an inline element where the right side left it ([#2706](https://github.com/amritk/nish/pull/2706))

### Performance

- runtime: One-compare cursor handle lookup and an inline index-rowid read ([#2690](https://github.com/amritk/nish/pull/2690))
- interop: Read bench/sqlite and a contest-shaped feed with Cursor.withRecord ([#2695](https://github.com/amritk/nish/pull/2695))

### Changed

- interop: Make the gfx demo style chain a module every demo uses ([#2698](https://github.com/amritk/nish/pull/2698))

### Documentation

- Plan lazy HTTP/2 stream state for h2c by preface (WP39 G7) ([#2704](https://github.com/amritk/nish/pull/2704))
- plan: Plan WP97, Nish in Vite apps and Vite-based frameworks ([#2725](https://github.com/amritk/nish/pull/2725))
- Plan post-quantum key exchange in TLS and a 2048-bit RSA floor ([#2715](https://github.com/amritk/nish/pull/2715))

### Tests

- sqlite: Pin "no warning" for the SQLITE_OMIT_UTF16 opt-in build ([#2729](https://github.com/amritk/nish/pull/2729))


## [0.55.0] - 2026-12-02

### Breaking changes

- std: WP88 S5 — http-get-json and the allow-panics markers ([#2629](https://github.com/amritk/nish/pull/2629))

### Added

- interop: WP71 S2f — baseline-h2 and baseline-h3 on 8443 ([#2620](https://github.com/amritk/nish/pull/2620))
- interop: WP71 S2c — unary-grpc and unary-grpc-tls ([#2623](https://github.com/amritk/nish/pull/2623))
- interop: WP71 S2d — static-h2 and static-h3 on 8443 ([#2624](https://github.com/amritk/nish/pull/2624))
- checker: WP64 S2 — the global Temporal bound to nish/temporal ([#2626](https://github.com/amritk/nish/pull/2626))
- interop: Nish/gfx dynamic resolution, present modes and frame benches ([#2625](https://github.com/amritk/nish/pull/2625))
- std: The TZif and POSIX TZ zone reader with its security record ([#2627](https://github.com/amritk/nish/pull/2627))
- interop: Std/gpu compute pipelines, dispatch and buffer readback ([#2631](https://github.com/amritk/nish/pull/2631))
- interop: Add the gfx demo harness, HUD and bench line ([#2633](https://github.com/amritk/nish/pull/2633))
- std: ZonedDateTime over UTC, offset and IANA zones (WP64 S3b) ([#2632](https://github.com/amritk/nish/pull/2632))
- checker: Count the runtime's environment exits as panic sites, and declare the nish/gfx dynamic resolution, present modes and frame benches the reference refuses ([#2630](https://github.com/amritk/nish/pull/2630))
- std: The local time zone and Temporal.Now ISO functions (WP64 S3c) ([#2669](https://github.com/amritk/nish/pull/2669))
- checker: The Error base, the error-type rule and the Failure core ([#2619](https://github.com/amritk/nish/pull/2619))
- runtime: Cursor.nextRowid and previousRowid — step and read the rowid in one call ([#2670](https://github.com/amritk/nish/pull/2670))
- interop: Let a gfx app draw its own passes and post chain ([#2683](https://github.com/amritk/nish/pull/2683))
- runtime: Cursor.withRecord reads a SQLite row's record in place ([#2688](https://github.com/amritk/nish/pull/2688))
- runtime: PutDecimalI32 and putDecimalI64 in nish/bytes, used by JsonWriter ([#2686](https://github.com/amritk/nish/pull/2686))
- interop: Add the gfx demo style chain ([#2692](https://github.com/amritk/nish/pull/2692))

### Fixed

- std: HTTP/3 frame, WebSocket, HPACK and QPACK window guards answer a code ([#2621](https://github.com/amritk/nish/pull/2621))
- crypto: Refuse an HKDF-Expand-Label label outside ASCII ([#2661](https://github.com/amritk/nish/pull/2661))
- std: OpenHttp3Server refuses a config its connections refuse ([#2660](https://github.com/amritk/nish/pull/2660))

### Performance

- std: WP88 S4 — dns, tls-tcp, Postgres and HTTP/3 receive windows proven ([#2628](https://github.com/amritk/nish/pull/2628))
- runtime: Track the page cache's key bound off the fetch hit path ([#2662](https://github.com/amritk/nish/pull/2662))
- runtime: Fuse nish_json_put_string's scan and copy, with an AVX2 walk for strings over 32 bytes ([#2665](https://github.com/amritk/nish/pull/2665))
- runtime: Decode ring handles by shift and mask, and skip an empty CQ ([#2663](https://github.com/amritk/nish/pull/2663))
- interop: Fewer page-cache fetches per cursor feed read ([#2672](https://github.com/amritk/nish/pull/2672))
- bench: A C cursor twin for bench/sqlite ([`830416b`](https://github.com/amritk/nish/commit/830416b))

### Documentation

- Say in AI.md how Node finds the nish runtime for --emit-ts output ([#2636](https://github.com/amritk/nish/pull/2636))
- plans: Fold the 2026-12-02 triage's loose issues into their plans ([#2659](https://github.com/amritk/nish/pull/2659))
- security: Correct K1-10's hkdf.ts locations and wording ([#2671](https://github.com/amritk/nish/pull/2671))
- runtime: Document SQLITE_OMIT_UTF16 as a tested opt-in ([#2666](https://github.com/amritk/nish/pull/2666))
- interop: NextRowid as a general table-scan step, and name the walk bench's commit ([#2697](https://github.com/amritk/nish/pull/2697))

### Tests

- sqlite: Measure where Cursor.record's instructions go ([#2664](https://github.com/amritk/nish/pull/2664))
- spec: Regenerate the vector contracts and tests with vector 0.7.0 ([#2684](https://github.com/amritk/nish/pull/2684))
- self: Declare the HTTP/3 refused-config program's hkdf.ll, moved where HKDF-Expand-Label began to refuse an HKDF-Expand-Label label outside ASCII ([#2685](https://github.com/amritk/nish/pull/2685))


## [0.54.0] - 2026-12-01

### Breaking changes

- checker: Crypto.getRandomValues returns a Result instead of exiting, and crypto.tryGetRandomValues is removed ([#2614](https://github.com/amritk/nish/pull/2614))

### Added

- runtime: Std/gpu draws through handle classes ([#2372](https://github.com/amritk/nish/pull/2372))
- checker: Prove a net-call window whose length is a guarded local ([#2602](https://github.com/amritk/nish/pull/2602))
- interop: Run std/gpu in the browser over host imports ([#2601](https://github.com/amritk/nish/pull/2601))
- interop: WP71 S2a — json-tls and 8gbit, HTTP/1.1 over TLS on port 8081 ([#2613](https://github.com/amritk/nish/pull/2613))
- interop: WP71 S2b — echo-ws, echo-ws-pipeline and echo-ws-limited on /ws ([#2616](https://github.com/amritk/nish/pull/2616))
- interop: Nish/gfx game layer over std/gpu ([#2615](https://github.com/amritk/nish/pull/2615))
- net: NET_LISTEN_RING_SPREAD — a ring listener accepts from eight SO_REUSEPORT listeners ([#2609](https://github.com/amritk/nish/pull/2609))

### Fixed

- std: Give the TLS, x509, DNS and fetch callers a failure route for a failed entropy draw ([#2587](https://github.com/amritk/nish/pull/2587))
- std: Give the HTTP server, Postgres, relay and bench callers a failure route for a failed entropy draw ([#2603](https://github.com/amritk/nish/pull/2603))
- std: Answer an error code for an HTTP/1 window outside its buffer, and prove the h2c, upstream and serve net windows ([#2607](https://github.com/amritk/nish/pull/2607))

### Performance

- checker: Callee exit facts for private methods and module-local functions ([#2560](https://github.com/amritk/nish/pull/2560))

### Documentation

- plans: Base WP67 on TypeScript's Error through implements ([#2586](https://github.com/amritk/nish/pull/2586))
- plan: Plan every builtin and std API that can fail returning a Result ([#2596](https://github.com/amritk/nish/pull/2596))
- plan: WP67 S0 — the proposal for Error, Failure and cause chains ([#2600](https://github.com/amritk/nish/pull/2600))
- plan: Fold the file-twins and map-seed decisions into the fallible-builtins plan ([#2605](https://github.com/amritk/nish/pull/2605))
- Plan Temporal time zones as three stages ([#2612](https://github.com/amritk/nish/pull/2612))


## [0.53.0] - 2026-11-30

### Added

- checker: A handle class opens a child from its parent's pointer ([#2555](https://github.com/amritk/nish/pull/2555))

### Fixed

- runtime: WP80 S13 — take in the strict case, serveHandler without a panic, an unforgeable RouteHandle ([#2551](https://github.com/amritk/nish/pull/2551))
- runtime: A ring close cancels its slot's requests by their tags, not by its descriptor, so a burst of closes no longer walks the ring for each ([#2563](https://github.com/amritk/nish/pull/2563))
- runtime: WP80 S14 — refuse an object literal standing in for a RouteHandle ([#2562](https://github.com/amritk/nish/pull/2562))
- cli: Install.sh retries a download that fails with anything but a 404 ([#2575](https://github.com/amritk/nish/pull/2575))

### Documentation

- security: Name the AEADs' build mode in the index and list AEAD-6 as open ([#2556](https://github.com/amritk/nish/pull/2556))
- Fence shown errors and logs as log ([#2557](https://github.com/amritk/nish/pull/2557))
- plan: Add WP89 S11–S20, compute and the tech demos ([#2574](https://github.com/amritk/nish/pull/2574))

### Tests

- self: Declare #2551's nish-cmp moves against the 0.52.0 seed ([#2561](https://github.com/amritk/nish/pull/2561))


## [0.52.0] - 2026-11-30

### Breaking changes

- std: Typed route handles and Result reads for the HTTP handler (WP80 S12) ([#2543](https://github.com/amritk/nish/pull/2543))

### Fixed

- runtime: Http panics become Results, typed route handles and build-time refusals ([#2526](https://github.com/amritk/nish/pull/2526))
- checker: Prove under --link what the open-world build proves ([#2539](https://github.com/amritk/nish/pull/2539))
- sqlite: The page cache reaches pcache1 only through the public PCACHE2 methods, writing none of SQLite's state ([#2533](https://github.com/amritk/nish/pull/2533))

### Performance

- bench: Measure gzip levels against Brotli qualities on json-comp bodies, a no-go for WP73 ([#2531](https://github.com/amritk/nish/pull/2531))
- checker: Loop-carried bounds in while loops and conjunctive conditions ([#2542](https://github.com/amritk/nish/pull/2542))
- std: Pack the router's parallel arrays so one index checks one length ([#2550](https://github.com/amritk/nish/pull/2550))

### Documentation

- plan: Add std-panics-closed-world, proving under --link what the open-world build proves ([#2530](https://github.com/amritk/nish/pull/2530))
- plan: Add WP80 S12, typed route handles and Result reads for the HTTP handler ([#2536](https://github.com/amritk/nish/pull/2536))
- plan: Attribute the router's +6.7M instructions to functions and guards ([#2541](https://github.com/amritk/nish/pull/2541))

### Tests

- checker: Measure std panics under a closed-world link ([#2544](https://github.com/amritk/nish/pull/2544))
- checker: Lower std-panics closedWorld ceilings to the counts on main ([`cd4a555`](https://github.com/amritk/nish/commit/cd4a555))


## [0.51.0] - 2026-11-29

### Breaking changes

- std: DeflateDecompress answers DEFLATE_ERR_WINDOW for a window outside its array; deflateCompress answers DEFLATE_ERR_LEVEL and DEFLATE_ERR_WINDOW instead of panicking; adler32 and crc32 answer -1 for a window outside their array ([#2473](https://github.com/amritk/nish/pull/2473))
- runtime: Sha256.update and base64Encode stop panicking ([#2498](https://github.com/amritk/nish/pull/2498))
- runtime: Cli-args and deflate answer a Result where they panicked ([#2511](https://github.com/amritk/nish/pull/2511))
- runtime: SHA-512/384 and HMAC answer false where they panicked, and the HMAC hash is an enum ([#2518](https://github.com/amritk/nish/pull/2518))
- runtime: HKDF takes an enum hash and answers false or null where it panicked ([#2519](https://github.com/amritk/nish/pull/2519))

### Added

- runtime: Add crypto.tryGetRandomValues, an entropy builtin that answers instead of exiting ([#2463](https://github.com/amritk/nish/pull/2463))
- runtime: Prove relay's HTTP/3 and WebTransport panic sites or return a Result, and draw HTTP/3 and WebTransport entropy with crypto.tryGetRandomValues ([#2464](https://github.com/amritk/nish/pull/2464))
- checker: Std panics downstream S0 — an intentional panic the default rule allows ([#2475](https://github.com/amritk/nish/pull/2475))
- runtime: Relay's QUIC, HTTP/3 and P-256 std sites stop panicking ([#2490](https://github.com/amritk/nish/pull/2490))
- runtime: Http-get-json's crypto and TLS sites are proved or return a Result ([#2489](https://github.com/amritk/nish/pull/2489))
- checker: Caller contracts compare against a constant ([#2508](https://github.com/amritk/nish/pull/2508))
- checker: Run a fault guard's check at compile time on a literal ([#2509](https://github.com/amritk/nish/pull/2509))
- checker: Std-panics lists a contract's own panic as the caller's obligation, not as kept ([#2507](https://github.com/amritk/nish/pull/2507))
- checker: Refuse a call whose constants break its contract ([#2521](https://github.com/amritk/nish/pull/2521))

### Fixed

- runtime: Pin the WebTransport H3_INVALID guard and fix http3 record counts ([#2457](https://github.com/amritk/nish/pull/2457))
- runtime: Break-web builds without --allow-panics ([#2424](https://github.com/amritk/nish/pull/2424))
- interop: Http-app builds without --allow-panics ([#2460](https://github.com/amritk/nish/pull/2460))
- checker: CopyBytes and toFixed are caller contracts (std panics downstream S1) ([#2474](https://github.com/amritk/nish/pull/2474))
- cli: Std panics downstream S2 — cli-args declarations and reads ([#2491](https://github.com/amritk/nish/pull/2491))
- checker: List an array slice's range check as its callers' and hold a caller contract at each proven call ([#2492](https://github.com/amritk/nish/pull/2492))
- runtime: Gzip answers GZIP_ERR_WINDOW for a window outside its array ([#2451](https://github.com/amritk/nish/pull/2451))

### Performance

- runtime: Json-value bulk regrowth with one new Array, and the std/ audit for push-loop copies ([#2449](https://github.com/amritk/nish/pull/2449))

### Documentation

- plan: Add WP94, the move from LLVM 18 to LLVM 21 ([#2470](https://github.com/amritk/nish/pull/2470))
- plan: Add WP95, rewriting old code in the newer constructs, never slower ([#2487](https://github.com/amritk/nish/pull/2487))
- plan: Take WP95's feature set when work starts, not when it was planned ([#2488](https://github.com/amritk/nish/pull/2488))
- plans: Add WP96 and move the std panic plans to compile error first, then Result ([#2504](https://github.com/amritk/nish/pull/2504))
- self: Say that only a rise fails the instructions check ([#2506](https://github.com/amritk/nish/pull/2506))
- self: Name expected.panics and tests/run.js pins among std line moves ([#2516](https://github.com/amritk/nish/pull/2516))

### Tests

- runtime: Declare the nish-cmp moves of the WebTransport H3_INVALID guard ([#2461](https://github.com/amritk/nish/pull/2461))
- checker: Pin caller-proof exclusions for function values ([#2459](https://github.com/amritk/nish/pull/2459))
- self: Counted std rows that grow from empty after one new Array, and a check that every std module is counted ([#2462](https://github.com/amritk/nish/pull/2462))
- checker: Std panics downstream S3 — json, json-tokenizer and json-value ([#2472](https://github.com/amritk/nish/pull/2472))
- self: A downstream program's --emit-panics report holds no unproven std site ([#2510](https://github.com/amritk/nish/pull/2510))
- checker: Compare every compile-time fault answer with the compiled F ([#2523](https://github.com/amritk/nish/pull/2523))


## [0.50.0] - 2026-11-28

### Added

- checker: A module exports its C bindings ([#2355](https://github.com/amritk/nish/pull/2355))
- interop: Std/gpu/sys.ts binds the nish-gfx shim, with a clear-screen example ([#2333](https://github.com/amritk/nish/pull/2333))
- std: Check Http1Server caps once, with checked router and prefork twins ([#2370](https://github.com/amritk/nish/pull/2370))
- net: Read multipart/form-data bodies in nish/net/multipart ([#2353](https://github.com/amritk/nish/pull/2353))
- runtime: RSA-PSS CertificateVerify under an RSA certificate on the TLS and QUIC servers ([#2335](https://github.com/amritk/nish/pull/2335))
- runtime: Add tryFramebuffer and Framebuffer.tryResize beside the panicking API ([#2400](https://github.com/amritk/nish/pull/2400))
- checker: A std class owns its native handles, is exported, and closes with using ([#2397](https://github.com/amritk/nish/pull/2397))
- runtime: WP86 S1 — make the JSON helpers and the YAML loader and writer panic-free ([#2388](https://github.com/amritk/nish/pull/2388))
- checker: Window contracts forward from free functions, arrow consts and literal lengths ([#2403](https://github.com/amritk/nish/pull/2403))
- runtime: WP86 S2 — make std/yaml.ts panic-free ([#2441](https://github.com/amritk/nish/pull/2441))
- runtime: WebSocket on the nish/net/http-server façade's HTTP/1.1 listener ([#2381](https://github.com/amritk/nish/pull/2381))

### Fixed

- runtime: Let bench/http1-parse run again and time /json interleaved against another tree ([#2382](https://github.com/amritk/nish/pull/2382))
- runtime: Prove the slice in term's termBytesText ([#2390](https://github.com/amritk/nish/pull/2390))
- checker: WP91 S3 — json, text, temporal, sqlite and sync ([#2387](https://github.com/amritk/nish/pull/2387))
- interop: Add, multi and arrays build without --allow-panics ([#2393](https://github.com/amritk/nish/pull/2393))
- checker: Prove index sites into module storage ([#2391](https://github.com/amritk/nish/pull/2391))
- interop: Wasm-arena builds without --allow-panics ([#2404](https://github.com/amritk/nish/pull/2404))
- runtime: Std/net TLS, QUIC, PostgreSQL and DNS without cast wraps ([#2389](https://github.com/amritk/nish/pull/2389))
- runtime: WP91 S4 — std/net HTTP, HPACK, URL and the server stack ([#2377](https://github.com/amritk/nish/pull/2377))
- runtime: WP91 S6 — std/crypto ([#2392](https://github.com/amritk/nish/pull/2392))
- runtime: HttpHandler builds its body decoder through a checked limit and copies through tryCopyBytes ([#2402](https://github.com/amritk/nish/pull/2402))
- std: The byte getters check their window through one guard callers can prove ([#2443](https://github.com/amritk/nish/pull/2443))
- checker: A caller's proof discharges a std callee's contract panic ([#2407](https://github.com/amritk/nish/pull/2407))
- net: Prove or remove the std panic sites relay reaches ([#2396](https://github.com/amritk/nish/pull/2396))

### Changed

- checker: WP91 S2 — std/regex.ts ([#2375](https://github.com/amritk/nish/pull/2375))
- self: WP91 S1 — compress, src/ and examples, and one check for every file ([#2374](https://github.com/amritk/nish/pull/2374))

### Documentation

- plans: Split WP80 S6's remainder into S7 (std/bytes windows) and S8 (checked HTTP/1 config) ([#2358](https://github.com/amritk/nish/pull/2358))
- guide: Write examples strict, keeping --allow-panics only for std code and shown panics ([#2383](https://github.com/amritk/nish/pull/2383))
- runtime: Finish the http-lean-get record with component ns and serving bytes against RSS ([#2376](https://github.com/amritk/nish/pull/2376))
- runtime: Record a parked flag in Http1Connection's hot block as no gain, and a slot-indexed block as not built ([#2394](https://github.com/amritk/nish/pull/2394))
- plan: Add WP93, stored callbacks for signals ([#2416](https://github.com/amritk/nish/pull/2416))
- plans: Plan WP92 std/ui state management and the WP89 idle mode ([#2423](https://github.com/amritk/nish/pull/2423))
- plans: Add the WP92 widget library stages S6 to S16 ([#2439](https://github.com/amritk/nish/pull/2439))
- A std resource owns its native handle and closes with using ([#2425](https://github.com/amritk/nish/pull/2425))
- guide: Name the std files each example's panic opt-out reaches, and check them ([#2447](https://github.com/amritk/nish/pull/2447))
- guide: Name the std files each panic opt-out now reaches ([#2456](https://github.com/amritk/nish/pull/2456))
- self: Require a provoking check for each new std error path ([#2455](https://github.com/amritk/nish/pull/2455))

### Tests

- spec: Add the RSASSA-PSS SHA-256 vector spec for nish/crypto/rsa-sign ([#2371](https://github.com/amritk/nish/pull/2371))
- runtime: Split syscall-cost's kernel time in one run and measure the QUICKACK alternatives ([#2378](https://github.com/amritk/nish/pull/2378))
- runtime: Count the pipeline's no-spin waits from once its seats have parked ([#2442](https://github.com/amritk/nish/pull/2442))
- self: Explicit baseline raises in bench/instructions.json ([#2444](https://github.com/amritk/nish/pull/2444))

### Build

- deps-dev: Bump biome, knip and @types/node, and TypeScript to 6.0 ([#2446](https://github.com/amritk/nish/pull/2446))

### CI

- Refuse a new u32-cast wrap and spell intended wraps with nish:unsafe ([#2367](https://github.com/amritk/nish/pull/2367))
- Give a runner that boots with no Ubuntu apt source one ([#2384](https://github.com/amritk/nish/pull/2384))
- Scan the workflows with CodeQL, and keep pinned actions current with Dependabot ([#2395](https://github.com/amritk/nish/pull/2395))
- Replay unchanged tests/link programs, and defer other platforms' jobs and interop, on pull requests ([#2408](https://github.com/amritk/nish/pull/2408))
- Decide the plans-only skip inside each test shard instead of waiting on scope ([#2427](https://github.com/amritk/nish/pull/2427))
- Bump the actions group across 1 directory with 11 updates ([#2426](https://github.com/amritk/nish/pull/2426))
- WP91 S7 — refuse every cast wrap, with no baseline ([#2445](https://github.com/amritk/nish/pull/2445))
- self: Compare instruction baselines against the merge-base ([#2448](https://github.com/amritk/nish/pull/2448))


## [0.49.1] - 2026-11-27

### Fixed

- checker: Build the histogram-atomic example without --allow-panics ([#2350](https://github.com/amritk/nish/pull/2350))

### CI

- Refuse an RFC a std/ module cites with no vector spec ([#2339](https://github.com/amritk/nish/pull/2339))


## [0.49.0] - 2026-11-26

### Added

- Hold HttpArena's connections-1m fleet in bench/httparena (WP71 S2g) ([#2336](https://github.com/amritk/nish/pull/2336))
- checker: Prove a checked string NUL-free at an ffi call ([#2340](https://github.com/amritk/nish/pull/2340))
- interop: WP39 G7 — take an h2c peer by its preface on an opted-in HTTP/1.1 listener ([#2337](https://github.com/amritk/nish/pull/2337))

### Performance

- sqlite: A commit after a B-tree split truncates the page cache past the database's end, not its whole hash table ([#2347](https://github.com/amritk/nish/pull/2347))

### Documentation

- Plan WP90, a web-frameworks benchmark entry and the multipart reader it needs ([#2348](https://github.com/amritk/nish/pull/2348))
- Set visited links further from the link colour and link the Roadmap issue from the README ([#2349](https://github.com/amritk/nish/pull/2349))

### CI

- Reuse the Release PR's green run for the release, and scope and split slow jobs ([#2342](https://github.com/amritk/nish/pull/2342))


## [0.48.0] - 2026-11-26

### Added

- runtime: WP89 S3 — the C shim, the link wiring, the fetch script and the CI lane ([#2295](https://github.com/amritk/nish/pull/2295))
- Add the HttpArena entry in bench/httparena (WP71 S1) ([#2329](https://github.com/amritk/nish/pull/2329))
- interop: WP39 G7 — HTTP/1.1 over TLS on the nish/net/http-server façade ([#2332](https://github.com/amritk/nish/pull/2332))
- checker: Record a window contract's check at its callers ([#2321](https://github.com/amritk/nish/pull/2321))
- net: NET_LISTEN_RING_WIDE rings of up to 65,536 slots, and a busy ring set sleeps in its first ring ([#2338](https://github.com/amritk/nish/pull/2338))

### Fixed

- runtime: WP85 S4 — game-starter without --allow-panics, raster trails draw again, the guide catches up ([#2319](https://github.com/amritk/nish/pull/2319))
- runtime: Check deflate's sums instead of wrapping them ([#2320](https://github.com/amritk/nish/pull/2320))
- interop: HttpHandler holds a length-finished stream's pipelined request until its end ([#2327](https://github.com/amritk/nish/pull/2327))

### Documentation

- net: WP39 H1 — repeated Date fields and the HTTP/2 and HTTP/3 cost of the Date header ([#2326](https://github.com/amritk/nish/pull/2326))
- Refresh WP71 to HttpArena's 21 scored profiles and split RSA server signing out of WP34 ([#2315](https://github.com/amritk/nish/pull/2315))

### Tests

- runtime: WP85 S5 — tests for four rewritten std/term.ts input paths ([#2318](https://github.com/amritk/nish/pull/2318))
- runtime: Make bench/http1-conn --base build pre-netWrite2 bases and re-measure idle memory and codec cost ([#2325](https://github.com/amritk/nish/pull/2325))
- runtime: The http-server façade on io_uring slots, held and measured at HttpArena's latency shape ([#2330](https://github.com/amritk/nish/pull/2330))


## [0.47.0] - 2026-11-25

### Added

- checker: WP89 S2 — numeric typed arrays as buffers a declared C function borrows ([#2293](https://github.com/amritk/nish/pull/2293))
- runtime: Make std/temporal.ts panic-free but for a kept panic and a slice ([#2282](https://github.com/amritk/nish/pull/2282))
- checker: WP89 S6 — a module file chosen by target ([#2299](https://github.com/amritk/nish/pull/2299))
- runtime: Make the remaining std modules panic-free ([#2301](https://github.com/amritk/nish/pull/2301))
- checker: Prove new Array lengths and slice ranges the code has checked ([#2303](https://github.com/amritk/nish/pull/2303))
- checker: Prove [start, end) slice windows the code has checked ([#2305](https://github.com/amritk/nish/pull/2305))
- checker: Prove atomic element indexes the code has checked ([#2306](https://github.com/amritk/nish/pull/2306))
- runtime: Ring re-entries bounded, Ubuntu 6.8 buffer rings, Cursor.record and RowRecord, jsonPutString and Http1Server.tick ([#2307](https://github.com/amritk/nish/pull/2307))

### Fixed

- runtime: WP85 S1 — host, raster and synth panic-free ([#2269](https://github.com/amritk/nish/pull/2269))
- runtime: WP85 S2 — term-pixels, term-io, term-rate and term-probe panic-free ([#2272](https://github.com/amritk/nish/pull/2272))
- runtime: Make std/term.ts panic-free but for one slice ([#2273](https://github.com/amritk/nish/pull/2273))
- runtime: WP80 S6 read windows the prover reads, fallen bench counts and example opt-outs ([#2294](https://github.com/amritk/nish/pull/2294))
- runtime: WP83 S5 — prove, remove or record the 88 cipher sites S2 left ([#2302](https://github.com/amritk/nish/pull/2302))

### Performance

- runtime: PollWaitBatch sleeps its window out in slices and pumps once ([#2278](https://github.com/amritk/nish/pull/2278))

### Documentation

- WP89 S1 — the design note, the shim's ABI and the pinned toolchain ([#2284](https://github.com/amritk/nish/pull/2284))
- self: Add WP83 S5 for the 88 cipher panic sites S2 left ([#2287](https://github.com/amritk/nish/pull/2287))
- plan: Add WP84 S3 checked sums and S4 guide wording ([#2288](https://github.com/amritk/nish/pull/2288))
- guide: Say gzip keeps only contract panics and when compressBound answers -1 ([#2308](https://github.com/amritk/nish/pull/2308))


## [0.46.0] - 2026-11-24

### Added

- runtime: PollWaitBatch and the direct ring wait for ring-only loops ([#2256](https://github.com/amritk/nish/pull/2256))

### Performance

- runtime: A nish/sqlite cursor call looks its handle up once ([#2255](https://github.com/amritk/nish/pull/2255))
- runtime: Coalesce a ring slot's queued sends into one SEND, from a per-ring buffer pool ([#2252](https://github.com/amritk/nish/pull/2252))
- runtime: Integer index seeks reuse one key, and Cursor.countRange counts an index's keys in one walk ([#2257](https://github.com/amritk/nish/pull/2257))
- runtime: Cursor.readRow decodes the columns selectRow chose in one call ([#2259](https://github.com/amritk/nish/pull/2259))
- runtime: Batched ring waits on HttpHandler, measured on bench/handler-ring ([#2261](https://github.com/amritk/nish/pull/2261))
- runtime: Send large ring writes from pool buffers, print ring stats, attribute the PSS rise ([#2271](https://github.com/amritk/nish/pull/2271))

### Documentation

- plan: Add WP89, GPU graphics and a 2D game layer in std/ ([#2246](https://github.com/amritk/nish/pull/2246))
- guide: Link the language reference on the docs site, not GitHub ([#2254](https://github.com/amritk/nish/pull/2254))
- runtime: SQLite's unix-excl VFS is opt-in through openDatabase's URI route ([#2253](https://github.com/amritk/nish/pull/2253))
- bench: Ring sends per response, packets per response and CPU at 18k and 96k ([#2251](https://github.com/amritk/nish/pull/2251))
- self: Every property a security row states has its own failing check ([#2264](https://github.com/amritk/nish/pull/2264))
- CLAUDE.md names the bench goldens and the sqlite adapter's size check ([#2265](https://github.com/amritk/nish/pull/2265))
- Pin the runtime budget to a runtime change and BENCHMARKS commits to main ([#2266](https://github.com/amritk/nish/pull/2266))
- plan: Reopen WP38 with fast-math, simd128, v4 and recipe stages ([#2234](https://github.com/amritk/nish/pull/2234))

### Tests

- runtime: Derive the per-target runtime layout asserts from ARENA_TYPE and ARRAY_TYPE ([#2258](https://github.com/amritk/nish/pull/2258))


## [0.45.1] - 2026-11-24

### Fixed

- runtime: Prove deflate and inflate's panic sites ([#2217](https://github.com/amritk/nish/pull/2217))

### Documentation

- plan: File the router prover performance plan ([#2227](https://github.com/amritk/nish/pull/2227))
- guide: Space code blocks inside steps and details ([#2228](https://github.com/amritk/nish/pull/2228))

### CI

- release: Grant ci-gate's statuses: write to the release run ([#2229](https://github.com/amritk/nish/pull/2229))


## [0.45.0] - 2026-11-23

### Added

- net: Add nish/net/protobuf, protobuf's wire format, with its security record ([#2106](https://github.com/amritk/nish/pull/2106))
- runtime: Trailers on the nish/net/http-server façade's HTTP/2 answers ([#2110](https://github.com/amritk/nish/pull/2110))
- runtime: Add nish/net/grpc, unary gRPC calls on the HTTP/2 listeners, with its security record (WP72 S3) ([#2117](https://github.com/amritk/nish/pull/2117))
- checker: Lend(x) reads a spawner's object in place (design B) ([#2118](https://github.com/amritk/nish/pull/2118))
- runtime: Answer Accept-Encoding: deflate with a zlib body ([#2127](https://github.com/amritk/nish/pull/2127))
- checker: A mulHigh builtin for the 64×64→128 high product ([#1808](https://github.com/amritk/nish/pull/1808))
- net: WP43 S5 — middleware, steps that run before and after route bodies ([#2165](https://github.com/amritk/nish/pull/2165))
- cli: Nish proto writes message classes from a .proto file (WP72 S5) ([`60cdbc1`](https://github.com/amritk/nish/commit/60cdbc1))
- runtime: Serve static files with MIME types, ETag, Range and traversal refused ([#2166](https://github.com/amritk/nish/pull/2166))
- net: Streaming request bodies on the façade's HTTP/2 listeners (WP72 S6a) ([#2167](https://github.com/amritk/nish/pull/2167))
- runtime: Decode request bodies under a decompression-bomb limit ([#2169](https://github.com/amritk/nish/pull/2169))
- net: Streaming gRPC calls on the façade's HTTP/2 listeners (WP72 S6) ([#2170](https://github.com/amritk/nish/pull/2170))

### Fixed

- runtime: Make std/ panic-free for strict modules ([#2103](https://github.com/amritk/nish/pull/2103))
- runtime: Make json-typed, cli-args, cli-flags and cli panic-free (WP80 S1) ([#2186](https://github.com/amritk/nish/pull/2186))
- runtime: Make the std/net QUIC wire layer panic-free ([#2189](https://github.com/amritk/nish/pull/2189))
- crypto: WP83 S1 — hashes, MACs and key derivation ([#2182](https://github.com/amritk/nish/pull/2182))
- runtime: Std/ panic-free for strict modules: std/sync, bytes, buffer-pool and prefork ([#2183](https://github.com/amritk/nish/pull/2183))
- runtime: Make the std/net TLS codec and record layer panic-free ([#2192](https://github.com/amritk/nish/pull/2192))
- runtime: Make the std/net TLS, fetch and outbound client side panic-free ([#2190](https://github.com/amritk/nish/pull/2190))
- runtime: Make the std/net QUIC engine and relay panic-free ([#2194](https://github.com/amritk/nish/pull/2194))
- runtime: WP81 S1 — postgres-carrier and postgres-async panic-free ([#2178](https://github.com/amritk/nish/pull/2178))
- runtime: Make the std/net HTTP/3 stack panic-free ([#2196](https://github.com/amritk/nish/pull/2196))
- runtime: Make the HTTP/1 wire layer panic-free (WP80 S3) ([#2193](https://github.com/amritk/nish/pull/2193))
- self: Match nish-cmp's changelog words as the generator renders them ([#2201](https://github.com/amritk/nish/pull/2201))
- runtime: Make the std/net HTTP/2 stack and HPACK panic-free ([#2199](https://github.com/amritk/nish/pull/2199))
- runtime: Make the HTTP/1 server panic-free (WP80 S4) ([#2187](https://github.com/amritk/nish/pull/2187))
- runtime: Make handler, serve and static panic-free for http-app (WP80 S5) ([#2198](https://github.com/amritk/nish/pull/2198))
- runtime: WP83 S2 — ciphers, curves, signatures and password hashing ([#2184](https://github.com/amritk/nish/pull/2184))
- runtime: WP83 S3 — P-256, P-384, RSA and JWT ([#2188](https://github.com/amritk/nish/pull/2188))
- runtime: Make std/net/router.ts panic-free (WP80 S6) ([#2210](https://github.com/amritk/nish/pull/2210))
- runtime: Bound the DNS query deadline and record what WP82 S9 leaves (WP82 S9) ([#2211](https://github.com/amritk/nish/pull/2211))
- runtime: WP83 S4 — X.509 and the PKI ([#2185](https://github.com/amritk/nish/pull/2185))
- runtime: Make WebTransport, WebSocket, gRPC and OIDC panic-free (WP82 S8) ([#2212](https://github.com/amritk/nish/pull/2212))
- runtime: WP81 S2 — postgres panic-free ([#2200](https://github.com/amritk/nish/pull/2200))
- runtime: Make checksum, zlib and gzip panic-free ([#2216](https://github.com/amritk/nish/pull/2216))

### Performance

- runtime: Read emit-ts strings without re-encoding them per byte ([#2108](https://github.com/amritk/nish/pull/2108))
- codegen: Inline integer conversions under --emit-ts ([#2121](https://github.com/amritk/nish/pull/2121))
- runtime: Count std/net instructions and extend std/ panic-free for strict modules to DNS ([#2181](https://github.com/amritk/nish/pull/2181))

### Documentation

- Record the cookbook regen check and nish-cmp --no-sidecars for wasm32 in CLAUDE.md ([#1752](https://github.com/amritk/nish/pull/1752))
- Plan WP74 to WP79, the std and toolchain gaps a generated API CLI meets ([#2098](https://github.com/amritk/nish/pull/2098))
- Check a record's cited checks and figures against their source before the PR ([#1719](https://github.com/amritk/nish/pull/1719))
- guide: Find the Threads page for multithreading searches and wrap code headings on phones ([#2173](https://github.com/amritk/nish/pull/2173))
- Require a test for every bound a security record lists ([#2175](https://github.com/amritk/nish/pull/2175))
- Replace the vibe-coded badge with a built-with-Claude badge ([#2191](https://github.com/amritk/nish/pull/2191))
- plan: Bring the refined WP72 plan to main ([#2195](https://github.com/amritk/nish/pull/2195))

### Tests

- std: Pin vector 0.6.0 and regenerate the spec tests ([#2109](https://github.com/amritk/nish/pull/2109))
- std: Cover the HMAC and HKDF Secret exports in their RFC contracts ([#2112](https://github.com/amritk/nish/pull/2112))
- std: State the PBKDF2 and SCRAM laws and record why their vectors keep commands ([#2113](https://github.com/amritk/nish/pull/2113))
- std: Record why the RFC 8439 quarter-round positions stay uncited ([#2111](https://github.com/amritk/nish/pull/2111))
- std: Specify base64 and base64url from RFC 4648 ([#2114](https://github.com/amritk/nish/pull/2114))
- std: Specify P-256 ECDSA signing from RFC 6979 ([#2116](https://github.com/amritk/nish/pull/2116))
- std: Specify SHA-1 and SHA-2 from RFC 6234 ([#2115](https://github.com/amritk/nish/pull/2115))
- self: Std/ panic ratchet, kept-panic rule and caller-proven spawn slots ([#2164](https://github.com/amritk/nish/pull/2164))
- self: Match the panic ratchet's nish-cmp declarations to its release note ([#2174](https://github.com/amritk/nish/pull/2174))
- runtime: Pin the date in net_handler_steps' warm arena rounds ([#2197](https://github.com/amritk/nish/pull/2197))
- Refuse a new inline function program in the test harnesses ([#2215](https://github.com/amritk/nish/pull/2215))

### CI

- Delete the Release PR's runs that wait for approval ([#2099](https://github.com/amritk/nish/pull/2099))
- Report the dispatched CI gate as a ci-gate commit status ([#2101](https://github.com/amritk/nish/pull/2101))
- interop: Call the gRPC server with pinned grpcurl and ghz over TLS and h2c (WP72 S4) ([#2119](https://github.com/amritk/nish/pull/2119))

### Internal

- Name break-web's build as a --help input, and refresh apt before the compiler-rt install ([#1806](https://github.com/amritk/nish/pull/1806))


## [0.44.0] - 2026-11-21

### Breaking changes

- cli: Hold the root package to no panic by default; --allow-panics relaxes it ([#2004](https://github.com/amritk/nish/pull/2004))

### Added

- cli: Profile-guided builds with nish --link --pgo-generate and --pgo-use ([#1764](https://github.com/amritk/nish/pull/1764))
- runtime: Read SQLite tables and indexes through B-tree cursors ([#1771](https://github.com/amritk/nish/pull/1771))
- checker: Accept optional chaining and nullish coalescing under --compat ([#1770](https://github.com/amritk/nish/pull/1770))
- codegen: Accept string switch and for...of over a string under --compat ([#1788](https://github.com/amritk/nish/pull/1788))
- checker: Accept optional parameters, non-constant defaults and overload signatures under --compat ([#1789](https://github.com/amritk/nish/pull/1789))
- cli: A package links a C library or its own C sources ([#1796](https://github.com/amritk/nish/pull/1796))
- checker: Opaque declare classes C can return ([#1795](https://github.com/amritk/nish/pull/1795))
- checker: Pair a C buffer with its count by name, at any unsigned width ([#1794](https://github.com/amritk/nish/pull/1794))
- checker: Fixed-length array fields in a declare class ([#1803](https://github.com/amritk/nish/pull/1803))
- cli: Nish c-import writes a Nish module from a C header ([#1798](https://github.com/amritk/nish/pull/1798))
- cli: Nish c-import emits opaque classes, array fields and named buffer pairs ([#1810](https://github.com/amritk/nish/pull/1810))
- interop: A compact class crosses --emit-header as an opaque handle (WP48 stage 2c) ([#1781](https://github.com/amritk/nish/pull/1781))
- checker: Two modules may each keep a private function or generic of one name ([#1812](https://github.com/amritk/nish/pull/1812))
- runtime: Add nish/crypto/scram and move the Postgres SCRAM arithmetic onto it ([#1814](https://github.com/amritk/nish/pull/1814))
- codegen: Give a compact class's links their own TBAA node, debug type and debugger printers ([#1782](https://github.com/amritk/nish/pull/1782))
- codegen: The compiler picks compact classes, with implements Wide and --compact off ([#1786](https://github.com/amritk/nish/pull/1786))
- checker: Allow [] and new expressions as class field initializers ([#1829](https://github.com/amritk/nish/pull/1829))
- cli: Add --allow-panics and pass it wherever the repository builds a program that may panic ([#1848](https://github.com/amritk/nish/pull/1848))
- checker: Read named constants, masks, charCodeAt and down-counting loops in the panic prover ([#1999](https://github.com/amritk/nish/pull/1999))

### Fixed

- net: Make the pipelined pool's seats-freed-together check deterministic ([#1766](https://github.com/amritk/nish/pull/1766))
- ci: Say in ci-scope's why= whether any lane is off ([#1815](https://github.com/amritk/nish/pull/1815))
- checker: Record a guarded nish:simd access as a proven panic site ([#1784](https://github.com/amritk/nish/pull/1784))
- checker: Name the template-literal spelling when a number's toString is called ([#1824](https://github.com/amritk/nish/pull/1824))
- runtime: Ring-in-place bench validation, its deadline claims, and single-process ring pins ([#1831](https://github.com/amritk/nish/pull/1831))
- codegen: Lay a Result's pointer payload out in 4 bytes on wasm32 ([#1757](https://github.com/amritk/nish/pull/1757))
- examples: Make the examples panic-free under --deny-panics ([#1989](https://github.com/amritk/nish/pull/1989))
- ci: Honour strict link programs in the Nish runner, and push the Release PR with RELEASE_PR_TOKEN ([#2067](https://github.com/amritk/nish/pull/2067))

### Performance

- ci: Check each golden case's IR on one shard and time crypto-bench on main only ([#1792](https://github.com/amritk/nish/pull/1792))
- ci: Rebalance the test shards around what is left ([#1797](https://github.com/amritk/nish/pull/1797))
- docs: Paint the landing page's hero from the server's HTML ([#1799](https://github.com/amritk/nish/pull/1799))
- interop: Read short Postgres int columns without the overflow test ([#1800](https://github.com/amritk/nish/pull/1800))
- runtime: Cache checked cursor shapes and keep read-transaction statements prepared ([#1801](https://github.com/amritk/nish/pull/1801))
- runtime: Measure the feed through cursors against SQL ([#1787](https://github.com/amritk/nish/pull/1787))
- bench: Measure PGO and the CPU level on the SQLite feed workload ([#1832](https://github.com/amritk/nish/pull/1832))
- runtime: Lend Http1Server connections only to busy slots ([#1785](https://github.com/amritk/nish/pull/1785))
- runtime: Split lines in std/text sixteen positions at a time ([#1834](https://github.com/amritk/nish/pull/1834))

### Changed

- checker: Give each struct a symbol separate from its source name ([#1840](https://github.com/amritk/nish/pull/1840))

### Documentation

- Write code examples as arrow functions and hide the nish:ok test markers from the site ([#1753](https://github.com/amritk/nish/pull/1753))
- interop: Propose WP66, C libraries from their headers ([#1759](https://github.com/amritk/nish/pull/1759))
- self: Pin std/ line moves and nish:simd panic proofs in CLAUDE.md ([#1754](https://github.com/amritk/nish/pull/1754))
- bench: Measure where a minimal HTTP/1.1 GET spends its instructions and bytes ([#1765](https://github.com/amritk/nish/pull/1765))
- Plan WP67, keeping every cause in an error chain ([#1774](https://github.com/amritk/nish/pull/1774))
- Sell Nish's speed in search results and serve a 48px favicon ([#1790](https://github.com/amritk/nish/pull/1790))
- Add a Leaderboards page with the multicore server challenge result ([#1802](https://github.com/amritk/nish/pull/1802))
- roadmap: Settle WP57 S2 as keep refusing and split S3 into stages ([#1816](https://github.com/amritk/nish/pull/1816))
- roadmap: Tick WP39's and WP43's built stages and move finished packages to Landed ([#1819](https://github.com/amritk/nish/pull/1819))
- ForEach on arrays and sets, NL9019's scope, string-enum and stale security lines ([#1825](https://github.com/amritk/nish/pull/1825))
- Tick WP39's merged stages, mark wp60's in-band cells, and fix stale bench lines ([#1828](https://github.com/amritk/nish/pull/1828))
- self: Propose WP68, shared libraries layered like atomic design ([#1779](https://github.com/amritk/nish/pull/1779))
- codegen: Say what the compact rule picks in the tree benches and the memory guide (WP48 stage 4) ([#1844](https://github.com/amritk/nish/pull/1844))
- interop: NL4020 also reaches the methods of an exported class ([#1845](https://github.com/amritk/nish/pull/1845))
- Say that CI's lint job runs more than npm run lint ([#1841](https://github.com/amritk/nish/pull/1841))
- Recheck diagnostic codes and roadmap counts after syncing main ([#1842](https://github.com/amritk/nish/pull/1842))
- Track the open roadmap as issues, specified by plan files, with the workflow skills vendored ([#1998](https://github.com/amritk/nish/pull/1998))
- Plan #2000 and the leftovers of five finished feature runs ([#2003](https://github.com/amritk/nish/pull/2003))
- Require a bench side to be the code it names ([#1807](https://github.com/amritk/nish/pull/1807))
- Plan WP71 to WP73 for HttpArena, and retire the TechEmpower submission ([#1809](https://github.com/amritk/nish/pull/1809))
- Plan WP39 G7's TLS, WebSocket and h2c-by-preface on the façade, retire the TechEmpower submission ([#2058](https://github.com/amritk/nish/pull/2058))
- self: Propose WP69 and WP70, what a Spectral-compatible linter needs from std ([#1805](https://github.com/amritk/nish/pull/1805))
- Plan WP43's static-file needs from WP71, br responses and middleware ([#2060](https://github.com/amritk/nish/pull/2060))
- plans: File the overload and Postgres write-order plans, and fix four plan-issue drifts ([#2063](https://github.com/amritk/nish/pull/2063))
- plans: File the overload-queue and Postgres write-order plans ([#2064](https://github.com/amritk/nish/pull/2064))
- Regenerate break-web on a --help change, and back every-site sweeps with a check ([#2066](https://github.com/amritk/nish/pull/2066))
- Require exit DECLARED entries and an old-rule grep when a refusal flips ([#1839](https://github.com/amritk/nish/pull/1839))

### Tests

- Link a wasm32 link case natively in the Nish runner too ([#1768](https://github.com/amritk/nish/pull/1768))
- cli: Pin that --cpu reaches the SQLite unit, and record why --cpu native is refused ([#1783](https://github.com/amritk/nish/pull/1783))
- interop: Pin the N-API refusals of compact classes, and say which code appears when ([#1823](https://github.com/amritk/nish/pull/1823))
- Pin constant tables, the recursion loop's panics, and the long-path cleanup ([#1826](https://github.com/amritk/nish/pull/1826))

### CI

- Cancel a main run once the next merge lands, pinning release merges and re-runs ([#1772](https://github.com/amritk/nish/pull/1772))
- cli: Keep each test shard's results in the step summary ([#2005](https://github.com/amritk/nish/pull/2005))
- Start the Release PR's checks by dispatch, with no token ([#2068](https://github.com/amritk/nish/pull/2068))
- Refit the test shard costs and cancel superseded Release PR runs ([#2069](https://github.com/amritk/nish/pull/2069))

### Internal

- Plan WP41's open stages and PR 1808's two follow-ups ([#2059](https://github.com/amritk/nish/pull/2059))


## [0.43.0] - 2026-11-18

### Added

- runtime: Echo ECN counts in the QUIC server's ACKs ([#1711](https://github.com/amritk/nish/pull/1711))
- bench: Measure Nish's crypto against OpenSSL, Go, Rust and Node, portable and with assembly ([#1716](https://github.com/amritk/nish/pull/1716))
- runtime: Give netShutdown and netMss a slot path ([#1715](https://github.com/amritk/nish/pull/1715))
- runtime: Carve the arena from a reserved range when a program has a compact class ([#1707](https://github.com/amritk/nish/pull/1707))
- cli: Report which classes the compact-class rule picks, with --explain-layout ([#1736](https://github.com/amritk/nish/pull/1736))
- codegen: Lay out an implements Compact class's links as 32-bit offsets ([#1744](https://github.com/amritk/nish/pull/1744))
- checker: Report generic class instantiations in --explain-layout ([#1756](https://github.com/amritk/nish/pull/1756))

### Fixed

- runtime: Free an idle ring slot's receive queue ([#1712](https://github.com/amritk/nish/pull/1712))
- runtime: Accept a WebSocket without leaving bytes in the arena ([#1714](https://github.com/amritk/nish/pull/1714))
- runtime: Raise strbuild and map-proto-ordered-fp32 instruction baselines ([#1738](https://github.com/amritk/nish/pull/1738))
- codegen: Lay out a class pointer field in 4 bytes on wasm32 ([#1740](https://github.com/amritk/nish/pull/1740))
- codegen: Widen narrow C arguments and results with zeroext ([#1758](https://github.com/amritk/nish/pull/1758))

### Performance

- runtime: Grow arrays in place; Copy a push loop over an array range in one memcpy ([`c391e09`](https://github.com/amritk/nish/commit/c391e09))
- codegen: Test a counted loop's x + i for overflow once, before the loop ([#1710](https://github.com/amritk/nish/pull/1710))
- ci: Link the compiler under test once per compiler input ([#1735](https://github.com/amritk/nish/pull/1735))
- self: Split the test runner's lines sixteen positions at a time with nish:simd, and add simd variants checked against scalar ([#1713](https://github.com/amritk/nish/pull/1713))
- ci: Deal the test shards by today's costs ([#1739](https://github.com/amritk/nish/pull/1739))
- ci: Run the side jobs only when their inputs change, behind one gate ([#1746](https://github.com/amritk/nish/pull/1746))

### Documentation

- site: Give every page a canonical link, its own titles and a theme-color ([`1fe3ce5`](https://github.com/amritk/nish/commit/1fe3ce5))
- runtime: Record the ring's p99 as a queue on one core, and measure 300,000 connections ([#1717](https://github.com/amritk/nish/pull/1717))
- runtime: Correct the ring slot's netShutdown and netMss answers and the io_uring counts ([#1730](https://github.com/amritk/nish/pull/1730))
- self: Pin benchmark-table provenance and stale-pointer greps in CLAUDE.md ([#1729](https://github.com/amritk/nish/pull/1729))
- Hold a CI lane's read set to what its commands read ([#1751](https://github.com/amritk/nish/pull/1751))

### Tests

- self: Give net_relay_f64 its own scratch directory ([#1704](https://github.com/amritk/nish/pull/1704))
- spec: Hold the crypto specs to vector 0.4.0's rows instead of transcribed properties ([#1702](https://github.com/amritk/nish/pull/1702))
- spec: Move to vector 0.5.0 ([#1703](https://github.com/amritk/nish/pull/1703))
- codegen: Fail the fnref peak checks only on growth ([#1709](https://github.com/amritk/nish/pull/1709))
- Rewrite the reject_* golden cases to arrow declarations ([#1725](https://github.com/amritk/nish/pull/1725))
- Rewrite the link programs and wording cases to arrow declarations ([#1726](https://github.com/amritk/nish/pull/1726))
- Rewrite the differential corpus and the remaining fixtures to arrow declarations ([#1737](https://github.com/amritk/nish/pull/1737))
- Rewrite the positive golden cases to arrow declarations ([#1723](https://github.com/amritk/nish/pull/1723))
- Refuse a new function definition in the test corpus ([#1741](https://github.com/amritk/nish/pull/1741))
- Spell #1736's inline Nish programs as arrows ([#1743](https://github.com/amritk/nish/pull/1743))
- Spell the last host-importing inline programs as arrows ([#1748](https://github.com/amritk/nish/pull/1748))

### CI

- Run each duplicated check once per push ([#1721](https://github.com/amritk/nish/pull/1721))
- Let knip know prlimit is a system tool ([#1742](https://github.com/amritk/nish/pull/1742))


## [0.42.0] - 2026-11-17

### Added

- cli: Link installed Nish packages' agent skills into .claude/skills ([#1654](https://github.com/amritk/nish/pull/1654))
- runtime: Http1Connection says when it is between requests ([#1655](https://github.com/amritk/nish/pull/1655))
- runtime: WP63 S2 — io_uring slot handles in nish:net ([#1658](https://github.com/amritk/nish/pull/1658))
- runtime: Add --debug-arena, which traps a stale arena reference ([#1676](https://github.com/amritk/nish/pull/1676))
- runtime: WP63 S3 — restricted io_uring rings under --sandbox ([#1679](https://github.com/amritk/nish/pull/1679))
- interop: WP63 S4 — HandlerLimits listen on io_uring rings, and the entry re-measured ([#1678](https://github.com/amritk/nish/pull/1678))
- runtime: Std/net/oidc — OpenID Connect discovery and a rotating JWKS key set ([`afeddde`](https://github.com/amritk/nish/commit/afeddde))

### Fixed

- cli: Stop the docs landing hero playing twice on a first load ([#1670](https://github.com/amritk/nish/pull/1670))
- cli: Link a package's agent skills only when the user accepts them ([#1669](https://github.com/amritk/nish/pull/1669))
- checker: NL9018 warns when a handler the loop calls drops a temporary ([#1675](https://github.com/amritk/nish/pull/1675))
- runtime: Keep each premade ring's number on its ring under --sandbox ([#1695](https://github.com/amritk/nish/pull/1695))

### Performance

- interop: Measure mmap_size and a shared cache on the five-process entry ([#1693](https://github.com/amritk/nish/pull/1693))

### Documentation

- Give the docs site a share card, page metadata and a clearer header ([#1672](https://github.com/amritk/nish/pull/1672))
- Draw one underline under the current header link ([#1685](https://github.com/amritk/nish/pull/1685))
- Keep release-note words in squash subjects, pin new diagnostics, and hold records to their code ([#1691](https://github.com/amritk/nish/pull/1691))
- roadmap: WP65 — the surface a lexer port asked for ([#1673](https://github.com/amritk/nish/pull/1673))
- Add an og:video share card recorded from the hero animation ([#1696](https://github.com/amritk/nish/pull/1696))
- roadmap: Propose WP48 again as 32-bit references for linked classes ([#1687](https://github.com/amritk/nish/pull/1687))
- Code that decides what a package may grant fails closed ([#1677](https://github.com/amritk/nish/pull/1677))

### Tests

- spec: Pin vector 0.2.1 and run the spec tests in CI ([#1659](https://github.com/amritk/nish/pull/1659))
- spec: Hold nish/crypto/chacha20poly1305 to RFC 8439 with a vector contract ([#1660](https://github.com/amritk/nish/pull/1660))
- spec: Hold nish/crypto/hkdf to RFC 5869 with a vector contract ([#1661](https://github.com/amritk/nish/pull/1661))
- spec: Hold nish/crypto/hmac to RFC 4231 with a vector contract ([#1663](https://github.com/amritk/nish/pull/1663))
- spec: Hold nish/crypto/ed25519 to RFC 8032 with a vector contract ([#1668](https://github.com/amritk/nish/pull/1668))
- spec: Hold nish/crypto/x25519 to RFC 7748 with a vector contract ([#1664](https://github.com/amritk/nish/pull/1664))
- spec: Move to vector 0.3.1, restore hex's 96 samples, print the staleness check ([#1681](https://github.com/amritk/nish/pull/1681))
- spec: Hold ChaCha20-Poly1305 to RFC 8439 Appendix A under vector 0.3.1 ([#1683](https://github.com/amritk/nish/pull/1683))
- spec: Add RFC 7748's iterated X25519 vectors under vector 0.3.1 ([#1682](https://github.com/amritk/nish/pull/1682))
- spec: Declare HMAC's and HKDF's untested exports as outOfScope under vector 0.3.1 ([#1688](https://github.com/amritk/nish/pull/1688))
- spec: Hold Ed25519's RFC 8032 signatures to vector rows under vector 0.3.1 ([#1684](https://github.com/amritk/nish/pull/1684))
- spec: Add RFC 8439 A.3's eleven Poly1305 vectors under vector 0.4.0 ([#1692](https://github.com/amritk/nish/pull/1692))

### Internal

- infra: Set custom domain to docs.nishlang.com ([#1662](https://github.com/amritk/nish/pull/1662))


## [0.41.0] - 2026-11-16

### Added

- cli: Compatibility mode's machinery with no feature — the allow-list, nish.compat and the dialect in the IR (WP28 C0) ([#1497](https://github.com/amritk/nish/pull/1497))
- runtime: WP63 S1 — the io_uring ring layer, with no surface ([#1649](https://github.com/amritk/nish/pull/1649))
- std: Nish/temporal, TC39 Temporal's dates, times, instants and durations (WP64 S1) ([#1650](https://github.com/amritk/nish/pull/1650))

### Fixed

- cli: Install.sh recognises its wrapper by its first two lines, so an arm or Apple-silicon compiler that names the marker is not overwritten ([#1645](https://github.com/amritk/nish/pull/1645))
- net: A prefork UDP group on port 0 never joins another reuseport group's port ([#1646](https://github.com/amritk/nish/pull/1646))

### Documentation

- runtime: Re-measure WP49 stage 6's gate after the resume build ([#1636](https://github.com/amritk/nish/pull/1636))
- WP28's spikes and C0 recorded in the note and the roadmap ([#1499](https://github.com/amritk/nish/pull/1499))
- runtime: WP63's note — io_uring direct descriptors for nish:net, measured go ([#1647](https://github.com/amritk/nish/pull/1647))


## [0.40.1] - 2026-11-15

### Fixed

- cli: Rebuild the docs site's break game when the release train bumps the version ([#1641](https://github.com/amritk/nish/pull/1641))
- cli: Rebuild the docs site's break game for 0.40.0 ([#1642](https://github.com/amritk/nish/pull/1642))


## [0.40.0] - 2026-11-15

### Added

- runtime: Add nish/page/frame, a framebuffer presenter and fixed-step loop ([#1512](https://github.com/amritk/nish/pull/1512))
- runtime: Add nish/input, a step input any host can fill ([#1506](https://github.com/amritk/nish/pull/1506))
- checker: A process.spawn grant that lets a program start helpers ([#1515](https://github.com/amritk/nish/pull/1515))
- net: An HTTP/3 server clock (H3-5) and WebTransport's rate-cap decision ([#1513](https://github.com/amritk/nish/pull/1513))
- runtime: Add nish/raster, nish/synth and nish/host/game for browser games ([#1526](https://github.com/amritk/nish/pull/1526))
- runtime: Close the HTTP, WebSocket, YAML and PKI attack paths and pin CI to Node 26 LTS ([#1532](https://github.com/amritk/nish/pull/1532))
- cli: An update notice and `nish upgrade` ([#1530](https://github.com/amritk/nish/pull/1530))
- runtime: Add nish/page/game, a one-call browser game harness, with a starter and a guide ([#1531](https://github.com/amritk/nish/pull/1531))
- codegen: Keep root storage's object graph alive between wasm export calls ([#1538](https://github.com/amritk/nish/pull/1538))
- interop: Let the docs hero terminal take a command ([#1533](https://github.com/amritk/nish/pull/1533))
- cli: Install.sh puts nish on PATH in the shell's startup file ([#1559](https://github.com/amritk/nish/pull/1559))
- checker: Warn when an unbounded loop keeps what each pass allocates (NL9018) ([#1555](https://github.com/amritk/nish/pull/1555))
- checker: Let a discriminated union be a generic's type argument ([#1566](https://github.com/amritk/nish/pull/1566))
- cli: Make the docs site's break game playable by touch ([#1567](https://github.com/amritk/nish/pull/1567))
- checker: Warn when a function keeps per-call memory no scope releases ([#1558](https://github.com/amritk/nish/pull/1558))
- net: CUBIC congestion control for QUIC (WP39 G5) ([#1495](https://github.com/amritk/nish/pull/1495))
- net: One handler for HTTP/1.1, 2 and 3 with Alt-Svc (WP39 G7) ([#1473](https://github.com/amritk/nish/pull/1473))
- checker: ForEach on arrays, Map and Set ([#1589](https://github.com/amritk/nish/pull/1589))
- threads: AtomicI32Array and AtomicI64Array, n atomics in one buffer ([#1598](https://github.com/amritk/nish/pull/1598))
- checker: Destructuring declarations over objects and arrays ([#1593](https://github.com/amritk/nish/pull/1593))
- checker: Add string enums, decoded and encoded by typed JSON ([#1627](https://github.com/amritk/nish/pull/1627))
- checker: Add module-level constant arrays of numeric literals ([#1638](https://github.com/amritk/nish/pull/1638))

### Fixed

- runtime: Reach what the AES kernels leave in vector registers (AEAD-4), and settle --cpu for the kernel path ([#1510](https://github.com/amritk/nish/pull/1510))
- net: A QUIC transfer survives a NAT rebind while one hole fills the stream buffer ([#1511](https://github.com/amritk/nish/pull/1511))
- codegen: ReadCString tests its pointer for NULL and panics with ffi-null ([#1507](https://github.com/amritk/nish/pull/1507))
- runtime: Raise the soft descriptor limit to the hard limit in nish:net ([#1548](https://github.com/amritk/nish/pull/1548))
- runtime: Finish a Content-Length response once its whole body is sent ([#1546](https://github.com/amritk/nish/pull/1546))
- codegen: A reassigned let no longer keeps its values in the arena ([#1553](https://github.com/amritk/nish/pull/1553))
- runtime: Bound the root-storage trace to the arena and the static data ([#1571](https://github.com/amritk/nish/pull/1571))
- cli: Drop internal work-package references from diagnostics and generated files ([#1572](https://github.com/amritk/nish/pull/1572))
- cli: Fit the docs site's break game to a phone and give it one menu ([#1594](https://github.com/amritk/nish/pull/1594))

### Performance

- crypto: P-256's cached table for G and a safegcd scalar inverse for verify (K5) ([#1516](https://github.com/amritk/nish/pull/1516))
- net: Answer static routes from an exact-path table ahead of the trie walk (WP49 stage 6) ([#1491](https://github.com/amritk/nish/pull/1491))
- crypto: P-256 field arithmetic on 64-bit limbs (K5), or the figures that decline it ([#1518](https://github.com/amritk/nish/pull/1518))
- checker: Enum narrowing builds an enum's members once ([#1520](https://github.com/amritk/nish/pull/1520))
- net: Shrink what an idle Http1Server connection holds ([#1552](https://github.com/amritk/nish/pull/1552))
- crypto: HmacSha256.digest allocates only the tag, and digestInto allocates nothing ([#1549](https://github.com/amritk/nish/pull/1549))
- interop: Load YAML into a JsonDocument about a fifth faster ([#1557](https://github.com/amritk/nish/pull/1557))
- runtime: Cheaper string runs past non-ASCII bytes ([#1588](https://github.com/amritk/nish/pull/1588))
- runtime: Parse a JSON number in one pass ([#1590](https://github.com/amritk/nish/pull/1590))
- codegen: Write a typed object's keys as one pre-escaped copy ([#1592](https://github.com/amritk/nish/pull/1592))
- runtime: Less fixed work per JSON token ([#1600](https://github.com/amritk/nish/pull/1600))
- net: Cut Router.match's instructions per request for every route kind ([#1596](https://github.com/amritk/nish/pull/1596))
- codegen: Emit self-recursive checked sums as a loop ([#1597](https://github.com/amritk/nish/pull/1597))
- net: Serve drives the HTTP/1 server directly instead of through HttpHandler (WP49 stage 6) ([#1601](https://github.com/amritk/nish/pull/1601))
- net: Cut serve's answer path and hold a request record only from parse to copy ([#1621](https://github.com/amritk/nish/pull/1621))
- codegen: Emit self-recursive checked-sum methods as a loop ([#1616](https://github.com/amritk/nish/pull/1616))
- codegen: Emit self-recursive checked i64 sums as a loop ([#1626](https://github.com/amritk/nish/pull/1626))
- codegen: Emit self-recursive checked sums with a per-step arena scope as a loop ([#1635](https://github.com/amritk/nish/pull/1635))

### Changed

- self: The AST node kinds become a NodeKind enum ([#1508](https://github.com/amritk/nish/pull/1508))

### Documentation

- benchmarks: Record the WP49 stage 6 gate after task recycling ([#1514](https://github.com/amritk/nish/pull/1514))
- runtime: Re-measure the explicit TFB entry against uWS and go-fasthttp after the codec work ([#1519](https://github.com/amritk/nish/pull/1519))
- Keep the docs site still under the pointer and stop its home page jumping on load ([#1529](https://github.com/amritk/nish/pull/1529))
- Write down the CI-runner rule for spawn checks and the c-symbols and NL9007 gates ([#1536](https://github.com/amritk/nish/pull/1536))
- WP34's roadmap page and design note match main ([#1522](https://github.com/amritk/nish/pull/1522))
- Plan WP56, generators whose memory stays flat ([#1561](https://github.com/amritk/nish/pull/1561))
- roadmap: Propose WP57, module-scoped names ([#1562](https://github.com/amritk/nish/pull/1562))
- Hold the hero terminal still while it is hovered or focused ([#1564](https://github.com/amritk/nish/pull/1564))
- Set inline code as a lightly tinted word, not a ringed chip ([#1569](https://github.com/amritk/nish/pull/1569))
- Clean up the docs for the public site ([#1570](https://github.com/amritk/nish/pull/1570))
- Run the hero once and leave the terminal's prompt waiting ([#1565](https://github.com/amritk/nish/pull/1565))
- Put WP34's phase two on its roadmap page ([#1527](https://github.com/amritk/nish/pull/1527))
- WP54, async on wasm with the page as the executor (design only) ([#1528](https://github.com/amritk/nish/pull/1528))
- Make the README a short tour and drop the owner wording ([#1578](https://github.com/amritk/nish/pull/1578))
- Add object graphs in an arena block to WP56 as S5 ([#1586](https://github.com/amritk/nish/pull/1586))
- roadmap: Propose WP59, the wasm arena in a second, unexported memory ([#1577](https://github.com/amritk/nish/pull/1577))
- cli: Document package.json and the capability lockfile from JSON Schemas ([#1599](https://github.com/amritk/nish/pull/1599))
- runtime: Record the JSON tokenizer result ([#1604](https://github.com/amritk/nish/pull/1604))
- checker: Design and measure dynamic dispatch over interfaces (WP60) ([#1587](https://github.com/amritk/nish/pull/1587))
- runtime: Re-measure WP49 stage 6's gate after the hand-off build ([#1608](https://github.com/amritk/nish/pull/1608))
- codegen: Record main's typed-serialize profile and re-measure #1592 ([#1615](https://github.com/amritk/nish/pull/1615))
- Say that a record type is always a declared name ([#1622](https://github.com/amritk/nish/pull/1622))
- checker: Propose WP61, typed JSON constraints and coercion in one pass ([#1623](https://github.com/amritk/nish/pull/1623))
- checker: Propose WP62, Nish classes from a JSON Schema ([#1625](https://github.com/amritk/nish/pull/1625))

### Tests

- Declare the IR that #1511's QuicConnection field moves ([#1521](https://github.com/amritk/nish/pull/1521))
- runtime: Print async_cancel's lines in an order no clock decides ([#1551](https://github.com/amritk/nish/pull/1551))
- runtime: Pin SQLite's sub-second lock-wait backoff in the default build ([#1545](https://github.com/amritk/nish/pull/1545))
- codegen: Pin every panicking acc_* case against --no-elision byte for byte ([#1614](https://github.com/amritk/nish/pull/1614))
- bench: Commit the tree-sum benchmark with a free-function and a method kernel ([#1619](https://github.com/amritk/nish/pull/1619))

### CI

- Reuse the compiler under test across runs and deal the golden cases across shards ([#1524](https://github.com/amritk/nish/pull/1524))
- Deal the small sections before the link programs across the test shards ([#1537](https://github.com/amritk/nish/pull/1537))


## [0.39.0] - 2026-11-13

### Added

- runtime: Add parent/child regions ([#1357](https://github.com/amritk/nish/pull/1357))
- interop: Examples/wasm-arena and the ten-minute Chromium soak ([#1372](https://github.com/amritk/nish/pull/1372))
- checker: Object spread in object literals, lowered to field copies ([#1373](https://github.com/amritk/nish/pull/1373))
- cli: Explain which loops and functions keep their memory (--explain-memory) ([#1375](https://github.com/amritk/nish/pull/1375))
- checker: Refuse the mistakes every type accepts ([#1380](https://github.com/amritk/nish/pull/1380))
- checker: Read a Map or Set reached through a parallelMapInto element ([#1388](https://github.com/amritk/nish/pull/1388))
- runtime: Add spawnPipedWithin, a captured run with a deadline ([#1387](https://github.com/amritk/nish/pull/1387))
- std: Add toFixed and split with a limit to nish/text ([#1396](https://github.com/amritk/nish/pull/1396))
- runtime: Read a file a window at a time with fileOpen, fileReadAt, fileSize and fileClose ([#1397](https://github.com/amritk/nish/pull/1397))
- checker: Typed JSON decodes and encodes tagged unions ([#1400](https://github.com/amritk/nish/pull/1400))
- checker: References to capture-free top-level functions in fields, locals, arrays and returns ([#1404](https://github.com/amritk/nish/pull/1404))
- checker: Attribute dependency diagnostics and refuse hostless builtins on wasm32 ([#1409](https://github.com/amritk/nish/pull/1409))
- crypto: Expose x509 criticality, AKI issuer/serial and AIA to pki ([#1452](https://github.com/amritk/nish/pull/1452))
- net: Secp256r1 key shares and a carrier idle timeout on the TLS server ([#1449](https://github.com/amritk/nish/pull/1449))
- net: QUIC sends datagrams past 1,200 bytes after path MTU discovery ([#1458](https://github.com/amritk/nish/pull/1458))
- cli: The review tier of fix in --json ([#1453](https://github.com/amritk/nish/pull/1453))
- net: Record_size_limit on the TLS server ([#1467](https://github.com/amritk/nish/pull/1467))
- codegen: Declare class as a C struct layout, passed by pointer ([#1455](https://github.com/amritk/nish/pull/1455))
- checker: Function references as arguments, `| null` and `Map` values ([#1428](https://github.com/amritk/nish/pull/1428))
- net: Cleartext HTTP/2 with prior knowledge ([#1461](https://github.com/amritk/nish/pull/1461))
- net: Postgres over TLS in the carrier ([#1446](https://github.com/amritk/nish/pull/1446))
- net: Steer QUIC packets to the owning process ([#1470](https://github.com/amritk/nish/pull/1470))
- codegen: ReadStruct copies a C-owned struct out of a CPtr ([#1471](https://github.com/amritk/nish/pull/1471))
- cli: A bare --compat that accepts nothing, and the erasure invariant that holds it ([#1489](https://github.com/amritk/nish/pull/1489))
- codegen: CErrno, errno zeroed before and saved after a foreign call ([#1443](https://github.com/amritk/nish/pull/1443))

### Fixed

- runtime: Build the SHA-256 and AES stubs when the intrinsic headers are missing ([#1371](https://github.com/amritk/nish/pull/1371))
- std: Nish/regex no longer hangs under Node on a class or alternation ([#1392](https://github.com/amritk/nish/pull/1392))
- checker: A bodiless instance must state its write facts ([#1394](https://github.com/amritk/nish/pull/1394))
- runtime: A held HTTP/1 write keeps the write bit once a flush empties the output ([#1420](https://github.com/amritk/nish/pull/1420))
- runtime: Refuse a granted program's interpreter as a spawn target under --sandbox (SBX-1) ([#1447](https://github.com/amritk/nish/pull/1447))
- net: A lingering close for HTTP/1.1, SETTINGS and idle timeouts for HTTP/2, a session clock for WebTransport ([#1454](https://github.com/amritk/nish/pull/1454))
- runtime: Hold a granted program's descendants to the exec grant ([#1486](https://github.com/amritk/nish/pull/1486))

### Performance

- bench: Measure the async TFB entry against the explicit one on plaintext, json and db ([#1367](https://github.com/amritk/nish/pull/1367))
- net: Serve answers pipelined requests in one write ([#1378](https://github.com/amritk/nish/pull/1378))
- net: The async Postgres pool pipelines queries across tasks ([#1379](https://github.com/amritk/nish/pull/1379))
- bench: The async TFB entry measured against the explicit one after the serve and pool fixes ([#1399](https://github.com/amritk/nish/pull/1399))
- runtime: Close the async serve gap on plaintext and json ([#1421](https://github.com/amritk/nish/pull/1421))
- net: Close the async Postgres pool gap on /db ([#1419](https://github.com/amritk/nish/pull/1419))
- net: Copy QUIC stream bytes by slice, not by byte ([#1445](https://github.com/amritk/nish/pull/1445))
- net: Serve the TechEmpower json and plaintext entry on every core ([#1448](https://github.com/amritk/nish/pull/1448))
- runtime: Ship the SSSE3 and NEON Adler-32 kernels ([#1451](https://github.com/amritk/nish/pull/1451))
- runtime: Trim the async request path's instructions per request ([#1459](https://github.com/amritk/nish/pull/1459))
- net: Parse an HTTP/1 request head a vector at a time ([#1460](https://github.com/amritk/nish/pull/1460))
- crypto: A safegcd field inversion and a windowed verify for P-256 ([#1469](https://github.com/amritk/nish/pull/1469))
- net: A whole answer drives its connection once ([#1492](https://github.com/amritk/nish/pull/1492))
- runtime: Recycle a finished task's frame and region instead of freeing them ([#1493](https://github.com/amritk/nish/pull/1493))
- net: Build a repeated HTTP/1 response head once per Date tick ([#1457](https://github.com/amritk/nish/pull/1457))
- codegen: Prove vector loads and stores in range and tag them as element data ([#1480](https://github.com/amritk/nish/pull/1480))

### Documentation

- site: The hero unpacks the name into Native Instruction Static Host ([#1369](https://github.com/amritk/nish/pull/1369))
- runtime: One doc source for nish:secret and nish:region, and the platform facts back in LANGUAGE.md ([#1370](https://github.com/amritk/nish/pull/1370))
- roadmap: Publish the roadmap, one page per work package ([#1376](https://github.com/amritk/nish/pull/1376))
- WP51, references to capture-free top-level functions, measured (design only) ([#1351](https://github.com/amritk/nish/pull/1351))
- security: Record why Http3Server.slotAt builds slots 0..k ([#1385](https://github.com/amritk/nish/pull/1385))
- wp46: Give the safe reset and opt-in Rc the regions section's depth ([#1386](https://github.com/amritk/nish/pull/1386))
- Renumber Fast rebuilds for nish run from WP48 to WP52 ([#1393](https://github.com/amritk/nish/pull/1393))
- Show code in page titles, add a changelog RSS feed and a writing-nish agent skill ([#1395](https://github.com/amritk/nish/pull/1395))
- Accept WP48's recommendation and make the lean sibling layout the port convention ([#1398](https://github.com/amritk/nish/pull/1398))
- runtime: Stream a file through an HTTP/1.1 example with flat memory ([#1403](https://github.com/amritk/nish/pull/1403))
- Renumber Buffers and handles across declare function from WP40 to WP53 ([#1413](https://github.com/amritk/nish/pull/1413))
- runtime: Profile the async TFB entry against the explicit one on plaintext, json and db ([#1410](https://github.com/amritk/nish/pull/1410))
- Disable the Ask AI agent on the docs site ([#1424](https://github.com/amritk/nish/pull/1424))
- Print a negative http1-e2e saving as a cost, and name the baseline compiler ([#1427](https://github.com/amritk/nish/pull/1427))
- runtime: Profile the explicit TFB entry against uWS and go-fasthttp on plaintext and json ([#1436](https://github.com/amritk/nish/pull/1436))
- Compile the modules guide's multi-file examples, and split the P-256/P-384 module docs ([#1434](https://github.com/amritk/nish/pull/1434))
- Design note for one handler across HTTP/1.1, 2 and 3 ([#1438](https://github.com/amritk/nish/pull/1438))
- Design note for QUIC on more than one core ([#1439](https://github.com/amritk/nish/pull/1439))
- bench: HTTP/2 and HTTP/3 figures from the h2load harness ([#1462](https://github.com/amritk/nish/pull/1462))
- runtime: Re-measure WP49 stage 6's gate after the serve and pool fixes ([#1465](https://github.com/amritk/nish/pull/1465))
- bench: WP28 spike S5 — the price of --number-mode f64 on the benchmark suite ([#1484](https://github.com/amritk/nish/pull/1484))
- bench: WP28 spike S2 — async by contagion, counted on real TypeScript ([#1481](https://github.com/amritk/nish/pull/1481))
- bench: WP28 spike S6 — try/catch by landing pads against a Result desugaring ([#1482](https://github.com/amritk/nish/pull/1482))
- cli: Record x86-64-v4 and the AArch64 --cpu levels as measured, not built ([#1432](https://github.com/amritk/nish/pull/1432))
- Tick WP34's finished stages and WP39's G1 and G2 ([#1488](https://github.com/amritk/nish/pull/1488))
- bench: WP28 spike S4 — Promise.all as a fork/join against parallelReduce ([#1490](https://github.com/amritk/nish/pull/1490))

### Tests

- Bind the file_open_errors socket by a relative name ([#1412](https://github.com/amritk/nish/pull/1412))
- sync: Close the ring-in-place bench and test gaps ([#1435](https://github.com/amritk/nish/pull/1435))
- Fix the three intermittent failures in the test shards ([#1450](https://github.com/amritk/nish/pull/1450))
- runtime: The sessions server on regions holds memory flat over 2,000,000 requests ([#1444](https://github.com/amritk/nish/pull/1444))
- net: Curl and Autobahn for HTTP/1.1 and WebSocket, Chrome over HTTP/1.1, in the interop job ([#1437](https://github.com/amritk/nish/pull/1437))
- crypto: Read the ChaCha rounds, the bitsliced AES loops and the X25519 ladder by disassembly ([#1464](https://github.com/amritk/nish/pull/1464))
- net: A TLS handshake through a HelloRetryRequest to secp256r1, to completion ([#1479](https://github.com/amritk/nish/pull/1479))
- net: The interop runner's congestion cases ([#1477](https://github.com/amritk/nish/pull/1477))
- net: Compare one worker against one worker in the TechEmpower gate and re-baseline ([#1483](https://github.com/amritk/nish/pull/1483))
- Pin getrlimit through a declare class against ulimit -Sn / -Hn ([#1504](https://github.com/amritk/nish/pull/1504))

### CI

- interop: Check the WebGPU adapter the arena page was given ([#1442](https://github.com/amritk/nish/pull/1442))
- Shorten the critical path to a green ci.yml ([#1456](https://github.com/amritk/nish/pull/1456))
- Give arm64 apt a fallback mirror and install from cache offline ([#1415](https://github.com/amritk/nish/pull/1415))

## [0.38.0] - 2026-11-10

### Added

- net: Async fetch speaks https and resolves names without blocking ([#1314](https://github.com/amritk/nish/pull/1314))
- interop: Strings cross between a wasm module and its page ([#1309](https://github.com/amritk/nish/pull/1309))
- checker: A spawned task may reach the objects its spawner owns ([#1307](https://github.com/amritk/nish/pull/1307))
- net: Serve, one task and one region per request ([#1322](https://github.com/amritk/nish/pull/1322))
- net: The async Postgres pool ([#1321](https://github.com/amritk/nish/pull/1321))
- net: Cancel a task on hang-up, deadline or shutdown ([#1323](https://github.com/amritk/nish/pull/1323))
- codegen: Std/math.ts transcendentals and fmod, the lowering on freestanding wasm ([#1334](https://github.com/amritk/nish/pull/1334))
- bench: The TechEmpower plaintext and json entry as serve handlers ([#1340](https://github.com/amritk/nish/pull/1340))
- checker: A serve handler reaches its spawner's state and awaits the async Postgres pool ([#1343](https://github.com/amritk/nish/pull/1343))
- bench: The TechEmpower database entry on the async Postgres pool ([#1354](https://github.com/amritk/nish/pull/1354))
- std: Split, asciiUpper, asciiLower, padStart and padEnd in nish/text ([#1361](https://github.com/amritk/nish/pull/1361))
- checker: Array methods map, filter, some, every, findIndex and slice ([#1358](https://github.com/amritk/nish/pull/1358))
- cli: --deterministic, the same float bits on every target ([#1363](https://github.com/amritk/nish/pull/1363))

### Fixed

- bench: Build the C twins with the release hardening flags, and three bench reporting gaps ([#1315](https://github.com/amritk/nish/pull/1315))
- net: A DNS search fallback no longer masks a later NODATA, and resolveHost keeps an answered family at its timeout ([#1304](https://github.com/amritk/nish/pull/1304))
- codegen: Keep a Result made in a loop body and stored in an outer let alive past the pass's arena rewind ([#1308](https://github.com/amritk/nish/pull/1308))
- runtime: Give each awaitAll lane its own region (HF-13) ([#1320](https://github.com/amritk/nish/pull/1320))
- test: Prefork reap race, security index totals, and the nish-cmp declaration rule ([#1332](https://github.com/amritk/nish/pull/1332))
- interop: A wasm-size guard that holds with wasm-opt, and nish/vite's two silent failures ([#1336](https://github.com/amritk/nish/pull/1336))
- interop: Host-module tests, nish.host diagnostics and the HostHandle reference ([#1335](https://github.com/amritk/nish/pull/1335))
- codegen: Two awaitAlls whose lanes return arrays no longer crash the compiler ([#1359](https://github.com/amritk/nish/pull/1359))
- runtime: An explicitly set enc.mss wins over the socket MSS ([#1356](https://github.com/amritk/nish/pull/1356))
- site: A solid phone menu that lists the guide on every page ([#1366](https://github.com/amritk/nish/pull/1366))
- runtime: Refuse a response that carries two Date fields ([#1360](https://github.com/amritk/nish/pull/1360))

### Performance

- codegen: Cache TBAA nodes per module ([#1318](https://github.com/amritk/nish/pull/1318))
- codegen: Cache guard-name shadowing and intern metadata refs ([#1342](https://github.com/amritk/nish/pull/1342))
- codegen: Propagate attribute facts over an index worklist ([#1341](https://github.com/amritk/nish/pull/1341))

### Documentation

- plan: Plan the rest of WP49 stage 5 around what a spawned task may reach ([#1298](https://github.com/amritk/nish/pull/1298))
- Restore what npm test covers in AGENTS.md, repoint the PR template, and reconcile the shard notes ([#1310](https://github.com/amritk/nish/pull/1310))
- runtime: Document Number, parseInt, parseFloat and Date.now in nish.d.ts and close its tag gaps ([#1303](https://github.com/amritk/nish/pull/1303))
- plan: Give async fetch https and a non-blocking name lookup, and isolate awaitAll lanes, in WP49 stage 5 ([#1305](https://github.com/amritk/nish/pull/1305))
- guide: A native string carries arbitrary bytes, and two follow-ups from the docs polish ([#1311](https://github.com/amritk/nish/pull/1311))
- net: Qualify PgBatcher's flat per-key cost for colliding int keys, and pin it with a test ([#1313](https://github.com/amritk/nish/pull/1313))
- site: The new Nish mark, a gradient canvas, motion and an animated landing hero ([#1345](https://github.com/amritk/nish/pull/1345))
- site: Make the landing page a home page ([#1355](https://github.com/amritk/nish/pull/1355))
- runtime: One @param per lane on the nish:simd constructors ([#1365](https://github.com/amritk/nish/pull/1365))

### Tests

- std: Specify nish/hex and freeze its contract before the code ([#1288](https://github.com/amritk/nish/pull/1288))
- net: Close the Unix-socket acceptance gaps — fd leaks, a two-process exchange, and seqpacket rows ([#1302](https://github.com/amritk/nish/pull/1302))
- interop: Pin --deny ffi on a string-returning foreign call, and fix three stale FFI lines ([#1312](https://github.com/amritk/nish/pull/1312))
- net: Pin the TLS client's data exchange and close_notify per suite and group against openssl s_server ([#1301](https://github.com/amritk/nish/pull/1301))
- self: Refuse a nish-cmp declaration that names no program, file or undo ([#1319](https://github.com/amritk/nish/pull/1319))
- Pin isIntegral's spellings against Node, the WebTransport rebind's new address, and the rounding edges ([#1317](https://github.com/amritk/nish/pull/1317))
- net: Bound the relay soak's waves by the clock, not by turns of the loop ([#1364](https://github.com/amritk/nish/pull/1364))

### Build

- Regenerate package-lock.json for v0.37.0 ([#1316](https://github.com/amritk/nish/pull/1316))
- release: Pin the platform packages at pack time, not in package.json ([#1329](https://github.com/amritk/nish/pull/1329))

### CI

- Run nish-cmp's compiles in parallel and give its job 30 minutes ([#1306](https://github.com/amritk/nish/pull/1306))
- Fuzz the smoke's targets one per core ([#1344](https://github.com/amritk/nish/pull/1344))

## [0.37.0] - 2026-11-08

### Added

- runtime: The async executor and nish:async readable, writable and sleep ([#1283](https://github.com/amritk/nish/pull/1283))
- cli: Colour diagnostics on a terminal ([#1290](https://github.com/amritk/nish/pull/1290))
- net: Async fetch in nish/net/fetch ([#1293](https://github.com/amritk/nish/pull/1293))
- interop: Module storage, buffer windows and panics a wasm page can read ([#1273](https://github.com/amritk/nish/pull/1273))

### Fixed

- docs: Language index cards and pinned citations after the reference split ([#1294](https://github.com/amritk/nish/pull/1294))

### Performance

- net: Scan HTTP/1 request heads sixteen bytes at a time ([#1287](https://github.com/amritk/nish/pull/1287))

### Documentation

- reference: Generate the diagnostic index and the command-line reference ([#1274](https://github.com/amritk/nish/pull/1274))
- plan: Plan WP49 stage 5 and bring the WP49 plan statuses up to date ([#1279](https://github.com/amritk/nish/pull/1279))
- std: Document or internalise std/net's undocumented public fields ([#1281](https://github.com/amritk/nish/pull/1281))
- reference: Polish the generated pages, split diagnostics and the spec, group the sidebar ([#1292](https://github.com/amritk/nish/pull/1292))
- guide: Fix the hand-written pages' layout on the rendered site ([#1289](https://github.com/amritk/nish/pull/1289))
- site: The Nish logo and a theme built around it ([#1291](https://github.com/amritk/nish/pull/1291))

### Tests

- net: Measure Http1Server CPU per request end to end, 0.34.1 vs 0.35.0 ([#1282](https://github.com/amritk/nish/pull/1282))

### Build

- Regenerate package-lock.json for v0.36.0 ([#1271](https://github.com/amritk/nish/pull/1271))
- docs: Fail gen-reference --check on an undocumented public declaration ([#1280](https://github.com/amritk/nish/pull/1280))
- Let a spec-first module's emitted test sit in test/spec/ ([#1285](https://github.com/amritk/nish/pull/1285))

## [0.36.0] - 2026-11-07

### Added

- interop: Link a wasm module for a page and load it without fetch ([#1243](https://github.com/amritk/nish/pull/1243))
- interop: Import a wasm module's host functions from the page's TypeScript ([#1264](https://github.com/amritk/nish/pull/1264))

### Performance

- runtime: Benchmark a consumer-only in-place ring mode ([#1237](https://github.com/amritk/nish/pull/1237))

### Documentation

- std: Mark regex internals private and document its API ([#1240](https://github.com/amritk/nish/pull/1240))
- std: Mark http client internals private and document its API ([#1246](https://github.com/amritk/nish/pull/1246))
- std: Mark http server internals private and document its API ([#1248](https://github.com/amritk/nish/pull/1248))
- runtime: Document the global builtins in nish.d.ts ([#1245](https://github.com/amritk/nish/pull/1245))
- std: Mark json internals private and document its API ([#1247](https://github.com/amritk/nish/pull/1247))
- crypto: Recommend one bcrypt batcher per process on several cores ([#1256](https://github.com/amritk/nish/pull/1256))
- std: Mark quic internals private and document its API ([#1251](https://github.com/amritk/nish/pull/1251))
- std: Mark tls internals private and document its API ([#1253](https://github.com/amritk/nish/pull/1253))
- std: Mark postgres, dns and sqlite internals private and document their API ([#1255](https://github.com/amritk/nish/pull/1255))
- std: Mark elliptic-curve crypto internals private and document their API ([#1258](https://github.com/amritk/nish/pull/1258))
- std: Mark yaml and term internals private and document their API ([#1260](https://github.com/amritk/nish/pull/1260))
- std: Mark http2 and http3 internals private and document their API ([#1261](https://github.com/amritk/nish/pull/1261))
- std: Mark symmetric crypto and hash internals private and document their API ([#1263](https://github.com/amritk/nish/pull/1263))
- std: Mark pki, x509, rsa and jwt internals private and document their API ([#1262](https://github.com/amritk/nish/pull/1262))
- Generate the library reference from source ([#1242](https://github.com/amritk/nish/pull/1242))
- runtime: Document the nish: modules in JSDoc on nish.d.ts ([#1244](https://github.com/amritk/nish/pull/1244))
- std: Mark core std internals private and document their API ([#1265](https://github.com/amritk/nish/pull/1265))
- std: Close the std API-visibility acceptance gaps ([#1268](https://github.com/amritk/nish/pull/1268))

### Tests

- runtime: Echo WebTransport streams after the client's address changes ([#1239](https://github.com/amritk/nish/pull/1239))

### Build

- Regenerate package-lock.json for v0.35.0 ([#1241](https://github.com/amritk/nish/pull/1241))

## [0.35.0] - 2026-11-07

### Added

- checker: Async and await, the checker ([#1160](https://github.com/amritk/nish/pull/1160))
- checker: Run an entry module's top-level code as `main` ([#1203](https://github.com/amritk/nish/pull/1203))
- codegen: Lower async functions to frame state machines ([#1202](https://github.com/amritk/nish/pull/1202))
- checker: Allow null as the default of a nullable parameter ([#1205](https://github.com/amritk/nish/pull/1205))
- interop: Let a PgBatcher skip the ordinal sort ([#1207](https://github.com/amritk/nish/pull/1207))
- interop: Emit async functions as TypeScript async/await ([#1212](https://github.com/amritk/nish/pull/1212))
- runtime: Shared-region windows and a two-buffer netWrite ([#1214](https://github.com/amritk/nish/pull/1214))
- runtime: Follow a QUIC peer's address change with path validation ([#1218](https://github.com/amritk/nish/pull/1218))
- runtime: Send an Http1Connection body from a caller's buffer ([#1223](https://github.com/amritk/nish/pull/1223))
- runtime: Reserve, commit, peek and release on SpscRing ([#1224](https://github.com/amritk/nish/pull/1224))

### Fixed

- runtime: Let Http1Connection.sendBody take a readonly u8[] ([#1227](https://github.com/amritk/nish/pull/1227))

### Performance

- codegen: Read an arrow's captures as arguments to it ([#1215](https://github.com/amritk/nish/pull/1215))
- net: Fewer cache misses per request on cold Http1Server keep-alive connections ([#1211](https://github.com/amritk/nish/pull/1211))
- runtime: Benchmark ring records copied versus in place ([#1229](https://github.com/amritk/nish/pull/1229))

### Documentation

- Bring the docs up to date with captures, async, top-level code and defaults ([#1216](https://github.com/amritk/nish/pull/1216))
- Add WP50, a WebAssembly module a TypeScript page drives ([#1213](https://github.com/amritk/nish/pull/1213))
- Show every guide section in the Scalar sidebar ([#1220](https://github.com/amritk/nish/pull/1220))
- runtime: Complete the SpscRing in-place notes ([#1228](https://github.com/amritk/nish/pull/1228))
- Publish the install, library and security pages on the docs site ([#1222](https://github.com/amritk/nish/pull/1222))

### Tests

- cli: Bound the wide-tree parse by a same-process ratio, and show stdout when a runner case exits wrong ([#1198](https://github.com/amritk/nish/pull/1198))
- interop: Fix the std_dns port collision, postgres-live's ready line and a stale emit-ts row ([#1217](https://github.com/amritk/nish/pull/1217))

### Build

- Regenerate package-lock.json for v0.34.1 ([#1197](https://github.com/amritk/nish/pull/1197))

### CI

- self: Deal the suite's tail eight ways to keep each shard near ten minutes ([#1200](https://github.com/amritk/nish/pull/1200))

## [0.34.1] - 2026-11-04

### Performance

- crypto: Take bcrypt's lane bytes as low-and-second-byte pairs ([#1190](https://github.com/amritk/nish/pull/1190))
- net: Write the HTTP/1.1 response head with sixteen-byte stores ([#1187](https://github.com/amritk/nish/pull/1187))
- crypto: Decode base64url four characters a step ([#1188](https://github.com/amritk/nish/pull/1188))
- net: Read Postgres int8 columns with one load and a byte swap ([#1191](https://github.com/amritk/nish/pull/1191))
- codegen: Store one-byte parts of a join instead of calling memcpy ([#1192](https://github.com/amritk/nish/pull/1192))
- net: Lowercase and token-check HTTP/1.1 field names sixteen bytes at a time ([#1193](https://github.com/amritk/nish/pull/1193))
- codegen: Box fresh array fields of unknown length as { len, data } ([#1189](https://github.com/amritk/nish/pull/1189))
- net: Write Postgres integer parameters' digits once, two a step ([#1194](https://github.com/amritk/nish/pull/1194))

### Documentation

- runtime: SHA-256 AVX2 message schedule — measured, not built ([#1186](https://github.com/amritk/nish/pull/1186))

### Tests

- self: Measure S3's bar with nish:simd on mat-vec and both depth documents ([#1182](https://github.com/amritk/nish/pull/1182))

### Build

- Regenerate package-lock.json for v0.34.0 ([#1184](https://github.com/amritk/nish/pull/1184))

## [0.34.0] - 2026-11-04

### Added

- checker: Add nish:simd lane operations, masks and constant-count shifts and rotates ([#1171](https://github.com/amritk/nish/pull/1171))

### Fixed

- net: Pin and baseline the Http1Connection benchmark ([#1178](https://github.com/amritk/nish/pull/1178))

### Performance

- net: Keep Http1Connection's per-request path on hot fields ([#1176](https://github.com/amritk/nish/pull/1176))
- net: Scan HTTP/1.1 request heads a vector at a time ([#1179](https://github.com/amritk/nish/pull/1179))
- runtime: ChaCha20 keystream on AVX2 and NEON behind a CPU check ([#1181](https://github.com/amritk/nish/pull/1181))

### Tests

- self: Measure SHA-256's block function against OpenSSL and hold HMAC to it under both NISH_SHA256 settings ([#1174](https://github.com/amritk/nish/pull/1174))

### Build

- Regenerate package-lock.json for v0.33.0 ([#1170](https://github.com/amritk/nish/pull/1170))

## [0.33.0] - 2026-11-03

### Added

- interop: Nish/crypto/bcrypt-batch, a login batcher across cores ([#1168](https://github.com/amritk/nish/pull/1168))

### Documentation

- Drop the self-hosted and GC badges from the README ([#1166](https://github.com/amritk/nish/pull/1166))

### Build

- Regenerate package-lock.json for v0.32.0 ([#1167](https://github.com/amritk/nish/pull/1167))

## [0.32.0] - 2026-11-03

### Added

- checker: Array sort with a comparator ([#1108](https://github.com/amritk/nish/pull/1108))

### Performance

- crypto: Bcrypt batch kernels take two index bytes from one copy ([#1164](https://github.com/amritk/nish/pull/1164))

### Build

- Regenerate package-lock.json for v0.31.0 ([#1163](https://github.com/amritk/nish/pull/1163))

### CI

- Fetch apt packages from mirrors other than Azure's, and cache every install ([#1162](https://github.com/amritk/nish/pull/1162))

## [0.31.0] - 2026-11-02

### Breaking changes

- net: Name the HTTP clients fetchSync and the codecs http1-codec ([#1154](https://github.com/amritk/nish/pull/1154))

### Added

- interop: Binary int4[] and int8[] parameters for nish/net/postgres ([#1150](https://github.com/amritk/nish/pull/1150))
- checker: Nish:region, regions in the language ([#1152](https://github.com/amritk/nish/pull/1152))
- interop: Every TechEmpower test type on the Postgres carrier ([#1157](https://github.com/amritk/nish/pull/1157))
- interop: PgBatchConfig.maxRequests up to 65536 ([#1158](https://github.com/amritk/nish/pull/1158))
- runtime: Pin prefork workers to cores and steer connections by incoming CPU ([#1159](https://github.com/amritk/nish/pull/1159))

### Fixed

- cli: Create the runtime cache's scratch names exclusively, so concurrent links never share one ([#1155](https://github.com/amritk/nish/pull/1155))

### Documentation

- crypto: Bcrypt BMI2 kernel — measured, not built ([#1151](https://github.com/amritk/nish/pull/1151))

### Build

- Regenerate package-lock.json for v0.30.0 ([#1147](https://github.com/amritk/nish/pull/1147))
- ci: Read release.yml's std presence lists from src/std-modules.ts ([#1156](https://github.com/amritk/nish/pull/1156))

## [0.30.0] - 2026-11-02

### Added

- interop: Connect nish/net/postgres through a Unix socket ([#1111](https://github.com/amritk/nish/pull/1111))
- interop: PgCarrier, Postgres queries on the handler's loop ([#1145](https://github.com/amritk/nish/pull/1145))
- runtime: Regions in the runtime ([#1142](https://github.com/amritk/nish/pull/1142))
- interop: Nish/net/upstream, non-blocking outbound HTTP on the handler's loop ([#1143](https://github.com/amritk/nish/pull/1143))

### Fixed

- codegen: Load a nish:simd vector from an array whose header a loop hoisted ([#1144](https://github.com/amritk/nish/pull/1144))

### Performance

- checker: Linear-time declaration lookup, metadata interning and union narrowing ([#1136](https://github.com/amritk/nish/pull/1136))
- net: Parse and answer HTTP/1.1 requests in a third fewer instructions ([#1139](https://github.com/amritk/nish/pull/1139))
- net: Read the clock once per serve call for the Date field ([#1146](https://github.com/amritk/nish/pull/1146))

### Tests

- cli: Time nish break's scripted keys by the clock, not by frames ([#1140](https://github.com/amritk/nish/pull/1140))

### Build

- Regenerate package-lock.json for v0.29.0 ([#1138](https://github.com/amritk/nish/pull/1138))

## [0.29.0] - 2026-10-31

### Breaking changes

- checker: Capability grants with arguments, and fs gated for dependencies ([#1122](https://github.com/amritk/nish/pull/1122))

### Added

- net: Read a connected socket's MSS from nish:net ([#1096](https://github.com/amritk/nish/pull/1096))
- runtime: Start the adaptive frame rate at the best tier on a local terminal ([#1100](https://github.com/amritk/nish/pull/1100))
- net: Http1Server reads each connection's MSS from the socket ([#1103](https://github.com/amritk/nish/pull/1103))
- runtime: Unix stream sockets and socketpair in nish:net ([#1093](https://github.com/amritk/nish/pull/1093))
- runtime: A stack size for scope tasks, with scopeWithStack ([#1102](https://github.com/amritk/nish/pull/1102))
- runtime: Hand, pass and identify descriptors over Unix sockets ([#1112](https://github.com/amritk/nish/pull/1112))
- checker: Arrows passed to function parameters may read the caller's const locals ([#1115](https://github.com/amritk/nish/pull/1115))
- cli: Keep nish break's settings between runs ([#1105](https://github.com/amritk/nish/pull/1105))
- checker: Labelled break/continue and switch fallthrough ([#1106](https://github.com/amritk/nish/pull/1106))
- runtime: Share memory and hand work between processes ([#1121](https://github.com/amritk/nish/pull/1121))
- interop: Supervisor and service channels in nish/net/prefork ([#1119](https://github.com/amritk/nish/pull/1119))
- checker: Typed JSON decode reports which fields were present ([#1125](https://github.com/amritk/nish/pull/1125))
- interop: Nish/net/handler, a request and response layer over the HTTP/1 carrier ([#1123](https://github.com/amritk/nish/pull/1123))
- interop: Nish/crypto/jwt, compact JWS verify and sign with claims checks ([#1134](https://github.com/amritk/nish/pull/1134))
- cli: Nish run --watch rebuilds and swaps the running program ([#1131](https://github.com/amritk/nish/pull/1131))
- interop: An outbound policy for the HTTP client ([#1135](https://github.com/amritk/nish/pull/1135))
- checker: Default parameters and rest parameters ([#1133](https://github.com/amritk/nish/pull/1133))

### Fixed

- runtime: Refuse peerCredentials without a peer, and correct the descriptor-passing docs and records ([#1116](https://github.com/amritk/nish/pull/1116))
- runtime: Keyed integer Map hashes, and a composite-key idiom ([#1107](https://github.com/amritk/nish/pull/1107))

### Performance

- net: Skip gzip when the response already fits one segment ([#1097](https://github.com/amritk/nish/pull/1097))
- runtime: Measure Unix sockets against loopback TCP ([#1117](https://github.com/amritk/nish/pull/1117))
- runtime: Shortest digits from Żmij, written two at a time ([#1124](https://github.com/amritk/nish/pull/1124))
- cli: Fast rebuilds for nish run ([#1126](https://github.com/amritk/nish/pull/1126))
- checker: Compile unions of 200+ variants 5-17% faster ([#1127](https://github.com/amritk/nish/pull/1127))
- runtime: JsonWriter writes an f64 without building a string ([#1128](https://github.com/amritk/nish/pull/1128))

### Documentation

- Compressed 32-bit references, designed and measured ([#1113](https://github.com/amritk/nish/pull/1113))

### Build

- Regenerate package-lock.json for v0.28.0 ([#1099](https://github.com/amritk/nish/pull/1099))

### CI

- Wait half an hour for the registry before giving up on the lockfile ([#1110](https://github.com/amritk/nish/pull/1110))

## [0.28.0] - 2026-10-30

### Added

- runtime: Record each value's source range in JsonDocument with parseRanged ([#1051](https://github.com/amritk/nish/pull/1051))
- runtime: Client side of the WebSocket opening handshake ([#1067](https://github.com/amritk/nish/pull/1067))
- std: JSON Pointer, value equality and exact decimals for JSON Schema ([#1054](https://github.com/amritk/nish/pull/1054))
- std: The JSON Schema format checks ([#1052](https://github.com/amritk/nish/pull/1052))
- std: Load a YAML document into a JsonDocument with its source ranges ([#1072](https://github.com/amritk/nish/pull/1072))
- cli: --sandbox confines a native program to main's capability set ([#912](https://github.com/amritk/nish/pull/912))
- std: Unicode property escapes and case folding in nish/regex ([#1053](https://github.com/amritk/nish/pull/1053))
- checker: Nish:simd's vector types, with load, store, splat and lanes ([#1068](https://github.com/amritk/nish/pull/1068))
- runtime: Add PgBatchClock, an adaptive batch timer for nish/net/postgres ([#1090](https://github.com/amritk/nish/pull/1090))
- cli: Fs.read= and fs.write= scopes under --sandbox ([#1080](https://github.com/amritk/nish/pull/1080))
- net: Compression that pays for itself in nish/net/http-compress ([#1095](https://github.com/amritk/nish/pull/1095))

### Performance

- runtime: CRC-32 on PCLMULQDQ and the ARMv8 CRC32 instructions ([#1062](https://github.com/amritk/nish/pull/1062))
- crypto: Keep P off bcrypt's critical path in the single-hash rounds ([#1083](https://github.com/amritk/nish/pull/1083))
- crypto: SHA-256 on SHA-NI and the ARMv8 Cryptography Extension ([#1055](https://github.com/amritk/nish/pull/1055))
- runtime: Measure syscall entry cost against TCP work per request ([#1085](https://github.com/amritk/nish/pull/1085))
- runtime: Measure the cheaper ways to keep delayed ACKs ([#1088](https://github.com/amritk/nish/pull/1088))
- crypto: Bcrypt at any width from one to six lanes, and a calibrate that picks it ([#1091](https://github.com/amritk/nish/pull/1091))

### Documentation

- wp38: Record S3's decision and surface, and close the open WP38 housekeeping ([#1065](https://github.com/amritk/nish/pull/1065))
- runtime: A measured verdict on SSSE3 and NEON Adler-32 ([#1078](https://github.com/amritk/nish/pull/1078))
- Check a new type kind at every nesting depth ([#1081](https://github.com/amritk/nish/pull/1081))

### Build

- Regenerate package-lock.json for v0.27.2 ([#1075](https://github.com/amritk/nish/pull/1075))
- Let a commit keep itself, or others, out of the changelog ([#1063](https://github.com/amritk/nish/pull/1063))

### CI

- self: Run the Nish golden runner's slices in parallel itself ([#1076](https://github.com/amritk/nish/pull/1076))

## [0.27.2] - 2026-10-30

### Fixed

- cli: Revert the lagging platform pins that blocked 0.27.0 and 0.27.1 ([#1073](https://github.com/amritk/nish/pull/1073))

## [0.27.1] - 2026-10-30

### Fixed

- cli: Install the main package with its pins stamped, as release.yml publishes it ([#1070](https://github.com/amritk/nish/pull/1070))

### Tests

- self: Keep package modules in the program's own golden ([#1060](https://github.com/amritk/nish/pull/1060))

## [0.27.0] - 2026-10-30

### Added

- stdlib: HttpFetch, a blocking HTTP/1.1 client for CLIs ([#1032](https://github.com/amritk/nish/pull/1032))
- net: Read PgBatcher rows and int arrays in binary ([#1046](https://github.com/amritk/nish/pull/1046))

### Fixed

- runtime: SetNice refuses a raise and values outside 0..19 ([`3db5a5d`](https://github.com/amritk/nish/commit/3db5a5d))

### Performance

- codegen: Round on SSE4.1 when the CPU has it ([#960](https://github.com/amritk/nish/pull/960))
- crypto: Tune the portable SHA-256 path ([#1050](https://github.com/amritk/nish/pull/1050))
- self: Link the Nish runner's programs under the suite's profile, in three shards ([#1061](https://github.com/amritk/nish/pull/1061))

### Build

- Regenerate package-lock.json for v0.26.0 ([#1038](https://github.com/amritk/nish/pull/1038))

### CI

- Keep main's platform pins one release behind so every commit agrees with its lockfile ([#1039](https://github.com/amritk/nish/pull/1039))

## [0.26.0] - 2026-10-29

### Added

- runtime: Files and directories with an explicit mode, and exclusive create, in nish:fs ([#1020](https://github.com/amritk/nish/pull/1020))
- runtime: SpawnPiped runs a child with stdin from memory and stdout/stderr captured ([#1025](https://github.com/amritk/nish/pull/1025))
- runtime: A packing dispatch policy for nish/net/postgres's PgPool ([#1036](https://github.com/amritk/nish/pull/1036))
- runtime: Binary result columns for nish/net/postgres ([#1037](https://github.com/amritk/nish/pull/1037))

### Build

- Regenerate package-lock.json for v0.25.0 ([#1035](https://github.com/amritk/nish/pull/1035))
- deps: Bump github.com/klauspost/compress ([#1021](https://github.com/amritk/nish/pull/1021))

## [0.25.0] - 2026-10-29

### Added

- runtime: SetNice and setIdlePriority in nish:process ([#985](https://github.com/amritk/nish/pull/985))
- crypto: ECDSA verification over P-384 ([#1009](https://github.com/amritk/nish/pull/1009))
- crypto: Load trust anchors from SSL_CERT_FILE, SSL_CERT_DIR and the system bundles ([#998](https://github.com/amritk/nish/pull/998))
- runtime: RenameSync, unlinkSync and u8[] output in nish:fs and nish:io ([#1016](https://github.com/amritk/nish/pull/1016))
- cli: ANSI colours and recolourable help roles on Style ([#1001](https://github.com/amritk/nish/pull/1001))
- net: DNS message codec and resolv.conf / hosts parsers ([#1007](https://github.com/amritk/nish/pull/1007))
- std: Write a JSON value as YAML (nish/yaml-write) ([#1000](https://github.com/amritk/nish/pull/1000))
- stdlib: Parse absolute URLs and resolve references in nish/net/url ([#1017](https://github.com/amritk/nish/pull/1017))
- runtime: NetSetOption with a whitelist of socket options ([#1014](https://github.com/amritk/nish/pull/1014))
- std: Parse command-line flags from a declared table (nish/cli-flags) ([#1002](https://github.com/amritk/nish/pull/1002))
- crypto: Read X.509 v3 extensions, names and every signature algorithm a Web PKI chain uses ([#1011](https://github.com/amritk/nish/pull/1011))
- runtime: A wall clock in nish:process ([#1004](https://github.com/amritk/nish/pull/1004))
- net: Nish/net/dns, a stub resolver on the caller's loop ([#1019](https://github.com/amritk/nish/pull/1019))
- cli: Nish/cli-args, a command-tree parser for large CLIs ([#1003](https://github.com/amritk/nish/pull/1003))
- crypto: RSA signature verification, PKCS#1 v1.5 and PSS ([#1006](https://github.com/amritk/nish/pull/1006))
- net: The sans-IO TLS 1.3 client handshake and record layer ([#1018](https://github.com/amritk/nish/pull/1018))
- crypto: RFC 5280 path validation and RFC 6125 hostname matching for TLS servers ([#1027](https://github.com/amritk/nish/pull/1027))
- stdlib: Sans-IO HTTP/1.1 request writer and response parser ([#1013](https://github.com/amritk/nish/pull/1013))
- net: The TLS client over TCP, server authentication and a blocking connect ([#1029](https://github.com/amritk/nish/pull/1029))

### Fixed

- runtime: Linger after a TLS close so a client never sees a reset ([#996](https://github.com/amritk/nish/pull/996))

### Performance

- compress: Faster gunzip, gzip and CRC-32, and two fixes from #984's review ([#1010](https://github.com/amritk/nish/pull/1010))

### Documentation

- Plan WebSocket client opening handshake ([#1015](https://github.com/amritk/nish/pull/1015))

### Tests

- crypto: Run the x509-limbo server-authentication cases against nish/crypto/pki ([#1030](https://github.com/amritk/nish/pull/1030))

### Build

- Regenerate package-lock.json for v0.24.0 ([#999](https://github.com/amritk/nish/pull/999))
- cli: Link ELF binaries with a GNU build-id note ([#997](https://github.com/amritk/nish/pull/997))

### CI

- Deal the slow sections across the test shards and run the Nish runner on every core ([#1026](https://github.com/amritk/nish/pull/1026))

## [0.24.0] - 2026-10-28

### Breaking changes

- checker: Remove Arena.release, Arena.reset, --wrapping and --unchecked-indexing ([#983](https://github.com/amritk/nish/pull/983))

### Added

- compress: Add gzip, zlib and DEFLATE, and gzip HTTP responses ([#984](https://github.com/amritk/nish/pull/984))

### Fixed

- interop: Keep the simulator's last packets in the runner's pcaps ([#979](https://github.com/amritk/nish/pull/979))

### Build

- Regenerate package-lock.json for v0.23.1 ([#981](https://github.com/amritk/nish/pull/981))

## [0.23.1] - 2026-10-28

### Fixed

- std: An idle keep-alive no longer makes every http1 expire walk every slot ([#978](https://github.com/amritk/nish/pull/978))

### Documentation

- Bring the README up to date with the language ([#976](https://github.com/amritk/nish/pull/976))
- bench: Record where nish/net/postgres's client time goes ([#974](https://github.com/amritk/nish/pull/974))

### Build

- Regenerate package-lock.json for v0.23.0 ([#975](https://github.com/amritk/nish/pull/975))

## [0.23.0] - 2026-10-27

### Added

- runtime: Int8[] and incremental text[] parameters for nish/net/postgres ([#972](https://github.com/amritk/nish/pull/972))
- runtime: A sans-IO batching helper for nish/net/postgres ([#973](https://github.com/amritk/nish/pull/973))

### Fixed

- bench: Pin the Conduit submission to nish 0.22.1 ([#968](https://github.com/amritk/nish/pull/968))

### Build

- Regenerate package-lock.json for v0.22.1 ([#967](https://github.com/amritk/nish/pull/967))

### Internal

- bench: Remove the multicore Conduit server, now kept in the challenge fork ([#970](https://github.com/amritk/nish/pull/970))

## [0.22.1] - 2026-10-26

### Fixed

- cli: Ask no attestation of 0.21.0, and drop unpublished pins from the lockfile ([#964](https://github.com/amritk/nish/pull/964))

### Performance

- bench: Coalesce the Conduit server's same-shape reads into one array-parameter statement ([#963](https://github.com/amritk/nish/pull/963))

## [0.22.0] - 2026-10-25

### Added

- cli: Close the --emit-ts oracle: tsc --strict, the known-list pin, fuzz, and the docs ([#917](https://github.com/amritk/nish/pull/917))
- runtime: A connection pool and an epoll carrier for nish/net/postgres ([#929](https://github.com/amritk/nish/pull/929))
- codegen: Harden every native binary the toolchain links ([#916](https://github.com/amritk/nish/pull/916))
- std: Rng.nextInt answers an unbiased integer in a range ([#939](https://github.com/amritk/nish/pull/939))
- cli: Leave a wall of bricks in the help, and a door behind it ([#940](https://github.com/amritk/nish/pull/940))
- net: A Conduit server for the multicore server challenge ([#961](https://github.com/amritk/nish/pull/961))

### Fixed

- checker: A std/threads task may wipe a Secret it made from a fresh value ([#945](https://github.com/amritk/nish/pull/945))
- crypto: Wipe the hash bcrypt verify recomputes ([#959](https://github.com/amritk/nish/pull/959))

### Performance

- crypto: Hash and verify up to four bcrypt passwords at once, interleaved ([#938](https://github.com/amritk/nish/pull/938))
- runtime: Measure nish/net/postgres against libpq pipeline mode ([#941](https://github.com/amritk/nish/pull/941))

### Documentation

- wp38: S6c's callgrind gate, and the maintainer's Q5 decision ([#935](https://github.com/amritk/nish/pull/935))
- Record two --emit-ts conventions in CLAUDE.md ([#951](https://github.com/amritk/nish/pull/951))
- wp38: S6d, the per-value cuts that would let S6c reach its bar ([#954](https://github.com/amritk/nish/pull/954))
- crypto: Name the bcrypt single-path gap as LLVM's xor order ([#957](https://github.com/amritk/nish/pull/957))

### Tests

- self: Fuzz the bounds-check elision with proofgen programs under ASan ([#924](https://github.com/amritk/nish/pull/924))
- runtime: Say a random hash key miscounts map_fingerprint_miss by one or two ([#934](https://github.com/amritk/nish/pull/934))

### Build

- Regenerate package-lock.json for v0.21.0 ([#936](https://github.com/amritk/nish/pull/936))

### CI

- release: Attest build provenance, attach an SBOM, and rebuild releases from their tags ([#898](https://github.com/amritk/nish/pull/898))

## [0.21.0] - 2026-10-24

### Breaking changes

- checker: Refuse a dependency's unsafe, ffi, net and process.spawn unless the root package grants them ([#905](https://github.com/amritk/nish/pull/905))

### Added

- std: Tell an integer-valued JSON number by its value ([#837](https://github.com/amritk/nish/pull/837))
- std: Add nish/term, terminal frames and key decoding with no I/O ([#846](https://github.com/amritk/nish/pull/846))
- runtime: Publish nish/runtime with a browser adapter and declarations ([#851](https://github.com/amritk/nish/pull/851))
- checker: Check the owned foreign handle class ([#850](https://github.com/amritk/nish/pull/850))
- std: Nish/yaml, a YAML parser with byte ranges, lines and paths ([#852](https://github.com/amritk/nish/pull/852))
- cli: Write a program back out as TypeScript with --emit-ts ([#853](https://github.com/amritk/nish/pull/853))
- std: Add nish/regex, a linear-time regex engine with a lazy DFA ([#858](https://github.com/amritk/nish/pull/858))
- std: Count code points in std/text ([#838](https://github.com/amritk/nish/pull/838))
- std: Nish/yaml paths follow merge keys, held to the yaml-test-suite ([#857](https://github.com/amritk/nish/pull/857))
- cli: Group and colour --help, and keep it plain for agents ([#855](https://github.com/amritk/nish/pull/855))
- cli: Translate the string rows in --emit-ts ([#859](https://github.com/amritk/nish/pull/859))
- runtime: Add nish:term, terminal input for real-time terminal programs ([#854](https://github.com/amritk/nish/pull/854))
- cli: Translate the number rows in --emit-ts ([#866](https://github.com/amritk/nish/pull/866))
- cli: Translate orReturn, Result and enums in --emit-ts ([#864](https://github.com/amritk/nish/pull/864))
- codegen: `using` of a handle class closes it at every exit of its block ([#861](https://github.com/amritk/nish/pull/861))
- std: Byte-class runs and copyBytes in nish/bytes, on runtime kernels ([#862](https://github.com/amritk/nish/pull/862))
- runtime: Add PBKDF2-HMAC-SHA256 to nish/crypto/hmac ([#871](https://github.com/amritk/nish/pull/871))
- codegen: Give Math.round, min and max JavaScript's -0 and NaN, and add atan2, tan, hypot, sign, imul and f32ToBits ([#847](https://github.com/amritk/nish/pull/847))
- runtime: Nish:term setTerminalRestore writes a mode reset on exit, panic and signal ([#876](https://github.com/amritk/nish/pull/876))
- std: One event stream from nish/term's KeyDecoder ([#877](https://github.com/amritk/nish/pull/877))
- std: Add nish/cli, and paint --help in the terminal theme's colours ([#879](https://github.com/amritk/nish/pull/879))
- cli: Vendor SQLite and link it when a program uses it ([#870](https://github.com/amritk/nish/pull/870))
- std: Nish/term-rate chooses the refresh rate a machine and link sustain ([#906](https://github.com/amritk/nish/pull/906))
- cli: Translate the array and record rows in --emit-ts ([#867](https://github.com/amritk/nish/pull/867))
- std: Nish/term-probe detects what a terminal can do ([#903](https://github.com/amritk/nish/pull/903))
- std: Framebuffer and the kitty, Sixel, half-block and ASCII backends ([#911](https://github.com/amritk/nish/pull/911))
- runtime: Add nish/sqlite, a SQLite client ([#878](https://github.com/amritk/nish/pull/878))
- std: Nish/term-io opens a terminal and runs a frame loop that adapts to it ([#920](https://github.com/amritk/nish/pull/920))
- cli: A capability lockfile that fails a build when a dependency reaches a new capability ([#923](https://github.com/amritk/nish/pull/923))
- runtime: Add nish/net/postgres, a sans-IO PostgreSQL client ([#891](https://github.com/amritk/nish/pull/891))
- crypto: Bcrypt hash and verify in nish/crypto/bcrypt ([#884](https://github.com/amritk/nish/pull/884))

### Fixed

- checker: Tie NL8001's loop cursor to the string it counts ([#845](https://github.com/amritk/nish/pull/845))
- checker: Bind a declare function in a package to its bare C symbol ([#869](https://github.com/amritk/nish/pull/869))
- checker: A std/threads task may call a function that wipes memory the task allocated ([#894](https://github.com/amritk/nish/pull/894))
- runtime: Audit regex, term, bytes, PBKDF2 and the browser host ([#904](https://github.com/amritk/nish/pull/904))
- std: A deadline for an HTTP/1 head and HPACK decoding into caller storage (H1-1, H2-1) ([#895](https://github.com/amritk/nish/pull/895))
- runtime: Seed the string hash of every Map and Set (JSON-13) ([#900](https://github.com/amritk/nish/pull/900))
- std: Mark ECT on QUIC datagrams the carriers send (QUIC-10) ([#914](https://github.com/amritk/nish/pull/914))
- std: Nish/term-rate keeps its latency and bandwidth estimates apart on small frames ([#925](https://github.com/amritk/nish/pull/925))

### Performance

- codegen: A foreign call does not resize an array ([#836](https://github.com/amritk/nish/pull/836))
- cli: Link the speed profile in parallel ([#907](https://github.com/amritk/nish/pull/907))
- tests: Link most tests/link programs under a cheaper profile ([#909](https://github.com/amritk/nish/pull/909))
- self: Run the tests/link programs through a worker pool ([#913](https://github.com/amritk/nish/pull/913))
- runtime: Measure nish/sqlite against C on the challenge schema ([#921](https://github.com/amritk/nish/pull/921))
- runtime: A JSON-plain byte class, and JsonWriter's byte writers on it ([#892](https://github.com/amritk/nish/pull/892))

### Changed

- runtime: Split the Node runtime into a host-agnostic core and a Node adapter ([#848](https://github.com/amritk/nish/pull/848))

### Documentation

- Add issue forms that ask for what a fix needs ([#860](https://github.com/amritk/nish/pull/860))
- Make CI's test shards the full-suite gate ([#890](https://github.com/amritk/nish/pull/890))
- security: Bring the audit index in line with the records ([#919](https://github.com/amritk/nish/pull/919))

### Tests

- yaml: Vendor the yaml-test-suite as packed test data ([#849](https://github.com/amritk/nish/pull/849))
- bench: Compare nish/yaml with @amritk/yaml ([#856](https://github.com/amritk/nish/pull/856))
- checker: Pin use after close of a handle and its sibling shapes ([#874](https://github.com/amritk/nish/pull/874))
- security: LibFuzzer harness, sanitizer runtime build, CI fuzz jobs, JSON/URL/regex targets ([#908](https://github.com/amritk/nish/pull/908))
- codegen: An elision-off reference build and a soundness differential ([#897](https://github.com/amritk/nish/pull/897))
- runtime: A proof-shaped program generator and an AddressSanitizer build ([#902](https://github.com/amritk/nish/pull/902))
- std: Nish/term-io pins the restore of mouse and focus, the silent probe and the env overrides ([#928](https://github.com/amritk/nish/pull/928))
- security: Fuzz targets for TLS, QUIC, HPACK, HTTP/1, WebSocket and X.509 ([#910](https://github.com/amritk/nish/pull/910))

### Build

- Regenerate package-lock.json for v0.20.0 ([#835](https://github.com/amritk/nish/pull/835))

### CI

- Seed the interop image from a published release ([#840](https://github.com/amritk/nish/pull/840))
- Split runtime-net three ways and run only the platform's checks on macOS ([#841](https://github.com/amritk/nish/pull/841))
- Cache interop's tshark packages and retry them off the Azure mirror ([#863](https://github.com/amritk/nish/pull/863))
- Disable the macOS jobs ([#865](https://github.com/amritk/nish/pull/865))
- Refuse attacker-facing code that ships without its security record ([#893](https://github.com/amritk/nish/pull/893))

## [0.20.0] - 2026-10-23

### Breaking changes

- cli: Publish to npm as nish instead of @amritk/nish ([#830](https://github.com/amritk/nish/pull/830))

### Added

- net: Use ECN counts in QUIC recovery ([#820](https://github.com/amritk/nish/pull/820))
- net: Run an HTTP server on every core with a prefork supervisor (#478) ([#823](https://github.com/amritk/nish/pull/823))
- std: Ed25519 signatures (RFC 8032) in std/crypto (#788) ([#826](https://github.com/amritk/nish/pull/826))

### Fixed

- net: Count the resets an HTTP/2 server sends against its reset budget ([#809](https://github.com/amritk/nish/pull/809))
- codegen: Reserve libm's C99/C23 names in c-symbols past LLVM 18's table ([#813](https://github.com/amritk/nish/pull/813))
- net: Cap relay peers by a validated address only ([#811](https://github.com/amritk/nish/pull/811))
- checker: Accept a fresh parallelMapInto destination beside captured arrays ([#812](https://github.com/amritk/nish/pull/812))
- checker: Carry NL8001 into data-parallel arrows and offset uses (#629) ([#822](https://github.com/amritk/nish/pull/822))
- net: Decode HPACK into caller-owned storage and bound the HTTP/2 header bomb (#473) ([#825](https://github.com/amritk/nish/pull/825))

### Documentation

- security: Correct the safegcd changelog's ct_asm claim and the off-main anchors in ct-verification.md ([#816](https://github.com/amritk/nish/pull/816))

### Tests

- checker: Pin an unannotated secret(...) of a class written as a const alias or a call result ([#814](https://github.com/amritk/nish/pull/814))
- bench: Print the noise band per crypto row and pin the --validate mismatch ([#817](https://github.com/amritk/nish/pull/817))
- net: Close the lazy-slot acceptance gaps left after #786 ([#819](https://github.com/amritk/nish/pull/819))
- ct: Print each runner's CPU fingerprint and time a same-runner A/A pass ([#827](https://github.com/amritk/nish/pull/827))

### Build

- Drop the stale 0.18.0 platform entries from package-lock.json ([#810](https://github.com/amritk/nish/pull/810))
- deps: Bump the go_modules group across 2 directories with 3 updates ([#803](https://github.com/amritk/nish/pull/803))
- deps: Bump golang.org/x/net from 0.54.0 to 0.60.0 in /bench/crypto/handshake/go in the go_modules group across 1 directory ([#818](https://github.com/amritk/nish/pull/818))

### CI

- Cache the test job's apt packages and bound each download ([#821](https://github.com/amritk/nish/pull/821))
- Drop the PR body attribution check ([#824](https://github.com/amritk/nish/pull/824))

## [0.19.0] - 2026-10-22

### Breaking changes

- crypto: TLS and QUIC one-shot key derivations take and answer Secret ([#665](https://github.com/amritk/nish/pull/665))
- checker: A Secret may be a readonly field of a class whose wipe() wipes it ([#685](https://github.com/amritk/nish/pull/685))
- tls: TlsServer and TlsRecordServer hold their secrets in Secret fields ([#705](https://github.com/amritk/nish/pull/705))
- quic: QuicConnection holds its traffic secrets in Secret fields; quicKeys writes into a caller's slot ([#706](https://github.com/amritk/nish/pull/706))
- checker: Switch on a union's tag, with exhaustiveness ([#798](https://github.com/amritk/nish/pull/798))

### Added

- checker: Warn when a loop drops an allocation on every pass ([#533](https://github.com/amritk/nish/pull/533))
- net: Derive the TLS resumption master secret, completing RFC 8448 §3 ([#539](https://github.com/amritk/nish/pull/539))
- crypto: Run Wycheproof for HMAC and HKDF, and wipe their state ([#542](https://github.com/amritk/nish/pull/542))
- cli: Refuse retained arena memory with --deny-retention ([#544](https://github.com/amritk/nish/pull/544))
- cli: Report where every allocation's memory goes with --emit-arena ([#547](https://github.com/amritk/nish/pull/547))
- checker: Fixes for !xs.length and non-boolean && / || operands, and code-checked nofix cases ([#550](https://github.com/amritk/nish/pull/550))
- crypto: A native-only helper that draws the key and serial for x509MintSelfSigned ([#540](https://github.com/amritk/nish/pull/540))
- checker: Mutex<T>, a lock that owns its data, in nish/threads ([#562](https://github.com/amritk/nish/pull/562))
- checker: Channel<T> of scalars, closed when its senders return, in nish/threads ([#566](https://github.com/amritk/nish/pull/566))
- std: A JSON writer that writes into a byte buffer, in nish/json ([#580](https://github.com/amritk/nish/pull/580))
- std: A streaming JSON tokenizer over u8[], in nish/json-tokenizer ([#582](https://github.com/amritk/nish/pull/582))
- std: Decode JSON into a class and encode it back, with code the compiler writes ([#593](https://github.com/amritk/nish/pull/593))
- runtime: Runtime-aes.c, AES-GCM on AES-NI/PCLMULQDQ and ARMv8 AES/PMULL ([#594](https://github.com/amritk/nish/pull/594))
- checker: Accept `??` on a nullable value ([#596](https://github.com/amritk/nish/pull/596))
- checker: Accept a `?.` chain that ends in `??` ([#603](https://github.com/amritk/nish/pull/603))
- codegen: A builtin that makes a string from a byte range in one allocation ([#606](https://github.com/amritk/nish/pull/606))
- std: Pretty-printed output and a strict non-finite mode for JsonWriter ([#604](https://github.com/amritk/nish/pull/604))
- std: JsonValue, a dynamic JSON tree with lossless numbers, in nish/json-value ([#617](https://github.com/amritk/nish/pull/617))
- codegen: U64, enum and Map fields, and key dispatch by length, in typed JSON ([#622](https://github.com/amritk/nish/pull/622))
- codegen: Renamed and optional-with-default fields, and lossless number fields, in typed JSON ([#630](https://github.com/amritk/nish/pull/630))
- checker: ParallelMap, parallelFrom and arrows that read the enclosing function's consts ([#609](https://github.com/amritk/nish/pull/609))
- checker: Arrow tasks with captures, tasks without a destination, and a seeded Rng ([#644](https://github.com/amritk/nish/pull/644))
- cli: --cpu x86-64-v3 links module and runtime at one CPU level ([#660](https://github.com/amritk/nish/pull/660))
- checker: AtomicI32 and AtomicI64 in nish/threads ([#654](https://github.com/amritk/nish/pull/654))
- checker: Enum member types such as Kind.Array ([#655](https://github.com/amritk/nish/pull/655))
- checker: Strings and scalar arrays cross threads by copy-at-join ([#669](https://github.com/amritk/nish/pull/669))
- net: HTTP/1.1 responses carry a Date header ([#675](https://github.com/amritk/nish/pull/675))
- checker: Discriminated union types ([#682](https://github.com/amritk/nish/pull/682))
- net: HTTP/2 and HTTP/3 responses carry a date field ([#692](https://github.com/amritk/nish/pull/692))
- crypto: HKDF, TLS schedule and QUIC derivations into a held Secret ([#684](https://github.com/amritk/nish/pull/684))
- checker: Guard helpers, thread diagnostics that say what to write, and --fix for them ([#691](https://github.com/amritk/nish/pull/691))
- bench: POST /json-echo, a JSON request body through std/json ([#689](https://github.com/amritk/nish/pull/689))
- bench: The cross-runtime HTTP twins under bench/http-twins ([#677](https://github.com/amritk/nish/pull/677))
- interop: String parameters on declare function ([#695](https://github.com/amritk/nish/pull/695))
- interop: Copy string results out of declare function ([#701](https://github.com/amritk/nish/pull/701))
- interop: ReadCString in nish:unsafe and the literal-null CPtr parameter ([#704](https://github.com/amritk/nish/pull/704))
- std: Read pre_shared_key and write NewSessionTicket in nish/net/tls ([#683](https://github.com/amritk/nish/pull/683))
- std: Seal and open TLS session tickets under a Secret key in nish/net/tls/ticket ([#680](https://github.com/amritk/nish/pull/680))
- std: Nish/bytes, endian reads and writes of integers and doubles in a byte array ([#690](https://github.com/amritk/nish/pull/690))
- interop: U8[] buffer parameters on declare function, with the run-and-count rule ([#709](https://github.com/amritk/nish/pull/709))
- std: Resume TLS 1.3 sessions with tickets in nish/net/tls ([#712](https://github.com/amritk/nish/pull/712))
- net: TcpListenFlags, SO_REUSEPORT on a TCP listener ([#733](https://github.com/amritk/nish/pull/733))
- net: An HTTP router in nish/net/router ([#730](https://github.com/amritk/nish/pull/730))
- checker: Store null through a guard into a string | null slot ([#736](https://github.com/amritk/nish/pull/736))
- bench: The nish HTTP twin registers its routes on nish/net/router ([#741](https://github.com/amritk/nish/pull/741))
- interop: Pass u8[] buffers to C, with the count checked against the length ([#738](https://github.com/amritk/nish/pull/738))
- runtime: TCP_NODELAY on accepted sockets, as tcpListenFlags flag 2 ([#770](https://github.com/amritk/nish/pull/770))
- bench: A TechEmpower-shaped json and plaintext entry, measured against the HTTP twins ([#785](https://github.com/amritk/nish/pull/785))
- std: Nish/net/url, percent-decoding and query-string parsing ([#729](https://github.com/amritk/nish/pull/729))
- checker: Report the `unsafe` capability for nish:unsafe calls ([#773](https://github.com/amritk/nish/pull/773))
- checker: Narrow a discriminated union by testing its tag ([#716](https://github.com/amritk/nish/pull/716))
- runtime: Non-blocking spawn, kill, waitPid, availableParallelism and totalMemory ([#742](https://github.com/amritk/nish/pull/742))

### Fixed

- codegen: Do not hoist a loop's array header across a new whose constructor resizes it ([#541](https://github.com/amritk/nish/pull/541))
- checker: A method of a non-exported class called from another module links ([#543](https://github.com/amritk/nish/pull/543))
- checker: The diagnostic-fix-2 follow-ups — NL9007 wording, uncheckedGet in the range analysis, one-round migration ([#548](https://github.com/amritk/nish/pull/548))
- checker: NL9007 and NL2457 offer only a guard that compiles and is credited ([#552](https://github.com/amritk/nish/pull/552))
- cli: Check the owner of the run cache root and the package root, and take the first executable nish on PATH ([#546](https://github.com/amritk/nish/pull/546))
- checker: Close the constructor hole in scope regions and admit a task's private writes ([#590](https://github.com/amritk/nish/pull/590))
- checker: Admit a scope region's writes to a function's own Map, Set and array contents ([#608](https://github.com/amritk/nish/pull/608))
- codegen: Give a hidden function a symbol C cannot spell ([#616](https://github.com/amritk/nish/pull/616))
- build: Make the size report print the ceilings the runtime-budget gate applies ([#636](https://github.com/amritk/nish/pull/636))
- checker: Let a scoped task read a shared Map or Set, and let only the first panic of a process print ([#621](https://github.com/amritk/nish/pull/621))
- crypto: Wipe AES key schedules, H and ChaCha state with the volatile wipe ([#639](https://github.com/amritk/nish/pull/639))
- checker: Refuse an exported function that takes a C symbol, and spell private ones apart ([#640](https://github.com/amritk/nish/pull/640))
- checker: A moved secret's aliases are moved too ([#642](https://github.com/amritk/nish/pull/642))
- tls: Wipe every key a TLS connection holds when it ends ([#652](https://github.com/amritk/nish/pull/652))
- quic: Wipe a connection's packet keys and AES schedules when a level, generation or connection ends ([#653](https://github.com/amritk/nish/pull/653))
- quic: Wipe the stateless-reset and Retry token keys and the listener seed when the server is released ([#664](https://github.com/amritk/nish/pull/664))
- checker: Every thread refusal ends with the code to write ([#702](https://github.com/amritk/nish/pull/702))
- interop: The wasi host turns off V8 fast API calls itself ([#720](https://github.com/amritk/nish/pull/720))
- checker: Build thread refusal remedies from the program ([#722](https://github.com/amritk/nish/pull/722))
- checker: Reclaim a frame that spawns into a scope, and accept an arena's array handed to its own scope ([#745](https://github.com/amritk/nish/pull/745))
- checker: Refuse an exported function named memory in a wasm build ([#765](https://github.com/amritk/nish/pull/765))
- codegen: Define the struct an imported generic's inferred result names ([#771](https://github.com/amritk/nish/pull/771))
- checker: Refuse an object literal typed as a class with methods ([#774](https://github.com/amritk/nish/pull/774))
- codegen: Keep field-initialiser stores in an empty explicit constructor ([#781](https://github.com/amritk/nish/pull/781))
- checker: Warn NL8003 on a record copy reached through an alias or a helper ([#782](https://github.com/amritk/nish/pull/782))
- checker: Follow aliases of an element reference in NL2290 ([#769](https://github.com/amritk/nish/pull/769))
- net: Enforce QUIC's AEAD limits and detect optimistic ACKs ([#784](https://github.com/amritk/nish/pull/784))
- bench: Prove OpenSSL's portable hash column on SHA-256 first, falling back to SHA-512 ([#795](https://github.com/amritk/nish/pull/795))

### Performance

- std: Skip JSON string bodies with a memchr search ([#532](https://github.com/amritk/nish/pull/532))
- codegen: Release a loop pass whose own string goes to a parts + join callee ([#549](https://github.com/amritk/nish/pull/549))
- cli: Cache the compiled runtime between links ([#557](https://github.com/amritk/nish/pull/557))
- checker: Prove an offset index `xs[i + c]` from a guard on the sum ([#561](https://github.com/amritk/nish/pull/561))
- checker: Warn on an offset index that keeps its bounds check ([#565](https://github.com/amritk/nish/pull/565))
- checker: Prove a computed index from the range of values it can take ([#581](https://github.com/amritk/nish/pull/581))
- runtime: A persistent FIFO worker pool, an affinity-aware core count and NISH_NUM_THREADS ([#586](https://github.com/amritk/nish/pull/586))
- checker: Give a call the length of the fresh array its helper returns ([#595](https://github.com/amritk/nish/pull/595))
- runtime: AES-GCM on AES-NI and PMULL, with the bitsliced path as fallback ([#598](https://github.com/amritk/nish/pull/598))
- checker: Keep a helper's array length through a call that keeps it ([#605](https://github.com/amritk/nish/pull/605))
- codegen: Retune the parallel map's grain for the worker pool ([#607](https://github.com/amritk/nish/pull/607))
- std: Scan JSON string bodies, whitespace and numbers in bulk ([#614](https://github.com/amritk/nish/pull/614))
- std: Test dst's length in parallelMapInto's loop condition, so the element loop vectorises ([#645](https://github.com/amritk/nish/pull/645))
- bench: Measure S3's bar kernels without a nish:simd surface ([#658](https://github.com/amritk/nish/pull/658))
- crypto: P-256 multiplies the base point by a precomputed table ([#663](https://github.com/amritk/nish/pull/663))
- std: Two system calls per keep-alive HTTP/1.1 request, and output buffers borrowed from a pool ([#672](https://github.com/amritk/nish/pull/672))
- std: Pace HTTP/3 in microseconds so loopback responses stop waiting for the next millisecond ([#694](https://github.com/amritk/nish/pull/694))
- runtime: A thread's arena adopts what a worker copied out, and keeps freed memory ([#686](https://github.com/amritk/nish/pull/686))
- codegen: A frame that calls parallelMap reclaims its result when it does not escape ([#703](https://github.com/amritk/nish/pull/703))
- std: A shared byte-buffer pool that zeroes what it takes back ([#688](https://github.com/amritk/nish/pull/688))
- std: HTTP/2 connections borrow their frame buffers from the server's pool ([#711](https://github.com/amritk/nish/pull/711))
- std: QUIC streams borrow their buffers on first use and give them back once acknowledged ([#715](https://github.com/amritk/nish/pull/715))
- std: TLS record buffers are borrowed per connection and wiped when given back ([#713](https://github.com/amritk/nish/pull/713))
- codegen: Free a string map handed to a callee that keeps none of it ([#737](https://github.com/amritk/nish/pull/737))
- runtime: Claim a divided region's pieces as threads finish ([#731](https://github.com/amritk/nish/pull/731))
- std: Build Http1Server's connections on first accept ([#734](https://github.com/amritk/nish/pull/734))
- runtime: Keep the chunk a map element's body grew at one thread ([#743](https://github.com/amritk/nish/pull/743))
- std: Build Http2TlsServer's connections on first accept ([#767](https://github.com/amritk/nish/pull/767))
- std: Build Http3Server's slots on first accept ([#779](https://github.com/amritk/nish/pull/779))
- std: Build TlsTcpServer's and Http1TlsServer's slots on first accept ([#777](https://github.com/amritk/nish/pull/777))
- crypto: Invert P-256's nonce by constant-time safegcd instead of Fermat ([#780](https://github.com/amritk/nish/pull/780))
- bench: Bind WebTransport on a slot's first accept, and record what each pool costs at start-up ([#786](https://github.com/amritk/nish/pull/786))

### Changed

- std: Give std/crypto/aes.ts four private seams, each called from one place ([#592](https://github.com/amritk/nish/pull/592))

### Documentation

- Record that WP38's --cpu bar is met once the noise is measured ([#527](https://github.com/amritk/nish/pull/527))
- security: Record the readdirSync listing fixes from #520 in CG-5 ([#529](https://github.com/amritk/nish/pull/529))
- Record that WP38's S4, the lexer on indexOfAny, is declined for now ([#530](https://github.com/amritk/nish/pull/530))
- Record WP38 S1's bench/json measurement ([#538](https://github.com/amritk/nish/pull/538))
- interop: Plan WP27 S3, strings across the C boundary ([#545](https://github.com/amritk/nish/pull/545))
- security: Recount the README rows after the sweep ([#551](https://github.com/amritk/nish/pull/551))
- Record six review lessons in CLAUDE.md ([#553](https://github.com/amritk/nish/pull/553))
- Record the issue-sweep-2 review lessons and correct two stale records ([#554](https://github.com/amritk/nish/pull/554))
- Name the wasi section, not the web filter, as the check that links src/ as nish.wasm ([#556](https://github.com/amritk/nish/pull/556))
- Restate WP38's S3 bar after checking a portable-SIMD benchmark against LLVM 18 ([#558](https://github.com/amritk/nish/pull/558))
- threads: Decide WP29 P3, the lock and the channel ([#560](https://github.com/amritk/nish/pull/560))
- Record three review lessons from the runtime cache in CLAUDE.md ([#563](https://github.com/amritk/nish/pull/563))
- threads: Mark WP29 P3 built, with a measured example ([#568](https://github.com/amritk/nish/pull/568))
- Name the checker's recurring escape routes, and where a Measured figure comes from ([#569](https://github.com/amritk/nish/pull/569))
- Plan the HTTP server beyond the relay, from a TechEmpower entry to every version ([#578](https://github.com/amritk/nish/pull/578))
- guide: Add the user guide skeleton and its Scalar config ([#576](https://github.com/amritk/nish/pull/576))
- guide: Write the error handling, generics, modules and memory pages ([#587](https://github.com/amritk/nish/pull/587))
- guide: Write the CLI, standard library, interop and threads pages ([#583](https://github.com/amritk/nish/pull/583))
- Require the user guide to move with the language ([#585](https://github.com/amritk/nish/pull/585))
- guide: Write the getting-started pages ([#589](https://github.com/amritk/nish/pull/589))
- simd: Measure AES-GCM and write WP38's S5 row with its bar ([#584](https://github.com/amritk/nish/pull/584))
- guide: Write the language basics pages ([#588](https://github.com/amritk/nish/pull/588))
- Mark the optional-chain stage of the nullish plan completed ([#623](https://github.com/amritk/nish/pull/623))
- bench: Re-record json-compare on main after the json-parity stages ([#632](https://github.com/amritk/nish/pull/632))
- bench: Nish/threads against Rust and Go on the same parallel kernels ([#615](https://github.com/amritk/nish/pull/615))
- simd: Plan S6, the JSON tokenizer on vectors and Eisel-Lemire ([#634](https://github.com/amritk/nish/pull/634))
- Record the AES-GCM kernel run's conventions in CLAUDE.md ([#633](https://github.com/amritk/nish/pull/633))
- wp38: Measure what reading every --cpu level costs, and recommend S2, S3a and S7 ([#638](https://github.com/amritk/nish/pull/638))
- bench: Re-time the bitsliced AES fallback against the ce9d394 baseline ([#637](https://github.com/amritk/nish/pull/637))
- Record the worker pool's ceiling, the AES fallback's drift caveat, and the moved-fact rule ([#647](https://github.com/amritk/nish/pull/647))
- wp38: Take Q7 to Q9, record S7 as built by #561, and plan S3a and the --cpu flag ([#650](https://github.com/amritk/nish/pull/650))
- crypto: P-256's share of a TLS 1.3 handshake, the baseline and the bar ([#641](https://github.com/amritk/nish/pull/641))
- crypto: P-256's fixed-base table against the bar ([#666](https://github.com/amritk/nish/pull/666))
- security: Anchor the P-256 comb's record at 6e11fa6 ([#667](https://github.com/amritk/nish/pull/667))
- security: Threat model for TLS 1.3 session resumption ([#635](https://github.com/amritk/nish/pull/635))
- perf: Measure a 64x64-to-128 multiply on Poly1305; the bar is missed on wasm32 ([#687](https://github.com/amritk/nish/pull/687))
- guide: Which thread tool to reach for, and the finished thread surface ([#697](https://github.com/amritk/nish/pull/697))
- bench: Every HTTP server through every scenario, interleaved ([#698](https://github.com/amritk/nish/pull/698))
- security: Cite the link-test check by its template in QUIC-1 ([#707](https://github.com/amritk/nish/pull/707))
- interop: Design u8[] buffers and owned handles across declare function ([#679](https://github.com/amritk/nish/pull/679))
- WP42, a multi-core server from pre-forked processes ([#726](https://github.com/amritk/nish/pull/726))
- interop: Point the WASI host's fast-call flag at its tracking issue ([#735](https://github.com/amritk/nish/pull/735))
- Extend the guide-update rule in testing.md and ARCHITECTURE.md past constructs ([#747](https://github.com/amritk/nish/pull/747))
- Design streaming file reads ([#764](https://github.com/amritk/nish/pull/764))
- WP45, name resolution for nish:net — getaddrinfo, a stub resolver, or both ([#766](https://github.com/amritk/nish/pull/766))
- Write WP37's note, the OS sandbox ([#755](https://github.com/amritk/nish/pull/755))
- plan: Stage WP33 R3 and R4, the runtime split by host and --emit-ts ([#778](https://github.com/amritk/nish/pull/778))
- runtime: Weigh regions, arena reset and refcounting for long-running servers ([#768](https://github.com/amritk/nish/pull/768))
- perf: Record the handshake-time baseline and the bar for P-256's scalar inversion ([#772](https://github.com/amritk/nish/pull/772))
- perf: Read the P-256 inversion bar on main ([#796](https://github.com/amritk/nish/pull/796))
- self: Trim CLAUDE.md to the rules every session needs ([#804](https://github.com/amritk/nish/pull/804))

### Tests

- ct: Hold the x25519 timing to its domain and re-measure CT-13 ([#537](https://github.com/amritk/nish/pull/537))
- std: Compare indexOfAny's non-ASCII byte offset between native and --profile wasi ([#536](https://github.com/amritk/nish/pull/536))
- std: Test262- and V8-derived JSON conformance, and the JSONTestSuite round trip through the writer ([#600](https://github.com/amritk/nish/pull/600))
- std: JSON against serde_json, simdjson, yyjson, RapidJSON and Go on the same machine ([#601](https://github.com/amritk/nish/pull/601))
- std: Hold the JSON conformance corpus's indented cases to JSON.stringify, and render the json-value cookbook entry ([#631](https://github.com/amritk/nish/pull/631))
- checker: Pin that a guard on one array's length does not prove an offset access into another ([#659](https://github.com/amritk/nish/pull/659))
- std: An h2load harness for HTTP/3 latency, and the cause of the 1 ms stalls ([#676](https://github.com/amritk/nish/pull/676))
- interop: --slots sizes every pool, and the harness that measures memory and throughput ([#693](https://github.com/amritk/nish/pull/693))
- bench: Time the bun-http-framework-benchmark routes, Elysia, Hono and startup ([#723](https://github.com/amritk/nish/pull/723))
- checker: Pin every route by which sibling scopes share a lock, an atomic or a destination ([#727](https://github.com/amritk/nish/pull/727))
- interop: Curl and Chromium resume a TLS 1.3 session ([#725](https://github.com/amritk/nish/pull/725))
- bench: A --cores mode for bench/http.mjs and N-core twins ([#728](https://github.com/amritk/nish/pull/728))
- interop: The loopback client sends nothing after a CONNECTION_CLOSE ([#739](https://github.com/amritk/nish/pull/739))
- std: Pin Http2TlsServer's start-up bytes ([#787](https://github.com/amritk/nish/pull/787))
- bench: Add the crypto twin harness with the hash kernels ([#776](https://github.com/amritk/nish/pull/776))
- bench: Re-take the Rust and Go parallel table and add an atomic par-histogram ([#746](https://github.com/amritk/nish/pull/746))
- self: Keep the checked goldens one file per module, with body-relative lines ([#797](https://github.com/amritk/nish/pull/797))
- bench: Accept any crypto family's main.ts in the --only crypto forwarding check ([#802](https://github.com/amritk/nish/pull/802))
- bench: Time one full TLS 1.3 and one QUIC handshake against the twins ([#792](https://github.com/amritk/nish/pull/792))
- bench: Time X25519, P-256, Ed25519 and X.509 against the twins ([#793](https://github.com/amritk/nish/pull/793))
- bench: Time AES-128/256-GCM and ChaCha20-Poly1305 against the twins ([#794](https://github.com/amritk/nish/pull/794))
- ct: Settle the ladderStep (CT-13) and macEqual timing readings ([#775](https://github.com/amritk/nish/pull/775))

### Build

- Regenerate package-lock.json for v0.18.0 ([#526](https://github.com/amritk/nish/pull/526))

### CI

- test: Deal the test shards by measured cost ([#724](https://github.com/amritk/nish/pull/724))
- Run runtime-net.c's Darwin branch on a macOS runner ([#754](https://github.com/amritk/nish/pull/754))
- Add npm run sync-main and run CI in the merge queue ([#801](https://github.com/amritk/nish/pull/801))

### Internal

- Compact agent sessions at 200k and cut the calls a pull request spends ([#648](https://github.com/amritk/nish/pull/648))

## [0.18.0] - 2026-10-09

### Added

- checker: Add `Math.clz32`, the leading zero bits of a 32-bit integer ([#511](https://github.com/amritk/nish/pull/511))
- runtime: Find the first byte of a set with 16-byte vectors, chosen at run time ([#518](https://github.com/amritk/nish/pull/518))
- runtime: Accept a start position in s.indexOf ([#513](https://github.com/amritk/nish/pull/513))
- std: IndexOfAny in nish/text, lowered onto the runtime kernel ([#519](https://github.com/amritk/nish/pull/519))
- net: The relay in Nish, with N9's soak ([#488](https://github.com/amritk/nish/pull/488))
- std: Read several JSON fields in one scan with jsonFields ([#509](https://github.com/amritk/nish/pull/509))

### Fixed

- cli: Refuse --target together with --fix ([#496](https://github.com/amritk/nish/pull/496))
- cli: Report a missing Nish entry point once per import ([#501](https://github.com/amritk/nish/pull/501))
- runtime: Link Math.min and Math.max of a float on freestanding wasm32 ([#510](https://github.com/amritk/nish/pull/510))
- net: Resend the server's handshake flight on two datagrams per probe, and early when the client shows it lacks it ([#514](https://github.com/amritk/nish/pull/514))

### Performance

- std: Compare JSON keys in place in jsonField ([#499](https://github.com/amritk/nish/pull/499))
- codegen: Keep the per-pass release when a pushed string is only joined ([#500](https://github.com/amritk/nish/pull/500))
- net: Keep nothing per QUIC handshake (H3-1, QUIC-3's remainder) ([#492](https://github.com/amritk/nish/pull/492))
- crypto: Sign P-256 over caller-owned scratch, so a handshake's signature keeps nothing ([#512](https://github.com/amritk/nish/pull/512))
- net: Let the QUIC listener read a window and answer into scratch, so an unowned datagram keeps nothing (H3-3) ([#515](https://github.com/amritk/nish/pull/515))
- codegen: A value stored into a returned fresh array is returned with it ([#520](https://github.com/amritk/nish/pull/520))

### Documentation

- security: Recompute the README rows and Total from the records ([#504](https://github.com/amritk/nish/pull/504))
- Propose WP38, SIMD ([#508](https://github.com/amritk/nish/pull/508))
- Record WP38's decisions and its S0 baselines ([#517](https://github.com/amritk/nish/pull/517))
- Record that WP38's --cpu flag is declined for now ([#521](https://github.com/amritk/nish/pull/521))
- net: Record what the interop job proves in WP34's lane table ([#523](https://github.com/amritk/nish/pull/523))

### Tests

- differential: Retire the two declared IR differences the 0.17.0 seed carries ([#497](https://github.com/amritk/nish/pull/497))
- net: Move net_http1 and net_websocket off Arena.mark/Arena.release ([#502](https://github.com/amritk/nish/pull/502))
- net: A Nish server and a Nish client over loopback, every carrier ([#489](https://github.com/amritk/nish/pull/489))
- net: Retry a failed interop runner case once, and allow the relay soak one arena-sized step ([#525](https://github.com/amritk/nish/pull/525))

### CI

- release: Merge the lockfile pull request from the job that opens it ([#505](https://github.com/amritk/nish/pull/505))
- Split the two slow jobs four ways and stop every job at 15 minutes ([#506](https://github.com/amritk/nish/pull/506))
- The interop job — quic-interop-runner, h2spec, curl and Chrome ([#487](https://github.com/amritk/nish/pull/487))

## [0.17.0] - 2026-10-06

### Breaking changes

- checker: Add `Secret<T>`, key material the checker keeps in and wipes ([#418](https://github.com/amritk/nish/pull/418))
- codegen: Make signed integer overflow a checked panic by default ([#426](https://github.com/amritk/nish/pull/426))

### Added

- std: HKDF-Expand-Label for TLS 1.3 and QUIC ([#398](https://github.com/amritk/nish/pull/398))
- runtime: A secure-wipe builtin the optimiser cannot drop ([#417](https://github.com/amritk/nish/pull/417))
- runtime: Nish:net tcpConnect — the client half of TCP ([#411](https://github.com/amritk/nish/pull/411))
- checker: Add using a = arena(), a checked arena bracket ([#420](https://github.com/amritk/nish/pull/420))
- cli: Carry a machine-applicable fix on a diagnostic, and apply it with nish --fix ([#421](https://github.com/amritk/nish/pull/421))
- checker: Report the capabilities each function, module and package can reach ([#423](https://github.com/amritk/nish/pull/423))
- std: Nish/net/tls — the TLS 1.3 server handshake, reproducing RFC 8448 §3 ([#407](https://github.com/amritk/nish/pull/407))
- checker: Add nish:unsafe and scope the unsafe flags to the entry package ([#422](https://github.com/amritk/nish/pull/422))
- cli: Builtins for the owner checks, and a cryptographic run-cache name (CLI-8) ([#425](https://github.com/amritk/nish/pull/425))
- cli: Fix truthiness, String(n), Map.get and call-site type arguments mechanically ([#431](https://github.com/amritk/nish/pull/431))
- std: Nish/net/quic-packet — QUIC packets, Initial secrets and header protection ([#404](https://github.com/amritk/nish/pull/404))
- cli: Fix export default, export lists, type-only imports and fs imports mechanically ([#429](https://github.com/amritk/nish/pull/429))
- std: Nish/net/hpack — HPACK with Huffman ([#406](https://github.com/amritk/nish/pull/406))
- checker: Record every panic site with its kind, and --emit-panics ([#424](https://github.com/amritk/nish/pull/424))
- checker: Deprecate Arena.release and Arena.reset in favour of using a = arena() ([#428](https://github.com/amritk/nish/pull/428))
- std: Nish/net/http1 and nish/net/websocket — the HTTP/1.1 parser and RFC 6455 framing ([#399](https://github.com/amritk/nish/pull/399))
- std: Nish/net/tls records over TCP ([#437](https://github.com/amritk/nish/pull/437))
- std: Nish/net/quic — QUIC connections, the handshake and stream data ([#441](https://github.com/amritk/nish/pull/441))
- std: Nish/net/quic — Retry, version negotiation, stateless reset, idle timeout and key update ([#444](https://github.com/amritk/nish/pull/444))
- checker: --deny-panics and noPanic refuse every remaining panic site ([#443](https://github.com/amritk/nish/pull/443))
- checker: Let a nish:unsafe import opt uncheckedGet and uncheckedSet into the no-panic scope ([#455](https://github.com/amritk/nish/pull/455))
- checker: Refuse a program that reaches a capability its policy does not grant ([#452](https://github.com/amritk/nish/pull/452))
- cli: Migrate --unchecked-indexing to uncheckedGet and uncheckedSet with nish --fix ([#459](https://github.com/amritk/nish/pull/459))
- cli: Fix an index not proven in range with a panic guard ([#460](https://github.com/amritk/nish/pull/460))
- net: HTTP/2 frames, streams and flow control ([#465](https://github.com/amritk/nish/pull/465))
- net: QUIC loss recovery, PTO, NewReno and pacing ([#466](https://github.com/amritk/nish/pull/466))
- net: QPACK with the static table and dynamic capacity 0 ([#464](https://github.com/amritk/nish/pull/464))
- net: The HTTP/1.1 server on nish:net ([#468](https://github.com/amritk/nish/pull/468))
- net: QUIC streams, DATAGRAM frames and GSO batching ([#469](https://github.com/amritk/nish/pull/469))
- net: HTTP/3 on QUIC streams ([#470](https://github.com/amritk/nish/pull/470))
- net: WebTransport over HTTP/3 ([#471](https://github.com/amritk/nish/pull/471))

### Fixed

- runtime: Build the wasi profile against a libc without realpath ([#396](https://github.com/amritk/nish/pull/396))
- checker: Type an object literal in an `I | null` context as the struct, not the union ([#401](https://github.com/amritk/nish/pull/401))
- checker: Prove a literal receiver's slice in range so NL8002 stays quiet ([#400](https://github.com/amritk/nish/pull/400))
- runtime: Remaining runtime hardening (RT-10..RT-13) and shim O_NOFOLLOW parity ([#405](https://github.com/amritk/nish/pull/405))
- checker: Refuse push and pop on typed arrays reached through Map/Set reads, generics and imported aliases ([#409](https://github.com/amritk/nish/pull/409))
- codegen: Close CG-2, CG-3, CG-4, CG-8 and CG-10 ([#427](https://github.com/amritk/nish/pull/427))
- checker: Read the root package's `nish` field strictly ([#458](https://github.com/amritk/nish/pull/458))
- net: Wake a paced HTTP/3 slot at the pacer's time, not twice it ([#490](https://github.com/amritk/nish/pull/490))
- crypto: Give the minted self-signed certificate the extensions Chrome requires ([#491](https://github.com/amritk/nish/pull/491))

### Performance

- checker: Credit a panic or process.exit guard in the range analysis ([#457](https://github.com/amritk/nish/pull/457))
- net: A TLS handshake that keeps its state in the slot ([#467](https://github.com/amritk/nish/pull/467))

### Documentation

- Add the secret-wipe and generated-golden rules to CLAUDE.md ([#391](https://github.com/amritk/nish/pull/391))
- self: Write down the builtin and mutation-check conventions, and bring the security records up to date ([#449](https://github.com/amritk/nish/pull/449))
- codegen: Describe checked signed overflow where the cookbook and README still said nsw ([#454](https://github.com/amritk/nish/pull/454))
- Condense the landed work-package notes and bring the plans and references up to date ([#462](https://github.com/amritk/nish/pull/462))

### Tests

- Constant-time check plumbing (CT-14, CT-15), a narrower nish-cmp declaration, and record corrections ([#397](https://github.com/amritk/nish/pull/397))
- Declare the HKDF-Expand-Label nish-cmp differences against 0.16.0 ([#403](https://github.com/amritk/nish/pull/403))
- Pin the AWFY Storage and List peak-RSS results ([#408](https://github.com/amritk/nish/pull/408))
- runtime: Exercise nish:net's dual-stack IPv6 path, and correct its error-rule wording ([#402](https://github.com/amritk/nish/pull/402))
- self: Let the stage-1 fuzz differential declare an intended IR change, and run it in CI ([#448](https://github.com/amritk/nish/pull/448))
- Run the wasi checks in CI, pin the shim's symlink refusal, and bound every native run ([#450](https://github.com/amritk/nish/pull/450))

### Build

- Regenerate package-lock.json for v0.16.0 ([#392](https://github.com/amritk/nish/pull/392))

## [0.16.0] - 2026-10-02

### Added

- std: Export x509DerSignatureRS, and run P-256's Wycheproof cases through it ([#361](https://github.com/amritk/nish/pull/361))
- checker: Refuse import.meta by its rule, not NL0001 ([#365](https://github.com/amritk/nish/pull/365))
- checker: Refuse computed keys and object spread by their rule, not NL0001 ([#371](https://github.com/amritk/nish/pull/371))

### Fixed

- checker: Refuse a duplicate type parameter and name the empty statement's rule ([#364](https://github.com/amritk/nish/pull/364))
- crypto: Audit and harden ChaCha20-Poly1305 and AES-GCM ([#372](https://github.com/amritk/nish/pull/372))
- crypto: Audit and harden SHA-2, HMAC, HKDF, ct and base64url ([#375](https://github.com/amritk/nish/pull/375))
- crypto: Audit and harden P-256 ECDSA and X25519 ([#373](https://github.com/amritk/nish/pull/373))
- crypto: Audit and harden the DER, PEM and X.509 parsers ([#376](https://github.com/amritk/nish/pull/376))
- codegen: Audit bounds-check elimination and emitted attributes ([#380](https://github.com/amritk/nish/pull/380))
- cli: Audit nish run's cache and the compiler's file and process handling ([#379](https://github.com/amritk/nish/pull/379))
- runtime: Audit the C runtime for memory safety and OS misuse ([#383](https://github.com/amritk/nish/pull/383))
- build: Audit install, launcher, seed fetch and release workflows ([#381](https://github.com/amritk/nish/pull/381))

### Documentation

- Record the parser run as built, quote NL2038 whole, and make a failed expect stop a parse path ([#359](https://github.com/amritk/nish/pull/359))
- Record what the WP34 crypto lane taught about goldens, provenance, measurements and PR bodies ([#369](https://github.com/amritk/nish/pull/369))
- Add SECURITY.md and the audit index ([#384](https://github.com/amritk/nish/pull/384))

### Tests

- Export NISH_BOOTSTRAP from the session-start hook, so a session's npm test runs nish-cmp ([#366](https://github.com/amritk/nish/pull/366))
- Type-check the interop declarations in one tsc program instead of eight spawns ([#367](https://github.com/amritk/nish/pull/367))
- Run each golden case's whole pipeline in parallel ([#374](https://github.com/amritk/nish/pull/374))
- crypto: Prove the constant-time checks catch what they claim ([#377](https://github.com/amritk/nish/pull/377))

### Build

- Regenerate package-lock.json for v0.15.0 ([#360](https://github.com/amritk/nish/pull/360))

### CI

- Keep the compiler npm test built instead of linking it twice ([#368](https://github.com/amritk/nish/pull/368))
- Delegate the test job's fixed point to the bootstrap row ([#370](https://github.com/amritk/nish/pull/370))

## [0.15.0] - 2026-09-30

### Breaking changes

- checker: Refuse push and pop on the typed-array names ([#335](https://github.com/amritk/nish/pull/335))

### Added

- std: ChaCha20-Poly1305 and ChaCha20 header protection in nish/crypto/chacha20poly1305 ([#332](https://github.com/amritk/nish/pull/332))
- runtime: Nish:net with a runtime-net.c unit and non-blocking TCP ([#341](https://github.com/amritk/nish/pull/341))
- std: Bitsliced AES-128 and AES-256 with GCM in nish/crypto/aes ([#340](https://github.com/amritk/nish/pull/340))
- std: P-256 ECDSA with RFC 6979 nonces in nish/crypto/p256 ([#336](https://github.com/amritk/nish/pull/336))
- runtime: Nish:net UDP with GSO, GRO, ECN and SO_REUSEPORT ([#343](https://github.com/amritk/nish/pull/343))
- checker: Refuse forbidden import and export forms by their rule, not NL0001 ([#337](https://github.com/amritk/nish/pull/337))
- std: DER, PEM and X.509, and a self-signed P-256 certificate, in nish/crypto/x509 ([#346](https://github.com/amritk/nish/pull/346))
- runtime: Nish:net readiness loop that wakes on sockets and SIGTERM ([#349](https://github.com/amritk/nish/pull/349))

### Fixed

- checker: Retire NL8011 and stop NL8008 on a constant shift ([#329](https://github.com/amritk/nish/pull/329))

### Documentation

- Mark WP34 N1, N2, N3 and N6 built and bring MASTER_PLAN §9 up to date ([#328](https://github.com/amritk/nish/pull/328))
- Make the portability rows and wp33's status match the code ([#327](https://github.com/amritk/nish/pull/327))
- checker: Pin readFileBytesSync's refusals and fix the fill and i64-literal rules ([#331](https://github.com/amritk/nish/pull/331))
- Warn against production use and say how early Nish is ([#344](https://github.com/amritk/nish/pull/344))

### Tests

- std: Verify the X25519 ladder by disassembly, pin SHA-384/512's 448-bit vector, and time the constant-time code weekly ([#339](https://github.com/amritk/nish/pull/339))
- std: Run every vector in the f64 twins of chacha20poly1305, aes and p256 ([#350](https://github.com/amritk/nish/pull/350))
- std: Hold P-256's field multiply and window step to the disassembly check ([#354](https://github.com/amritk/nish/pull/354))

### Build

- Regenerate package-lock.json for v0.14.0 ([#319](https://github.com/amritk/nish/pull/319))

### CI

- release: Gate every std/crypto module in the release presence checks, and list the new modules ([#345](https://github.com/amritk/nish/pull/345))

## [0.14.0] - 2026-09-29

### Breaking changes

- checker: Refuse forbidden statements by their rule, not NL0001 ([#292](https://github.com/amritk/nish/pull/292))

### Added

- checker: Export an enum and import it into another module ([#296](https://github.com/amritk/nish/pull/296))
- std: X25519 in nish/crypto/x25519 ([#289](https://github.com/amritk/nish/pull/289))
- std: SHA-384 and SHA-512 in nish/crypto/sha512 ([#291](https://github.com/amritk/nish/pull/291))
- std: A constant-time compare and base64url in nish/crypto ([#294](https://github.com/amritk/nish/pull/294))
- std: SHA-256 in nish/crypto/sha256 ([#288](https://github.com/amritk/nish/pull/288))
- checker: The portability diagnostic class, NL8xxx, behind --warn-portability ([#293](https://github.com/amritk/nish/pull/293))
- std: HMAC and HKDF over SHA-256 and SHA-384 in nish/crypto ([#298](https://github.com/amritk/nish/pull/298))
- checker: Portability warnings for integer and libm divergences ([#301](https://github.com/amritk/nish/pull/301))
- checker: Export a type alias and import it into another module ([#300](https://github.com/amritk/nish/pull/300))
- checker: Portability warnings for record copies into arrays and stores over a live element ([#302](https://github.com/amritk/nish/pull/302))
- checker: Portability warnings where UTF-8 string offsets meet an outside fact ([#304](https://github.com/amritk/nish/pull/304))
- checker: Byte plumbing — u8[] set and fill, readFileBytesSync ([#295](https://github.com/amritk/nish/pull/295))
- codegen: Constant-time ctSelect and ctEq behind an optimisation barrier ([#310](https://github.com/amritk/nish/pull/310))
- checker: Refuse forbidden expressions by their rule, not NL0001 ([#311](https://github.com/amritk/nish/pull/311))
- checker: Refuse forbidden declarations by their rule, not NL0001 ([#313](https://github.com/amritk/nish/pull/313))
- checker: Refuse forbidden function and binding forms by their rule, not NL0001 ([#314](https://github.com/amritk/nish/pull/314))
- runtime: Date.now, crypto.getRandomValues, statMtimeSync and a signal descriptor ([#312](https://github.com/amritk/nish/pull/312))
- checker: Refuse forbidden class, interface and enum forms by their rule, not NL0001 ([#315](https://github.com/amritk/nish/pull/315))

### Fixed

- checker: A refused const reports once, not at every later use ([#290](https://github.com/amritk/nish/pull/290))
- codegen: Fold a negated integer literal into its constant ([#297](https://github.com/amritk/nish/pull/297))

### Documentation

- Make the RUN_UNDER_NODE command call main ([#285](https://github.com/amritk/nish/pull/285))
- std: Document nish/crypto and list it where the library is listed ([#299](https://github.com/amritk/nish/pull/299))
- Agent guidelines for runtime units, self-golden conflicts and reviews ([#318](https://github.com/amritk/nish/pull/318))

### Tests

- checker: Pin the T | null twins of the keeps-proof refusals ([#286](https://github.com/amritk/nish/pull/286))
- std: Hold modules in std/ subdirectories to the same gates as top-level ones ([#287](https://github.com/amritk/nish/pull/287))

### Build

- Regenerate package-lock.json for v0.13.0 ([#284](https://github.com/amritk/nish/pull/284))

## [0.13.0] - 2026-09-28

### Breaking changes

- runtime: Rename every tracked path to kebab-case ([#251](https://github.com/amritk/nish/pull/251))
- Move the compiler from self/ to src/ ([#256](https://github.com/amritk/nish/pull/256))

### Added

- checker: Ranged integer types ([#261](https://github.com/amritk/nish/pull/261))
- checker: Threads P2, using s = scope() and s.spawn(fn, arg) ([#262](https://github.com/amritk/nish/pull/262))
- interop: Ranged parameters at the host boundary ([#273](https://github.com/amritk/nish/pull/273))

### Fixed

- interop: ParallelReduce under Node, and NL2348 at the call for a non-scalar reduce ([#259](https://github.com/amritk/nish/pull/259))
- checker: A surrogate-pair escape is the code point it spells ([#258](https://github.com/amritk/nish/pull/258))
- checker: A stored Result is not a discard, and Map of Result compiles ([#260](https://github.com/amritk/nish/pull/260))
- checker: A proof never leaves a proof consumer, and an assignment ends a narrowing in an && chain ([#265](https://github.com/amritk/nish/pull/265))
- checker: A misplaced numeric separator is refused in TypeScript's words ([#264](https://github.com/amritk/nish/pull/264))
- codegen: A parameter or local named like an emitter label compiles ([#269](https://github.com/amritk/nish/pull/269))
- checker: A binary, octal, exponent or separated literal reads its true value ([#270](https://github.com/amritk/nish/pull/270))
- checker: A numeric literal with a leading zero is refused in TypeScript's words ([#272](https://github.com/amritk/nish/pull/272))

### Performance

- checker: Prove range entries and index through declared ranges ([#268](https://github.com/amritk/nish/pull/268))

### Changed

- Apply Biome's autofixes ([#252](https://github.com/amritk/nish/pull/252))
- Clear the lint backlog by hand, and make every function an arrow ([#253](https://github.com/amritk/nish/pull/253))
- Format the tree with Biome, without semicolons ([#254](https://github.com/amritk/nish/pull/254))

### Documentation

- Open the README with what the name stands for, and mark stage0's src/ citations ([#250](https://github.com/amritk/nish/pull/250))
- wp31: Record the ranged-integer measurements ([#274](https://github.com/amritk/nish/pull/274))
- Plan the round trip between TypeScript and Nish, at zero native cost ([#276](https://github.com/amritk/nish/pull/276))
- wp34: Plan a network stack in std, starting with a relay ([#277](https://github.com/amritk/nish/pull/277))

### Build

- Regenerate package-lock.json for v0.12.0 ([#248](https://github.com/amritk/nish/pull/248))
- Make every lint rule an error, and add the checks a clean tree allows ([#255](https://github.com/amritk/nish/pull/255))

## [0.12.0] - 2026-09-26

### Added

- codegen: One probe for has/get/set on one key, and nish/map's reserve and getOrInsert ([#239](https://github.com/amritk/nish/pull/239))
- self: Make semicolons optional, by TypeScript's insertion rule ([#242](https://github.com/amritk/nish/pull/242))
- cli: Nish run, and a shebang line so a program runs as a script ([#245](https://github.com/amritk/nish/pull/245))

### Fixed

- codegen: Store a -0 Map key or Set element as +0, as JavaScript does ([#247](https://github.com/amritk/nish/pull/247))

### Documentation

- bench: Measure Map and Set against Node and the unordered layout ([#244](https://github.com/amritk/nish/pull/244))

### CI

- release: Regenerate the lockfile after publishing the platform packages ([#240](https://github.com/amritk/nish/pull/240))

### Internal

- Set the lint rules and the runbook for the naming cleanup ([#243](https://github.com/amritk/nish/pull/243))

## [0.11.0] - 2026-09-26

### Added

- checker: Compile-time function parameters, monomorphised per callee ([#213](https://github.com/amritk/nish/pull/213))
- checker: ParallelMapInto and parallelReduce from nish/threads ([#219](https://github.com/amritk/nish/pull/219))
- codegen: Allocating parallel bodies, a cost-sized grain and the NL9012 warning ([#223](https://github.com/amritk/nish/pull/223))
- checker: The global Map and Set, backed by std/collections.ts ([#229](https://github.com/amritk/nish/pull/229))
- checker: Map.get, typed V | undefined and narrowed as TypeScript does ([#232](https://github.com/amritk/nish/pull/232))
- codegen: For...of over Map keys() and values() and over a Set ([#237](https://github.com/amritk/nish/pull/237))

### Performance

- codegen: Give a function the arena scope when only its callees allocate ([#210](https://github.com/amritk/nish/pull/210))
- checker: A passed bounds check proves the same index on the same array ([#209](https://github.com/amritk/nish/pull/209))
- codegen: Keep a field array's header live across element stores ([#208](https://github.com/amritk/nish/pull/208))
- codegen: Give array header loads and stores their own TBAA subtree ([#220](https://github.com/amritk/nish/pull/220))
- codegen: Reclaim a loop iteration's temporaries when nothing outlives the pass ([#221](https://github.com/amritk/nish/pull/221))
- self: Fingerprints and stored hashes in StringMap ([#228](https://github.com/amritk/nish/pull/228))
- checker: Prove an index in range from what every call site guarantees ([#222](https://github.com/amritk/nish/pull/222))
- codegen: Store a fixed-length array field inside its object ([#230](https://github.com/amritk/nish/pull/230))
- checker: Cut the call-site ranges pass to the walks that can move a proof ([#236](https://github.com/amritk/nish/pull/236))

### Changed

- codegen: Record the shared write that denies a function purity ([#212](https://github.com/amritk/nish/pull/212))

### Documentation

- bench: The WP32 Map design note and the layout prototypes ([#227](https://github.com/amritk/nish/pull/227))
- Carry the licence of every third-party copy, and make agents keep it ([#231](https://github.com/amritk/nish/pull/231))
- bench: Are We Fast Yet after round 2 ([#238](https://github.com/amritk/nish/pull/238))

### Tests

- bench: The Are We Fast Yet ports as benchmarks and regression cases ([#214](https://github.com/amritk/nish/pull/214))
- bench: Fail the suite when a benchmark executes more instructions than its baseline ([#218](https://github.com/amritk/nish/pull/218))

### Build

- release: Publish to npm by trusted publishing ([#205](https://github.com/amritk/nish/pull/205))

## [0.10.0] - 2026-09-24

### Breaking changes

- compilation: Module and package identity is the real path ([#202](https://github.com/amritk/nish/pull/202))
- checker: Reserve the type name integer for ranged integers ([#201](https://github.com/amritk/nish/pull/201))

### Added

- checker: NL9010 advises reordering the fields a class adds after its interface prefix ([#196](https://github.com/amritk/nish/pull/196))

### Fixed

- checker: Name the instantiation, not the template, in new-expression diagnostics and the checked dump ([#187](https://github.com/amritk/nish/pull/187))
- checker: Same-named interfaces and classes across modules keep their identity ([#191](https://github.com/amritk/nish/pull/191))
- codegen: A function whose unproven charCodeAt can panic is not willreturn ([#189](https://github.com/amritk/nish/pull/189))
- checker: Bounds proofs see continue edges, lazy Result arguments and whole-record stores ([#190](https://github.com/amritk/nish/pull/190))
- checker: Refuse two same-named classes or interfaces in one package ([#197](https://github.com/amritk/nish/pull/197))

### Documentation

- plan: M4, the reference is frozen and 1.0 is next ([#203](https://github.com/amritk/nish/pull/203))
- plan: Nish stays on 0.x until its maintainer declares 1.0 ([#204](https://github.com/amritk/nish/pull/204))

### Tests

- codes: The registry check counts every fragment line, and wp15 names its benchmark ([#186](https://github.com/amritk/nish/pull/186))
- cmp: Name the squash subject in the break-edge nish-cmp declarations ([#194](https://github.com/amritk/nish/pull/194))

### Build

- release: A Release-As trailer chooses the next version ([#200](https://github.com/amritk/nish/pull/200))

### CI

- Fail a pull request whose body carries a session link or tool attribution ([#188](https://github.com/amritk/nish/pull/188))

## [0.9.0] - 2026-09-23

### Breaking changes

- interop: Export generic instantiations under valid, injective names ([#165](https://github.com/amritk/nish/pull/165))

### Added

- checker: Spell an instantiated class as written, in diagnostics and -g ([#164](https://github.com/amritk/nish/pull/164))
- checker: Generic methods on classes ([#168](https://github.com/amritk/nish/pull/168))
- checker: WP21 S3 — specific diagnostics at the package boundary ([#178](https://github.com/amritk/nish/pull/178))
- std: Pair<A, B> as a standard-library type ([#172](https://github.com/amritk/nish/pull/172))

### Fixed

- checker: Hold a constraint to its declaration, not its name (#161) ([#167](https://github.com/amritk/nish/pull/167))

### Performance

- checker: Key bounds length facts by property path ([#179](https://github.com/amritk/nish/pull/179))

### Documentation

- Record WP18 G8 as landed and close WP18 ([#169](https://github.com/amritk/nish/pull/169))
- Retire the last "no generics" claims and keep WP18 §16 to deferrals ([#177](https://github.com/amritk/nish/pull/177))
- WP31 — ranged integer types, designed for after G8 ([#171](https://github.com/amritk/nish/pull/171))

### Tests

- Teach the fuzzer to emit generic functions and classes ([#163](https://github.com/amritk/nish/pull/163))

## [0.8.0] - 2026-09-23

### Breaking changes

- checker: Constrained type parameters ([#157](https://github.com/amritk/nish/pull/157))

### Performance

- checker: Prove bounds through toI32(length) and compile std/text silent ([#154](https://github.com/amritk/nish/pull/154))

### Documentation

- wp19: Record the R6 deletion's measurement ([#151](https://github.com/amritk/nish/pull/151))

### Tests

- self: Let nish-cmp remove each compiler's own version from the DWARF producer ([#156](https://github.com/amritk/nish/pull/156))
- Give each differential run its own working directory ([#159](https://github.com/amritk/nish/pull/159))
- Hold std/ and examples/ to zero performance warnings and ratchet self/ ([#158](https://github.com/amritk/nish/pull/158))

## [0.7.0] - 2026-09-23

### Breaking changes

- Delete stage0, the TypeScript compiler ([#150](https://github.com/amritk/nish/pull/150))

### Documentation

- Describe one compiler in the rules and the live documents ([#148](https://github.com/amritk/nish/pull/148))

### Tests

- self: Compile every golden with stage1 and stop comparing against stage0 ([#145](https://github.com/amritk/nish/pull/145))
- self: Take the surviving test tools off stage0 ([#147](https://github.com/amritk/nish/pull/147))

### Build

- Fetch a released seed and let every tool take a stage1 compiler ([#146](https://github.com/amritk/nish/pull/146))

## [0.6.0] - 2026-09-22

### Breaking changes

- cli: Refuse on a platform with no prebuilt compiler instead of falling back to Node ([#139](https://github.com/amritk/nish/pull/139))

### Added

- interop: Let the unsigned widths cross as arrays ([#138](https://github.com/amritk/nish/pull/138))

### Fixed

- self: Follow a symlink to find the package root ([#129](https://github.com/amritk/nish/pull/129))
- cli: Name a package module by its package-relative specifier, in both compilers ([#136](https://github.com/amritk/nish/pull/136))
- self: Type a signed or parenthesised numeric literal from the other operand ([#142](https://github.com/amritk/nish/pull/142))

### Documentation

- cli: Measure the `-o dir/` stem collision, which both compilers have ([#135](https://github.com/amritk/nish/pull/135))
- wp19: Re-derive G1 on the deletion head, and tally the nish-cmp cycle ([#137](https://github.com/amritk/nish/pull/137))
- wp19: Pay the parity figure §A9 left owed, over the whole 986-program corpus ([#143](https://github.com/amritk/nish/pull/143))

### Tests

- self: Ask the diagnostic-coverage gate of stage1, not of stage0 ([#131](https://github.com/amritk/nish/pull/131))
- self: Pin one diagnostic per declaration when a class body has two bad members ([#134](https://github.com/amritk/nish/pull/134))
- Port the three ELF-assuming checks that keep macos-latest out of the test matrix ([#133](https://github.com/amritk/nish/pull/133))
- self: Freeze the WP13 differential rewrite as goldens, with a staleness guard ([#141](https://github.com/amritk/nish/pull/141))

## [0.5.0] - 2026-09-20

### Added

- runtime: RealpathSync, the path resolution a symlinked install needs ([#128](https://github.com/amritk/nish/pull/128))

### Fixed

- release: Ship the standard library with the native compiler ([#126](https://github.com/amritk/nish/pull/126))

## [0.4.0] - 2026-09-20

### Added

- checker: Warn when reordering a struct's fields would shrink it ([#103](https://github.com/amritk/nish/pull/103))
- checker: A generic may be exported and instantiated from another module ([#111](https://github.com/amritk/nish/pull/111))
- cli: Install the compiler from npm or from curl, as a prebuilt binary ([#124](https://github.com/amritk/nish/pull/124))

### Fixed

- codegen: Give a `CPtr` its own DWARF type and its own debug-cache entry ([#90](https://github.com/amritk/nish/pull/90))
- checker: Recover from a refused monomorphisation only where the request is a declaration's ([#91](https://github.com/amritk/nish/pull/91))
- test: An empty flag set fails the parity comparison ([#101](https://github.com/amritk/nish/pull/101))
- cli: --json carries a syntax error, and a column counts code units ([#117](https://github.com/amritk/nish/pull/117))
- ci: An apostrophe in a comment truncated the release train's version bump ([#125](https://github.com/amritk/nish/pull/125))

### Performance

- codegen: Hoist an array's header out of the loop that reads it ([#104](https://github.com/amritk/nish/pull/104))

### Changed

- diagnostics: Give the warning list a deliberate report order ([#99](https://github.com/amritk/nish/pull/99))
- test: One shared diagnostic-registry reader ([#102](https://github.com/amritk/nish/pull/102))

### Documentation

- wp15: Close the padding item and re-state how §8 warnings are ordered ([#105](https://github.com/amritk/nish/pull/105))
- wp23: Decide the three proposed rows, and the questions they answer ([#112](https://github.com/amritk/nish/pull/112))
- wp19: Re-measure every gate and state what R6 is still waiting on ([#118](https://github.com/amritk/nish/pull/118))
- wp19: Date every gate state, and correct four stale variation counts ([#119](https://github.com/amritk/nish/pull/119))
- wp12: Decide which compiler the package ships, and correct (b)'s stale cost ([#122](https://github.com/amritk/nish/pull/122))
- wp12: A section that records a decision should not be headed "Open decision" ([#123](https://github.com/amritk/nish/pull/123))

### Tests

- bench: The field-shape program WP15 measures the header hoist on ([#98](https://github.com/amritk/nish/pull/98))
- oracle: Register the cases stage1's parser refuses, and fail when the set moves ([#115](https://github.com/amritk/nish/pull/115))

### CI

- parity: Check parity on the pull request that touches a corpus program ([`7f6e833`](https://github.com/amritk/nish/commit/7f6e833))
- seed: Exercise the aarch64 and darwin rows before a release attaches them ([#114](https://github.com/amritk/nish/pull/114))
- release: Cut the ddc provenance tag from the release that proves it ([#116](https://github.com/amritk/nish/pull/116))

### Internal

- release: Take @amritk/nish as the package name, and keep nish as the command ([#121](https://github.com/amritk/nish/pull/121))

## [0.3.0] - 2026-09-18

### Added

- interop: Run an N-API export on libuv's thread pool with `--emit-napi-async` ([#67](https://github.com/amritk/nish/pull/67))
- checker: Monomorphise generic classes and interfaces ([`9000434`](https://github.com/amritk/nish/commit/9000434))
- checker: Resolve a package by name through the `nish` export condition ([`4bf07f0`](https://github.com/amritk/nish/commit/4bf07f0))
- checker: Add `CPtr`, the opaque pointer a C function hands back ([`50410a5`](https://github.com/amritk/nish/commit/50410a5))
- release: Build and smoke-test a native compiler for each supported target ([`16110e2`](https://github.com/amritk/nish/commit/16110e2))
- runtime: Divide a range of work across threads ([#88](https://github.com/amritk/nish/pull/88))

### Fixed

- self: Let the checker state the member-header rules the parser was eating ([`ca7d4a5`](https://github.com/amritk/nish/commit/ca7d4a5))
- checker: Name a `nish/` module by the package, not by the importer ([`97f0f4e`](https://github.com/amritk/nish/commit/97f0f4e))

### Performance

- tests: Compile the golden cases in one process instead of one each ([`9072355`](https://github.com/amritk/nish/commit/9072355))
- tests: Link the golden cases against a runtime built once per run ([`7b8815f`](https://github.com/amritk/nish/commit/7b8815f))
- checker: Fold a proven `substring` clamp, and warn where the proof did not come off ([`19b4569`](https://github.com/amritk/nish/commit/19b4569))
- codegen: Release the arena scope ahead of a tail call ([#85](https://github.com/amritk/nish/pull/85))
- ci: Stop re-running the whole suite to widen one gate, and cache Node's module compilation ([#87](https://github.com/amritk/nish/pull/87))
- codegen: Mark a scalar-argument tail call `tail` ([#86](https://github.com/amritk/nish/pull/86))

### Changed

- self: Declare every function in the self-hosted compiler as an arrow ([`de62d60`](https://github.com/amritk/nish/commit/de62d60))

### Documentation

- checker: Close contiguous class arrays by costing the migration ([#73](https://github.com/amritk/nish/pull/73))
- codegen: Refute the invariant array header and re-scope item 1b ([#70](https://github.com/amritk/nish/pull/70))
- tests: Record four measurement traps the tooling hides ([`6aadfff`](https://github.com/amritk/nish/commit/6aadfff))

### Build

- self: Add the codemod and the byte-for-byte IR diff stage C's rewrite needs ([`15c663a`](https://github.com/amritk/nish/commit/15c663a))

### CI

- bootstrap: Skip the rolling freeze where no seed can exist, fail where one is missing ([#68](https://github.com/amritk/nish/pull/68))

## [0.2.0] - 2026-09-13

### Added

- runtime: Add readdirSync, spawnSyncTo and monotonicNanos, and the test runner they enable ([#47](https://github.com/amritk/nish/pull/47))
- runtime: Give every thread its own arena behind `--threads` ([#55](https://github.com/amritk/nish/pull/55))
- checker: Give every symbol a package scope ([#57](https://github.com/amritk/nish/pull/57))
- checker: Read a numeric `enum` as a distinct `i32` type ([#54](https://github.com/amritk/nish/pull/54))
- codegen: Add slice, a string cut that checks instead of clamping ([#53](https://github.com/amritk/nish/pull/53))
- codegen: Store an array of records contiguously ([#51](https://github.com/amritk/nish/pull/51))
- checker: Compile generic functions by monomorphisation ([#50](https://github.com/amritk/nish/pull/50))
- checker: Call a C function with `declare function` ([#62](https://github.com/amritk/nish/pull/62))
- checker: Import the runtime builtins from `nish:fs`, `nish:process` and `nish:io` ([#58](https://github.com/amritk/nish/pull/58))
- std: Add std/json, and check the CLI contract from a harness in Nish ([#65](https://github.com/amritk/nish/pull/65))
- self: Let a construct be implemented once, in `self/` ([#66](https://github.com/amritk/nish/pull/66))

### Fixed

- codegen: Measure a -g position from the declaration, and its column in bytes ([#60](https://github.com/amritk/nish/pull/60))
- self: Assert the seed equality only when the seed is stage0 ([#61](https://github.com/amritk/nish/pull/61))
- checker: Key two generic rules on words only they contain ([#64](https://github.com/amritk/nish/pull/64))

### Performance

- checker: Prove an index in range and emit no bounds check ([#56](https://github.com/amritk/nish/pull/56))

### Changed

- runtime: Split the system-call half into runtime_os.c, with a ceiling each ([#59](https://github.com/amritk/nish/pull/59))

### Documentation

- readme: Centred header, status badges and section rules ([#45](https://github.com/amritk/nish/pull/45))
- release: Fix the install links and record the npm name conflict ([#49](https://github.com/amritk/nish/pull/49))
- cli: Add a rules card the compiler's own tests keep honest ([#63](https://github.com/amritk/nish/pull/63))

### Tests

- self: Pin every diagnostic wording a program can provoke ([#52](https://github.com/amritk/nish/pull/52))

## [0.1.1] - 2026-09-12

### Fixed

- release: Start release.yml at the tag the release train pushes ([#43](https://github.com/amritk/nish/pull/43))

## [0.1.0] - 2026-09-12

### Fixed

- tests: Regenerate the stage1 goldens for the corpus WP25 left ([`0d233f4`](https://github.com/amritk/nish/commit/0d233f4))
- release: Build the notes from conventional commits only ([#37](https://github.com/amritk/nish/pull/37))
- release: Unstick the `---` rule and render the notes as an index ([#40](https://github.com/amritk/nish/pull/40))
- checker: Give a concise arrow body the context a `return` has ([#41](https://github.com/amritk/nish/pull/41))

### Performance

- checker: Add arithmetic and arena-drop performance warnings ([#38](https://github.com/amritk/nish/pull/38))
- codegen: Close the last two gaps in the benchmark suite ([#39](https://github.com/amritk/nish/pull/39))

### Documentation

- bench: Regenerate the benchmark report against Go and Rust ([#36](https://github.com/amritk/nish/pull/36))

### Build

- release: Generate releases from commits, on a release train ([`8ac1728`](https://github.com/amritk/nish/commit/8ac1728))

### CI

- release: Give the release pull request a conventional title ([#33](https://github.com/amritk/nish/pull/33))

### Internal

- release: Start at 0.0.0 and stop pinning the version in goldens ([`d17e294`](https://github.com/amritk/nish/commit/d17e294))


[Unreleased]: https://github.com/amritk/nish/commits/main
[0.1.0]: https://github.com/amritk/nish/releases/tag/v0.1.0
[0.1.1]: https://github.com/amritk/nish/releases/tag/v0.1.1
[0.2.0]: https://github.com/amritk/nish/releases/tag/v0.2.0
[0.3.0]: https://github.com/amritk/nish/releases/tag/v0.3.0
[0.4.0]: https://github.com/amritk/nish/releases/tag/v0.4.0
[0.5.0]: https://github.com/amritk/nish/releases/tag/v0.5.0
[0.6.0]: https://github.com/amritk/nish/releases/tag/v0.6.0
[0.7.0]: https://github.com/amritk/nish/releases/tag/v0.7.0
[0.8.0]: https://github.com/amritk/nish/releases/tag/v0.8.0
[0.9.0]: https://github.com/amritk/nish/releases/tag/v0.9.0
[0.10.0]: https://github.com/amritk/nish/releases/tag/v0.10.0
[0.11.0]: https://github.com/amritk/nish/releases/tag/v0.11.0
[0.12.0]: https://github.com/amritk/nish/releases/tag/v0.12.0
[0.13.0]: https://github.com/amritk/nish/releases/tag/v0.13.0
[0.14.0]: https://github.com/amritk/nish/releases/tag/v0.14.0
[0.15.0]: https://github.com/amritk/nish/releases/tag/v0.15.0
[0.16.0]: https://github.com/amritk/nish/releases/tag/v0.16.0
[0.17.0]: https://github.com/amritk/nish/releases/tag/v0.17.0
[0.18.0]: https://github.com/amritk/nish/releases/tag/v0.18.0
[0.19.0]: https://github.com/amritk/nish/releases/tag/v0.19.0
[0.20.0]: https://github.com/amritk/nish/releases/tag/v0.20.0
[0.21.0]: https://github.com/amritk/nish/releases/tag/v0.21.0
[0.22.0]: https://github.com/amritk/nish/releases/tag/v0.22.0
[0.22.1]: https://github.com/amritk/nish/releases/tag/v0.22.1
[0.23.0]: https://github.com/amritk/nish/releases/tag/v0.23.0
[0.23.1]: https://github.com/amritk/nish/releases/tag/v0.23.1
[0.24.0]: https://github.com/amritk/nish/releases/tag/v0.24.0
[0.25.0]: https://github.com/amritk/nish/releases/tag/v0.25.0
[0.26.0]: https://github.com/amritk/nish/releases/tag/v0.26.0
[0.27.0]: https://github.com/amritk/nish/releases/tag/v0.27.0
[0.27.1]: https://github.com/amritk/nish/releases/tag/v0.27.1
[0.27.2]: https://github.com/amritk/nish/releases/tag/v0.27.2
[0.28.0]: https://github.com/amritk/nish/releases/tag/v0.28.0
[0.29.0]: https://github.com/amritk/nish/releases/tag/v0.29.0
[0.30.0]: https://github.com/amritk/nish/releases/tag/v0.30.0
[0.31.0]: https://github.com/amritk/nish/releases/tag/v0.31.0
[0.32.0]: https://github.com/amritk/nish/releases/tag/v0.32.0
[0.33.0]: https://github.com/amritk/nish/releases/tag/v0.33.0
[0.34.0]: https://github.com/amritk/nish/releases/tag/v0.34.0
[0.34.1]: https://github.com/amritk/nish/releases/tag/v0.34.1
[0.35.0]: https://github.com/amritk/nish/releases/tag/v0.35.0
[0.36.0]: https://github.com/amritk/nish/releases/tag/v0.36.0
[0.37.0]: https://github.com/amritk/nish/releases/tag/v0.37.0
[0.38.0]: https://github.com/amritk/nish/releases/tag/v0.38.0
[0.39.0]: https://github.com/amritk/nish/releases/tag/v0.39.0
[0.40.0]: https://github.com/amritk/nish/releases/tag/v0.40.0
[0.40.1]: https://github.com/amritk/nish/releases/tag/v0.40.1
[0.41.0]: https://github.com/amritk/nish/releases/tag/v0.41.0
[0.42.0]: https://github.com/amritk/nish/releases/tag/v0.42.0
[0.43.0]: https://github.com/amritk/nish/releases/tag/v0.43.0
[0.44.0]: https://github.com/amritk/nish/releases/tag/v0.44.0
[0.45.0]: https://github.com/amritk/nish/releases/tag/v0.45.0
[0.45.1]: https://github.com/amritk/nish/releases/tag/v0.45.1
[0.46.0]: https://github.com/amritk/nish/releases/tag/v0.46.0
[0.47.0]: https://github.com/amritk/nish/releases/tag/v0.47.0
[0.48.0]: https://github.com/amritk/nish/releases/tag/v0.48.0
[0.49.0]: https://github.com/amritk/nish/releases/tag/v0.49.0
[0.49.1]: https://github.com/amritk/nish/releases/tag/v0.49.1
[0.50.0]: https://github.com/amritk/nish/releases/tag/v0.50.0
[0.51.0]: https://github.com/amritk/nish/releases/tag/v0.51.0
[0.52.0]: https://github.com/amritk/nish/releases/tag/v0.52.0
[0.53.0]: https://github.com/amritk/nish/releases/tag/v0.53.0
[0.54.0]: https://github.com/amritk/nish/releases/tag/v0.54.0
[0.55.0]: https://github.com/amritk/nish/releases/tag/v0.55.0
[0.56.0]: https://github.com/amritk/nish/releases/tag/v0.56.0
[0.57.0]: https://github.com/amritk/nish/releases/tag/v0.57.0
[0.58.0]: https://github.com/amritk/nish/releases/tag/v0.58.0
[0.59.0]: https://github.com/amritk/nish/releases/tag/v0.59.0
[0.60.0]: https://github.com/amritk/nish/releases/tag/v0.60.0
[0.61.0]: https://github.com/amritk/nish/releases/tag/v0.61.0
[0.62.0]: https://github.com/amritk/nish/releases/tag/v0.62.0
[0.62.1]: https://github.com/amritk/nish/releases/tag/v0.62.1
[0.62.2]: https://github.com/amritk/nish/releases/tag/v0.62.2
[0.63.0]: https://github.com/amritk/nish/releases/tag/v0.63.0
[0.64.0]: https://github.com/amritk/nish/releases/tag/v0.64.0
[0.65.0]: https://github.com/amritk/nish/releases/tag/v0.65.0
[0.66.0]: https://github.com/amritk/nish/releases/tag/v0.66.0
[0.67.0]: https://github.com/amritk/nish/releases/tag/v0.67.0
[0.68.0]: https://github.com/amritk/nish/releases/tag/v0.68.0
[0.68.1]: https://github.com/amritk/nish/releases/tag/v0.68.1
[0.69.0]: https://github.com/amritk/nish/releases/tag/v0.69.0
[0.70.0]: https://github.com/amritk/nish/releases/tag/v0.70.0
[0.71.0]: https://github.com/amritk/nish/releases/tag/v0.71.0
[0.72.0]: https://github.com/amritk/nish/releases/tag/v0.72.0
[0.73.0]: https://github.com/amritk/nish/releases/tag/v0.73.0
[0.74.0]: https://github.com/amritk/nish/releases/tag/v0.74.0
[0.75.0]: https://github.com/amritk/nish/releases/tag/v0.75.0
[0.76.0]: https://github.com/amritk/nish/releases/tag/v0.76.0
[0.77.0]: https://github.com/amritk/nish/releases/tag/v0.77.0
[0.78.0]: https://github.com/amritk/nish/releases/tag/v0.78.0
[0.79.0]: https://github.com/amritk/nish/releases/tag/v0.79.0
[0.80.0]: https://github.com/amritk/nish/releases/tag/v0.80.0
