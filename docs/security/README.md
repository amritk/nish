# Security audit index

The index of the repository's first security audit (#363). Each area was
audited by its own stage, and each stage left a record in this directory. A
record says what was checked, how, what was found, its severity and what became
of it, and it names the test that pins each property. How to report a
vulnerability, which releases get fixes and the threat model in brief are in
[`SECURITY.md`](https://github.com/amritk/nish/blob/main/SECURITY.md).

Every fix landed with a regression test that was shown failing on the stage's
base commit and passing after. An area that found nothing would still have
shipped its record and tests pinning what it checked.

**Severity.** Critical: forgery, key recovery, remote code execution. High:
memory corruption, a verifier that accepts bad input, secret-dependent timing
in a fixture path. Medium: denial of service (a panic, an unbounded loop or
allocation) on attacker input. Low: hardening and documentation drift.

## Areas

The rows carry no counts, so two pull requests that each add a record do not
edit one count. A new row goes beside the rows of its area, or among the others
for a new area, not at the end, where every new row would meet. Two rows added at
one place still conflict: keep both. `node scripts/security-counts.mjs` counts the
findings fixed and open, by severity, from the records themselves.

| Area | Record | Scope |
| --- | --- | --- |
| AEADs | [crypto-aead.md](crypto-aead.md) | `std/crypto/chacha20poly1305.ts`, `std/crypto/aes.ts`, `runtime/runtime-aes.c` |
| SHA-256 block kernel | [crypto-sha256-hw.md](crypto-sha256-hw.md) | `runtime/runtime-sha256.c`; its lowering (`isSha256Seam` in `src/features/simd/kernels.ts`, `emitKernelArm` in `src/codegen/emit.ts`) |
| ChaCha20 keystream kernel | [crypto-chacha20-hw.md](crypto-chacha20-hw.md) | `runtime/runtime-chacha20.c` but its DIT pair, which is [ct-verification.md](ct-verification.md)'s; its lowering (`isChacha20Seam` in `src/features/simd/kernels.ts`, `emitKernelArm` in `src/codegen/emit.ts`) |
| P-256, X25519 and Ed25519 | [crypto-ecc.md](crypto-ecc.md) | `std/crypto/p256.ts`, `std/crypto/x25519.ts`, `std/crypto/ed25519.ts`, their constant-time fixtures |
| RSA signatures | [crypto-rsa.md](crypto-rsa.md) | `std/crypto/rsa.ts`, `std/crypto/rsa-sign.ts`, and `x509ParseRsaPrivateKey` in `std/crypto/x509.ts` |
| SHA-2, HMAC, HKDF, ct, base64url | [crypto-k1.md](crypto-k1.md) | `std/crypto/sha256.ts`, `sha512.ts`, `hmac.ts`, `hkdf.ts`, `ct.ts`, `base64url.ts` |
| DER, PEM, X.509 | [crypto-x509.md](crypto-x509.md) | `std/crypto/x509.ts` |
| Constant-time checks | [ct-verification.md](ct-verification.md) | `tests/ct-asm.js`, `tests/ct-asm-runtime.js`, `tests/ct-timing.js`, the `ct_asm_*` fixtures, the harness in `tests/run.js` |
| Codegen | [codegen.md](codegen.md) | `src/analysis/bounds.ts`, `src/analysis/attributes.ts`, `src/analysis/escape.ts`, `src/features/parallel/parallel.ts`, `src/codegen/arrays.ts`, `src/checker/arrays.ts`, `src/features/failure/failure.ts`, `src/checker/program.ts`, `src/codegen/util.ts`, `src/checker/builtins.ts`, `src/contracts/caller.ts` |
| C runtime | [runtime.md](runtime.md) | `runtime/*.c`, `runtime/nish.h`; RT-14 to RT-16, RT-18, RT-51 to RT-53 and RT-63 anchor in `src/` (`codegen/strings.ts`, `analysis/escape.ts`, `codegen/emit.ts`, `checker/declarations.ts`, `checker/builtins.ts`, `checker/expressions.ts`, `analysis/attributes.ts`, `features/parallel/parallel.ts`, `checker/structs.ts`, `codegen/classes.ts`, `checker/annotations.ts`, `interop/abi.ts`, `interop/header.ts`) |
| CLI and `nish run` | [cli.md](cli.md) | `src/compile.ts`, `src/driver/run-cache.ts`, `src/driver/build-cache.ts` (the module cache of `nish run` and a debug `--link`), `src/driver/compilation.ts` (module resolution), `std/cli.ts` (the terminal and colour probe) |
| TLS 1.3 server and client handshakes, records and TCP carrier | [tls.md](tls.md) | `std/net/tls.ts`, `std/net/tls/codec.ts`, `std/net/tls/schedule.ts`, `std/net/tls/record.ts`, `std/net/tls/record-server.ts`, `std/net/tls/client.ts`, `std/net/tls/client-auth.ts`, `std/net/tls/record-client.ts`, `std/net/tls/verify.ts`, `std/net/tls-tcp.ts` |
| TLS 1.2 client handshake, key schedule and record protection | [tls12.md](tls12.md) | `std/net/tls/client12.ts`, `std/net/tls/prf12.ts`, `std/net/tls/record12.ts`; the TLS 1.2 parts of `std/net/tls/client.ts` and `std/net/tls/record-client.ts` |
| QUIC packets, connections and listener | [quic.md](quic.md) | `std/net/quic-packet.ts`, `std/net/quic.ts`, `std/net/quic-frame.ts`, `std/net/quic-conn-params.ts`, `std/net/quic-conn-ack.ts`, `std/net/quic-conn-cid.ts`, `std/net/quic-listener.ts`, `std/net/quic-recovery.ts` |
| Supply chain | [supply-chain.md](supply-chain.md) | `install.sh`, `bin/`, the install, seed and build scripts, `.github/workflows/`, `runtime/nish.mjs` and `shim.mjs`, `web/`, the agent-skill linker |
| HTTP/1.1 and WebSocket | [http1-codec.md](http1-codec.md) | `std/net/http1-codec.ts`, `std/net/http1-server.ts`, `std/net/websocket.ts`; `std/atoms/grow.ts` and `std/molecules/grow.ts`, the byte-buffer grow every parser here shares |
| HTTP/1.1 client | [http1-client-codec.md](http1-client-codec.md) | `std/net/http1-client-codec.ts` |
| Blocking HTTP client | [fetch.md](fetch.md) | `std/net/fetch.ts`, on Linux, macOS and Windows |
| Outbound policy | [outbound.md](outbound.md) | `std/net/outbound.ts` |
| HTTP/2 | [http2.md](http2.md) | `std/net/http2.ts`, `std/net/http2-tls.ts`, `std/net/hpack.ts` |
| HTTP/2 over cleartext (h2c) | [http2-cleartext.md](http2-cleartext.md) | `std/net/http2-cleartext.ts` |
| HTTP/2 client connection | [http2-client.md](http2-client.md) | `std/net/http2-client.ts` |
| HTTP/3 | [http3.md](http3.md) | `std/net/http3.ts`, `std/net/http3-server.ts` |
| QUIC on every core | [quic-multicore.md](quic-multicore.md) | the UDP path of `nish/net/prefork`; the worker byte in `std/net/quic.ts`, `std/net/quic-listener.ts` and `std/net/quic-conn-cid.ts` |
| WebTransport | [webtransport.md](webtransport.md) | `std/net/webtransport.ts` |
| JSON | [json.md](json.md) | `std/json-tokenizer.ts`, `std/json-lines.ts`; the typed layer: `std/json-typed.ts`, `std/json-constraints.ts`, `src/features/json/typed.ts`, `src/features/json/emit.ts`, its `constraints` checks included; the dynamic tree: `std/json-value.ts`, `JsonWriter.keyBytes` and `stringBytes` in `std/json.ts` and the escapes under them in `std/molecules/json-escape.ts`, `jsonEqual` and its key sort in `std/json-equal.ts`; the recovering reader: `std/json-recover.ts`; the schema validator: `std/json-schema.ts`, and its file loader: `std/json-schema-file.ts`; the global `Map`'s key hashes: `std/collections.ts`, `src/features/collections/emit.ts` |
| JSON Schemas at URLs | [json-schema-http.md](json-schema-http.md) | `std/json-schema-http.ts` |
| Percent-decoding and encoding, query strings, form bodies and URL parsing | [url.md](url.md) | `std/net/url.ts`; `std/atoms/hex.ts`, the hex digits every parser here shares |
| YAML into a JsonDocument | [yaml.md](yaml.md) | `std/yaml-json.ts`, `std/yaml.ts` (the merge check, and the cost of key, anchor and tag lookups) |
| Error chain rendering | [error-render.md](error-render.md) | The rendering section of `std/failure.ts`; its rewrite in `importFailure` and `importFailureCall` (`src/checker/checker.ts`) and `renderCall` (`src/emit-ts/failure.ts`); `expect`'s panic, `nish_panic_chain` (`runtime/runtime.c`, `runtime/runtime-wasm.c`) and `emitExpectPanic` (`src/codegen/result.ts`) |
| `nish:secret` checker rules | [secret.md](secret.md) | `src/features/secret/secret.ts`; `isResultConstructorCall` in `src/codegen/result.ts`; `Compilation.checkSecrets` in `src/driver/compilation.ts`; the field rule's `src/checker/structs.ts`, `src/checker/members.ts`, `src/interop/header.ts`, `src/analysis/attributes.ts`, `src/diagnostics/codes.ts` and `src/checker/types.ts` |
| HTTP router | [router.md](router.md) | `std/net/router.ts` |
| Static files | [static.md](static.md) | `std/net/static.ts` |
| Regular expressions | [regex.md](regex.md) | `std/regex.ts`; the `nish_regex_scan` kernel in `runtime/runtime-simd.c`, its contract in `runtime/nish.h` and its lowering in `src/features/simd/kernels.ts` |
| Glob patterns | [glob.md](https://github.com/amritk/nish/blob/main/docs/security/glob.md) | `std/glob.ts` |
| TrueType fonts | [font.md](https://github.com/amritk/nish/blob/main/docs/security/font.md) | `std/font/ttf.ts`, `std/font/raster.ts` |
| PNG pictures | [png.md](https://github.com/amritk/nish/blob/main/docs/security/png.md) | `std/png.ts` |
| `nish:term` and `std/term` | [term.md](term.md) | `runtime/runtime-term.c`, `std/term.ts`; the `nish:term` builtins' checker rules in `src/` |
| `nish/bytes` runs and `copyBytes` | [bytes.md](bytes.md) | `runtime/runtime-bytes.c` (with `nish_json_put_string`'s walks), `std/bytes.ts`; their lowering in `src/features/simd/kernels.ts` and `src/codegen/arrays.ts`; the N-API array argument in `src/interop/napi.ts` |
| N-API shim | [napi.md](https://github.com/amritk/nish/blob/main/docs/security/napi.md) | `src/interop/napi.ts`: the wrappers `--emit-napi` and `--emit-napi-async` generate |
| Browser host | [runtime-browser.md](runtime-browser.md) | `runtime/browser.mjs`, `runtime/browser.d.ts`, `runtime/core/host.mjs` |
| `--sandbox` | [sandbox.md](sandbox.md) | `runtime/runtime-sandbox.c`; the wrapper and the scope constants in `src/codegen/emit.ts`; the flag, its refusals and the directory scopes in `src/compile.ts`, `src/driver/options.ts`; the `ffi` widening in `src/driver/compilation.ts`; the spawn handed to the sandbox in `runtime/runtime-os.c` |
| io_uring ring layer | [net-uring.md](https://github.com/amritk/nish/blob/main/docs/security/net-uring.md) | `runtime/runtime-uring.c`; the ring slot layer in `runtime/runtime-net.c` |
| Shared memory between processes | [shm.md](shm.md) | `runtime/runtime-shm.c`, `std/sync/shm.ts`, `std/sync/ring.ts`, `src/features/shm-window/window.ts`, `src/features/shm-window/emit.ts` |
| SQLite amalgamation and `nish/sqlite` | [sqlite.md](sqlite.md) | `runtime/sqlite/sqlite3.c`, `runtime/sqlite/sqlite3.h`, `runtime/sqlite/nish-sqlite.c`, `std/sqlite.ts` |
| Stored credentials | [credential.md](credential.md) | `std/credential.ts` |
| A dependency's capabilities | [capabilities.md](capabilities.md) | `src/driver/compilation.ts` (`readCapabilityPolicy`, `packageDirectory`, `settleOwner`, `dependencyAbove`, `rootPackageDirFor`, `grantOf`, `lockRows`, `refuseDependencyCapabilities`), `src/capabilities/report.ts` (`dependencyPackages`, `dependencyMasks`, `dependencyWitness`, `chargeOutside`), `src/driver/manifest.ts` (`manifestReadGrants`, `grantPlace`); the grant arguments (`grantArgument`, `refuseNarrowGrants`, `narrowSandbox` in `src/driver/compilation.ts`, `literalReaches` in `src/capabilities/report.ts`) |
| A package's C link | [package-link.md](package-link.md) | `src/driver/manifest.ts` (`manifestNish`'s `link` key, `manifestLink`, `manifestReadLinkObject`, `manifestReadLinkList`, `manifestReadLinkGrants`, `manifestLinkLibrary`, `manifestPrintableAscii`, `manifestLinkProblem`, `manifestLinkFileProblem`, `manifestLinkSuffixes`, `manifestLinkEndsIn`, `manifestLinkOutside`), `src/driver/link-inputs.ts`, `src/compile.ts` (`readLinkSet`, `readDependencyLinks`, `linkPackages`, `refuseUngranted`, `addLinkRequest`, `linkEntry`, `linkDirectory`, `addLinkFile`, `addPkgConfig`, `readLinkIncludes`, `linkProgram`), `src/driver/run-cache.ts` (`LinkSet`, `makeRulePaths`, `linkSetLines`, `runCacheKey`), `scripts/build.sh` (the `--link-*` flags, `--link-file` and `--c-heap`), `runtime/page-libc.c`, `runtime/page-libc/*` |
| PostgreSQL client, its handler carrier and async pool | [postgres.md](postgres.md) | `std/net/postgres.ts`, `std/net/postgres-carrier.ts`, `std/net/postgres-async.ts`, `std/crypto/scram.ts` |
| bcrypt | [crypto-bcrypt.md](crypto-bcrypt.md) | `std/crypto/bcrypt.ts`, `std/crypto/bcrypt-batch.ts` |
| Compression and HTTP content coding | [compress.md](compress.md) | `std/compress/deflate.ts`, `gzip.ts`, `zlib.ts`, `inflate-reader.ts`, `checksum.ts`, `runtime/runtime-checksum.c`, `std/net/http-compress.ts`, `Http1Connection.acceptEncoding`, `acceptEncodingOf`, `identityRefused`, `respondEncoded` and `unrespond` in `std/net/http1-server.ts` |
| P-384 ECDSA verification | [crypto-p384.md](crypto-p384.md) | `std/crypto/p384.ts` |
| PKI trust anchors | [crypto-pki.md](crypto-pki.md) | `std/crypto/pki-roots.ts`, `std/crypto/pki-roots-host.ts`, `std/crypto/pki-roots-host.windows.ts`, `std/crypto/pki-roots-host.darwin.ts`, `std/crypto/pki-roots-records.ts`, `runtime/runtime-keychain.c`; `nishpki_store_read` in `runtime/runtime-os.c` |
| PKI path validation and hostnames | [crypto-pki.md](crypto-pki.md) | `std/crypto/pki.ts`, `std/crypto/public-suffix.ts` |
| DNS stub resolver, its codec, `resolv.conf` and `hosts` | [dns.md](dns.md) | `std/net/dns.ts`, `std/net/dns-resolver.ts`, `std/net/dns-message.ts`, `std/net/dns-config.ts`, `std/net/dns-host.ts`, `std/net/dns-host.windows.ts`, `nishdns_config_read` in `runtime/runtime-net.c` |
| JSON Web Tokens, and HMAC's keyed state | [crypto-jwt.md](crypto-jwt.md) | `std/crypto/jwt.ts`; `std/crypto/hmac.ts`'s `HmacKey` section |
| OpenID Connect discovery and the JWK Set | [oidc.md](oidc.md) | `std/net/oidc.ts` |
| HTTP request handler | [handler.md](handler.md) | `std/net/handler.ts` |
| Async server, and one request with no socket | [serve.md](serve.md) | `std/net/serve.ts`, `std/net/dispatch.ts` |
| One HTTP server for HTTP/1.1, 2 and 3 | [http-server.md](http-server.md) | `std/net/http-server.ts` |
| Upstream HTTP calls | [upstream.md](upstream.md) | `std/net/upstream.ts` |
| The wasm-host boundary: module storage, windows, panics and `nish/page` | [wasm-host.md](wasm-host.md) | `runtime/page.mjs`, `runtime/page.d.ts`, `std/host/ring.ts`; the `nish.panic` import in `runtime/runtime-wasm.c`; the `nish.entropy` import: `seedFromHost` in `src/features/collections/emit.ts`, `seedsHashKeys`, `entropyLoader` and `guardedNamespace` in `src/interop/wasm.ts`, and the constructor's link in `scripts/build.sh`; the generated loader's `panicText`, `panicOf`, `guardLoader` (`refuse`, `typedIn`, `stringOut`, `nullableOut`, `armsOut`), `stringIn`, `payloadIn`, `resultIn`, `arrayIn`, `hostImportsOf` (`text`), `pushHostEntry` and `layoutLoader`, and the wrapper's `wasmTypedIn`, `wasmPayloadWriter` and `refused`, in `src/interop/wasm.ts`; `emitHostWindow` and `emitHostString` in `src/codegen/strings.ts`, `hostWindowProven` in `src/analysis/attributes.ts`, `src/features/module-storage/storage.ts`, and `std/host/text.ts`; root storage's keep (`nish_runtime_root_keep` and its trace) and the second memory's copies and crossings in `runtime/runtime-wasm.c`, `runtime/wasm-memories.mjs`, and its descriptors in `src/features/module-storage/root.ts`; the store-class bridge and its loader half in `src/interop/store-class.ts` and `src/interop/store-loader.ts` |
| `nish/host/socket` and its page half | [host-socket.md](host-socket.md) | `std/host/socket.wasm32.ts`, `std/host/socket.ts`, `runtime/page-socket.mjs`, `runtime/page-socket.d.ts`, `runtime/page-parts.mjs`, `runtime/page-parts.d.ts`; where `startGame` in `runtime/page-game.mjs` and `startGfx` in `runtime/page-gfx.mjs` load the parts, and where `startGame` calls them around each step and `createGfxLoop` around each frame's steps and update |
| `nish/host/datagram` and its page half | [host-datagram.md](host-datagram.md) | `std/host/datagram.wasm32.ts`, `std/host/datagram.ts`, `runtime/page-datagram.mjs`, `runtime/page-datagram.d.ts` |
| `nish/host/fetch` and its page half | [host-fetch.md](host-fetch.md) | `std/host/fetch.wasm32.ts`, `std/host/fetch.ts`, `runtime/page-fetch.mjs`, `runtime/page-fetch.d.ts` |
| `nish/host/device` and its page half | [host-device.md](host-device.md) | `std/host/device.wasm32.ts`, `std/host/device.ts`, `runtime/page-device.mjs`, `runtime/page-device.d.ts` |
| `nish/host/save` and its page half | [host-save.md](host-save.md) | `std/host/save.wasm32.ts`, `std/host/save.ts`, `std/host/save-place.ts`, `runtime/page-save.mjs`, `runtime/page-save.d.ts` |
| Async executor | [async.md](async.md) | `runtime/runtime-async.c`, its `WSAPoll` wait on Windows included; the emitted driver, an addon's entry for an exported `async` function and `awaitAll`'s lanes (`src/features/async/emit.ts`); what a spawned task may share (`src/features/async/check.ts`, `src/features/region/rules.ts`); `nish_region_adopt` and `nish_region_lane` in `runtime/runtime-region.c` and the carved chunks they leave in `runtime/runtime.c` |
| Update notice, `nish upgrade` and `nish/release` | [release.md](release.md) | `std/release.ts`, `src/driver/upgrade.ts`; `noticeSuppressed`, `selfPath`, `upgrade` and `cachedTool` in `src/compile.ts` |
| Header import, `nish c-import`, and C callbacks | [c-import.md](c-import.md) | `src/tools/c-import/c-import.ts`, `src/tools/c-import/model.ts`, `src/tools/c-import/cjson.ts`, `src/tools/c-import/ast-stream.ts`, `src/tools/c-import/ownership.ts`, `src/tools/c-import/format.ts`, `src/tools/c-import/annotations.ts`, `src/tools/c-import/layout.ts`, `src/tools/c-import/handles.ts`, `src/tools/c-import/companion.ts`, `src/tools/c-import/cpp.ts`, `src/tools/c-import/cpp-import.ts`; the NL3062 data-model refusal in `src/driver/compilation.ts`; the build's plain-`char` sign in `src/checker/visibility.ts`; the variadic declarations and calls refused in `src/checker/variadic.ts`, and the variadic functions `src/capabilities/c-symbols.ts` lists; the NL3073 refusal and the C callback refusals in `src/features/fnrefs/fnrefs.ts` and its C-ABI entry and guard in `src/features/fnrefs/emit.ts`; the close order of a handle and the one it was opened from in `src/features/handles/ties.ts`; the panic hook and `nish_init` a C host calls in `runtime/runtime.c`, and `--lib` in `scripts/build.sh` |
| `c:` imports: the C modules a build writes from `nish.cImports` | [c-import.md](c-import.md#a-module-the-build-writes-from-a-manifest) | `src/driver/c-modules.ts`, `src/tools/c-import/sync.ts`, `src/tools/c-import/tsconfig.ts`; `manifestCImports` and the `cImports` grant in `src/driver/manifest.ts`; `addCImport` and `namesCImports` in `src/compile.ts` |
| Protobuf wire format | [protobuf.md](https://github.com/amritk/nish/blob/main/docs/security/protobuf.md) | `std/net/protobuf.ts`; `src/tools/proto/lex.ts`, `src/tools/proto/parse.ts`, `src/tools/proto/emit.ts`, `src/tools/proto/cli.ts` and the `decode` methods they write |
| gRPC calls, unary and streaming | [grpc.md](https://github.com/amritk/nish/blob/main/docs/security/grpc.md) | `std/net/grpc.ts` |
| Graphics shim over wgpu-native and SDL3, `nish/page/gpu` in the browser, and `nish/gfx` with `nish/page/gfx` | [gfx.md](https://github.com/amritk/nish/blob/main/docs/security/gfx.md) | `runtime/gfx/nish-gfx.c`, `runtime/gfx/nish-gfx.h`, `runtime/page-gpu.mjs`, `runtime/page-gfx.mjs`, `runtime/page-gfx-advice.mjs`, `runtime/page-gfx-help.mjs`, `runtime/page-gfx-audio.mjs`, `runtime/page-gfx-image.mjs`, `runtime/page-gfx-input.mjs`, `runtime/page-gfx-mesh.mjs`, `runtime/page-gfx-screen.mjs`, `runtime/page-gfx-sprite.mjs`, `runtime/page-gfx-stream.mjs`, `runtime/page-gfx-text.mjs`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/gfx/*.ts`, `std/ui/app.ts`, `std/ui/controls.ts`, `std/ui/events.ts`, `std/ui/focus.ts`, `std/ui/import-tokens.ts`, `std/ui/scroll.ts`, `std/ui/text-input.ts`, `std/ui/theme.ts`, `std/ui/tokens.ts`, `std/ui/virtual-list.ts`, `examples/gfx/demos/web/coi-sw.js`, `examples/gfx/demos/web/_headers` |
| multipart/form-data and media types | [multipart.md](https://github.com/amritk/nish/blob/main/docs/security/multipart.md) | `std/net/multipart.ts`; `std/net/multipart-random.ts`; the media-type section of `std/net/http-fields.ts` (`MediaType`, `mediaTypeParse`, `formDataDispositionParse`, `mediaTypeParam` and their helpers) |
| TZif zone files and zone ids | [temporal-tz.md](https://github.com/amritk/nish/blob/main/docs/security/temporal-tz.md) | `std/temporal-tzif.ts`, `std/temporal-tzif-load.ts`, `std/temporal-tzdata.ts`, `std/temporal-tzdata-embedded.ts` |
| SHA-3 and SHAKE | [crypto-sha3.md](https://github.com/amritk/nish/blob/main/docs/security/crypto-sha3.md) | `std/crypto/sha3.ts` |
| ML-KEM-768 | [crypto-mlkem.md](https://github.com/amritk/nish/blob/main/docs/security/crypto-mlkem.md) | `std/crypto/mlkem.ts` |
| ML-DSA-65 verification | [crypto-mldsa.md](https://github.com/amritk/nish/blob/main/docs/security/crypto-mldsa.md) | `std/crypto/mldsa.ts` |
| Playground page: share links, Run and Stop, stdin and `--serve` | [playground.md](https://github.com/amritk/nish/blob/main/docs/security/playground.md) | `playground/page/share.mjs`, `playground/page/main.mjs`, `playground/worker/run.mjs`, `playground/worker/build.mjs`, `playground/worker/check.mjs`, `playground/build.mjs`; the stdin reader in `web/wasi.mjs` |
| std/crypto under Valgrind | [ct-memcheck.md](https://github.com/amritk/nish/blob/main/docs/security/ct-memcheck.md) | `tests/ct-memcheck.js`, `tests/ct-memcheck/`, the `ct_memcheck` section of `tests/run.js` |
| Server-sent events | [sse.md](https://github.com/amritk/nish/blob/main/docs/security/sse.md) | `std/net/sse.ts` |
| `nish schema`: the text of the module or schema and the messages it writes | [schema.md](https://github.com/amritk/nish/blob/main/docs/security/schema.md) | `src/tools/schema/emit.ts`, `src/tools/schema/cli.ts`, `src/tools/schema/read-module.ts`, `src/tools/schema/reverse.ts` |
| Picture files, `nish/gfx/picture` | [gfx-picture.md](https://github.com/amritk/nish/blob/main/docs/security/gfx-picture.md) | `std/gfx/picture.ts`, `std/gfx/picture.wasm32.ts`, `runtime/page-gfx-picture.mjs` |

## Fuzzed

Each parser below is a libFuzzer target in `tests/fuzz/targets/` (how to
build, run and replay one: [`tests/fuzz/README.md`](https://github.com/amritk/nish/blob/main/tests/fuzz/README.md)),
and its record says what fuzzing found. Each TLS, QUIC, HTTP/1, WebSocket,
HPACK, X.509, JSON and URL target has run for 30 minutes from its seed corpus
in every `fuzz.yml` run since 2026-10-30, and the JWT target in every run
since 2026-11-07, and none found a crash, sanitizer report, timeout or OOM.
The regex target has timed out repeatedly (REGEX-9, [regex.md](regex.md)).
CI replays every corpus on each PR and runs each target for 30 minutes weekly.
RT-21 was found building the runtime for the harness, not by a target.

| Record | Targets |
| --- | --- |
| [json.md](json.md) | `json-tokenizer`, `json-typed`, `json-value`, `json-recover` |
| [url.md](url.md) | `url` |
| [regex.md](regex.md) | `regex` |
| [glob.md](https://github.com/amritk/nish/blob/main/docs/security/glob.md) | `glob` |
| [font.md](https://github.com/amritk/nish/blob/main/docs/security/font.md) | `ttf` |
| [png.md](https://github.com/amritk/nish/blob/main/docs/security/png.md) | `png` |
| [tls.md](tls.md) | `tls-client-hello`, `tls-record`, `tls-server-flight` |
| [quic.md](quic.md) | `quic-header`, `quic-frame` |
| [http1-codec.md](http1-codec.md) | `http1`, `websocket`, `websocket-client` |
| [http1-client-codec.md](http1-client-codec.md) | `http1-client` |
| [http2.md](http2.md) | `hpack` |
| [crypto-x509.md](crypto-x509.md) | `x509-der`, `x509-pem` |
| [crypto-jwt.md](crypto-jwt.md) | `jwt` |
| [temporal-tz.md](https://github.com/amritk/nish/blob/main/docs/security/temporal-tz.md) | `tzif` |

## Not yet audited

Files of the attacker-facing surface (`std/net/**/*.ts`, `std/crypto/*.ts`,
`runtime/*.c`, `runtime/gfx/**/*.c`, `runtime/page-gpu.mjs`, `runtime/page-gfx*.mjs`, `runtime/page-parts.mjs`, `runtime/page-socket.mjs`, `runtime/page-datagram.mjs`, `runtime/page-fetch.mjs`, `runtime/page-device.mjs`, `runtime/page-save.mjs`, `std/host/socket*.ts`, `std/host/datagram*.ts`, `std/host/fetch*.ts`, `std/host/device*.ts`, `std/host/save*.ts`, `std/credential.ts`, `std/json-schema-http.ts`) that no record's `## Scope` table names
yet. The Scope column of the table of areas above does not count: a file is in
scope only where its record says so.
`node scripts/security-scope.mjs` (run by `npm test` and CI) fails on a file
of that surface that is in no scope and not listed here, and on a row here
whose file is now in a scope or gone, so this list only shrinks: a new module
ships with its record, and an audit that takes a file in deletes its row.

| File | Why it is not in a record yet |
| --- | --- |
| `std/crypto/sha1.ts` | Reached only from WebSocket's `Sec-WebSocket-Accept`, where SHA-1 is a fixed RFC 6455 transform of a public key, not a security primitive; `http1-codec.md` names it but no Scope table does. Its message-schedule load reads public input (WP68 S4): `std/net/websocket.ts` is the one `std/` module that imports it, and hashes there only the key the client sends in its handshake, then RFC 6455's fixed GUID. The load keeps its own form all the same, so that no `std/crypto` module links `nish/bytes`' scan kernels (BYTES-2 in [bytes.md](bytes.md)). |
| `std/crypto/x509-random.ts` | The private key and serial `x509MintSelfSigned` needs, drawn from the OS CSPRNG; `crypto-x509.md` (X509-6) and `secret.md` cover it in their bodies, not in a Scope table. |
| `std/net/buffer-pool.ts` | Holds no parser: it lends fixed-size buffers and zeroes what a borrower used on give-back. No record has reviewed that zeroing yet. Open: a `size` of 0 is accepted and lends empty buffers (`tests/link/net_buffer_pool_size_zero`); whether the constructor should refuse it waits on its callers in `quic-stream.ts`, `http3-server.ts`, `http3.ts`, `http2.ts`, `tls/record.ts` and `tls/record-server.ts`, whose own config checks are not this module's. |
| `std/net/prefork.ts` | A supervisor over `spawn`, `spawnWithFds` and signals that reads no network input. Its channels are `unixSocketPair`s it makes to its own workers before spawning them: it hands each worker exactly its ends through `spawnWithFds` (RT-40) and closes its copies of them, a supervisor channel's once its worker has started and the service pairs, made once per group, once the whole group has started, and reads its own ends only to hand them to the program's callback (`preforkSupervise`) or, through `preforkWith`, to drop what arrives. Its descriptor hygiene is RT-17 and RT-19 in `runtime.md`; `tests/link/net_prefork_channels` pins that each worker holds no descriptor but 0 to 2 and its own ends, and that a restart leaves the supervisor holding as many descriptors as before. A worker trusts the descriptor numbers in its `--nish-prefork-channels=` argument as given, the same boundary as `--nish-prefork-worker=`: whoever starts the program chooses its arguments, and the same holds for `--nish-prefork-listener=`. With `listenPort` the supervisor binds one listener per worker in CPU order before any worker starts, holds them for the run, and hands listener `k` only to worker `k` (RT-40); with `pin` each worker narrows itself to CPU `k` with `setCpuAffinity`, which never widens a mask, and more pinned workers than CPUs, or a listen field out of range, panic before anything starts. Those runtime properties are in `runtime.md` → "Properties verified"; the file itself stays unaudited. Its UDP path (`listenUdp`: the steered group, its fallback, the `--nish-prefork-udp=` flag) is reviewed in [quic-multicore.md](quic-multicore.md); the rest of the supervisor is not. |
| `std/net/qpack.ts` | HTTP/3's field decoder, which `http3.md` audits through its callers (the refusals of a field section) but does not list in its Scope table. |
| `std/net/tls/ticket.ts` | The session-ticket seal, open and strike register; `tls.md`'s Resumption section and its ticket-seal stage record the design and tests, but its Scope table does not list the file. |

## Open findings

Every finding still open across the records, most severe first. Where a
follow-up issue exists it is named. The rest are recorded in their records
only.

| Id | Severity | File | What is left | Follow-up |
| --- | --- | --- | --- | --- |
| CG-15 | High | `src/checker/arrays.ts` (`collectMutations`) | A method that pushes to `this.ps`, or a call handed an object that holds the array, is not taken as a mutation of it, so an element reference can be held across one | — |
| CAPS-19 | Medium | `src/capabilities/capabilities.ts` (`refuseNarrowGrants`), the sandbox's seccomp filter | A `net=<host>` grant binds only literal hosts: a host computed at run time is not checked, with or without `--sandbox` | — |
| PKI-17 | Medium | `std/crypto/pki.ts` | Revocation is not checked: no CRL, OCSP or stapled response is read, so a revoked certificate chains until it expires | — |
| REGEX-9 | Medium | `std/regex.ts` (`Regex.addThread`, `Regex.vm`) | The `regex` fuzz target stopped on a one-second timeout in eight of nine `fuzz.yml` runs from 2026-10-30 to 2026-12-19; the time goes to iterating every match (REGEX-4), not to one search | — |
| SQL-11 | Medium | `runtime/sqlite/sqlite3.c` (`sqlite3ExprCodeGeneratedColumn`; `flattenSubquery`, `substExpr`) | The expression depth limit is checked on each expression as written; one SQLite builds out of several is not bounded and can overflow the stack, which ends a native process and can corrupt a wasi module's memory | — |
| HTTPSRV-38 | Medium | `std/net/http-server.ts` (`h3Expire`) | An HTTP/3 response waiting for its client's window has no deadline but QUIC's `maxIdleTimeout`, so it holds its request until the connection ends | — |
| HTTPSRV-47 | Low | `std/net/http1-server.ts` (`finishRested`, `Http1TlsServer.finish`) | A graceful stop closes a client quiet for longer than `lingerTimeout` at once; one that had not read its answer and sends a request after the stop is reset and loses the end | [#4673](https://github.com/amritk/nish/issues/4673) |
| HANDLER-26 | Medium | `std/net/handler.ts` (`drain`, `settle`) | A graceful stop closes a connection whose client is still sending, and the reset cuts its last answer short; `HttpServer` and `serve` linger instead (HTTPSRV-46) | [#4673](https://github.com/amritk/nish/issues/4673) |
| H2C-2 | Medium | `std/net/http2-cleartext.ts` | A graceful stop closes an h2c connection with no linger, so a client that still sends WINDOW_UPDATE, PING or a SETTINGS acknowledgement is reset and loses the end of its last answer; HTTP/2 over TLS does not (TLS-6) | [#4673](https://github.com/amritk/nish/issues/4673) |
| ASYNC-22 | Medium | `runtime/runtime-async.c` (`nish_async_wait_fd`, `_WIN32`) | On Windows a wait registers the program's socket number itself, so a socket closed under a wait and a new one given the same number share that wait. Untested | — |
| PIC-2 | Medium | `runtime/page-gfx-picture.mjs` (`loaded`) | A picture's size is known only after the browser has decoded it, so a small file that claims a large picture costs the browser that memory before it is refused | — |
| JSON-32 | Medium | `std/json-schema.ts` (`unique`, `equals`) | `validate` takes memory that stays until the program or an enclosing scope ends, and a call of it is refused inside a `using` arena block | — |
| HC-1 | Low | `std/net/http1-client-codec.ts` (`http1ClientFieldLine`) | In the default strings mode each response's fields and reason are kept as strings, about 59 bytes a response of three fields, until the program resets its arena; bounded for each response by `maxHeaderBytes`. Spans mode (`fieldsAsSpans`) allocates nothing per response | Move `fetch.ts` and `websocket.ts` to spans mode |
| H2CL-1 | Low | `std/net/http2-client.ts` (`expired`) | A response that keeps moving without finishing (a byte of body, an interim head or a PING now and then) passes neither of the connection's deadlines and holds its stream; a deadline on the whole request is the program's or the carrier's. Memory does not grow | — |
| H2CL-2 | Low | `std/net/http2-client.ts` (`feed`, `gather`, `sendHead`, `frameData`) | The connection's buffers and HPACK table keep the octets last written to them, credentials included, until they are overwritten or the connection is dropped; they hold one program's own exchanges and no key | — |
| AEAD-4 | Low | `runtime/runtime-aes.c` (`nish_aes_schedule`, `nish_aes_block`, `nish_aes_ctr`, `nish_aes_ghash`) | Each kernel now clears every vector register and caller-saved general register before it returns (`nish_aes_clear`), spills no vector register, and wipes the two stack buffers it owns; tests/run.js reads all three in the `-O2` assembly on x86-64, x86-64-v3 and aarch64. What is left: the `debug` profile's `-O0` stack, a signal frame taken while a kernel runs, and the operating system's saved context, none of which a store or clear in the kernel reaches | — |
| AEAD-6 | Low | `std/crypto/chacha20poly1305.ts` (`chacha20Poly1305TagMatch`, `chacha20Poly1305Open`) | A downstream program (vector) reports five sites, four in `chacha20Poly1305TagMatch` and one call in `chacha20Poly1305Open`, that every build here counts as 0, open-world and under `--link`; unreproduced until a `tests/link` case shaped like vector's tests reaches them | — |
| SHA256HW-2 | Low | `runtime/runtime-sha256.c` (`nish_sha256_compress`) | On the SHA-NI and ARMv8 SHA-256 path the state, the message words and every round's intermediates pass through vector registers, and on x86-64 seven spills of them, which no store from C or the language can wipe; the kernel keeps no buffer and writes only the new state to `h`, which HMAC wipes (K1-7). Recorded rather than reached, as AEAD-4 | — |
| CHACHAHW-2 | Low | `runtime/runtime-chacha20.c` (`nish_chacha20_xor`) | On the AVX2 and NEON path the state, every round's working words and the keystream pass through vector registers, and `clang -O2` spills some to the stack, which no store from C or the language can wipe; the stack buffers the kernel names are wiped by volatile stores, and the caller's state is the caller's to wipe. Recorded rather than reached, as AEAD-4 | — |
| RT-38 | Low | `runtime/runtime-net.c` (`nish_recv_fd`) | On Darwin a descriptor `recvFd` keeps is made close-on-exec by an `fcntl` after `recvmsg`, so a child another thread spawns in between inherits it; Linux marks it in the receive. The window RT-30 records for pipes, recorded rather than reached | — |
| RT-66 | Low | `scripts/build.sh`, `src/codegen/target.ts` (`hardeningModuleFlags`) | On ARM64 Android the functions compiled from Nish have no BTI landing pad and unsigned returns: the NDK's clang ignores the module flags that ask for both | — |
| NURING-12 | Low | `runtime/runtime-net.c` (`nr_close`, `nr_pump`) | A lingering close has no deadline: a peer that keeps its window shut holds the slot, up to 256 KiB of unsent bytes and the pool buffers carrying them (at most 368 KiB by a reading of the code, untested); bounded by the set's slots, and a full set ends lingering closes | — |
| NURING-13 | Low | `runtime/runtime-uring.c` (`ur_top_up`), `runtime/runtime-net.c` (`nr_dispatch`) | Accepts stay queued whether or not the program calls `tcpAccept`, so the listen backlog no longer bounds held peers; bounded by the set's slots (NURING-6) | — |
| TLS-7 | Low | `std/net/tls/client.ts` | TLS 1.2 is spoken only when a program asks for it (`allowTls12`, or fetch's `minTlsVersion`), under the profile of [tls12.md](tls12.md); by default it is refused (`protocol_version`, or `illegal_parameter` for the downgrade sentinel), and TLS 1.1 and below always are; 0-RTT and client resumption are not offered | — |
| TLS-9 | Low | `std/net/tls/record-client.ts` (`fail`, `pump`) | A handshake that fails within the `receive` that delivered the ServerHello seals its fatal alert in the clear, before the client's handshake write keys are installed | — |
| JSON-2 | Low | `std/json-tokenizer.ts` (`reset`, `JsonTokEnd`) | A window ending within 64 bytes of 2^31 − 1 is refused so that no offset can overflow; no test reaches it, since it takes a 2 GiB array | — |
| SQL-2 | Low | `std/sqlite.ts` (`columnText`) | `sqlite3_column_text` answers NULL both for SQL `NULL` and when converting the value to text runs out of memory, and `columnText` reads either as `null`. A program can take a value it failed to read for an empty column. `columnInto` tells the two apart and answers `SQLITE_NOMEM`. | — |
| SQL-3 | Low | `runtime/sqlite/nish-sqlite.c` (`unlocked_cursor_rowid`) | Two of the in-place index-rowid read's four bounds on a corrupt record (the header length at most the record's, and the 8-byte load only for a record of at least 8 bytes) are read from the code only; no check fails without either | — |
| SQL-4 | Low | `std/sqlite.ts` (`openDatabase`), SQLite's `unix-excl` VFS | A connection the process opens to a `unix-excl` file on another VFS can release the process's lock: in `journal_mode=DELETE` another process then reads the file. Documented, not enforced | — |
| SQL-6 | Low | `runtime/sqlite/nish-sqlite.c` (`first_int`) | Two of `countRange`'s in-place integer compare's guards on a corrupt record (the record holds the field's bytes after its header, and serial types 10 and 11 are refused) are read from the code only; no check fails without either | — |
| SQL-7 | Low | `runtime/sqlite/nish-sqlite.c` (`cell_local`, `cell_order`) | Four of `countRange`'s in-place leaf reads' guards on a corrupt page (a record on its page, ending at or before `aDataEnd`, the integer inside the record, the 8-byte load from the page's first byte on) are read from the code only; no check fails without any | — |
| X509-12 | Low | `std/crypto/x509.ts` (`x509NameEqual`, `x509NameIsPrefix`) | Names compare as DER byte for byte, not after RFC 5280 §7.1's stringprep, so a re-encoded issuer Name does not chain and a re-encoded directoryName constraint does not match. Fails closed | — |
| X509-13 | Low | `std/crypto/x509.ts` (`x509DerNameSound`) | DER's SET OF order inside a multi-valued RDN is not checked: an unsorted RDN is a sound Name that matches only itself, never its sorted spelling. Fails closed | — |
| PKI-19 | Low | `std/crypto/pki.ts` | Certificate policies are not processed: no policy tree, so a chain is not refused for its policies | — |
| PKI-20 | Low | `std/crypto/pki.ts` | Names chain by DER byte for byte, as X509-12. Fails closed | — |
| PKI-25 | Low | `std/crypto/pki.ts` | Six chains x509-limbo accepts are refused, each under a check kept on purpose. Fails closed | — |
| PKI-30 | Low | `std/crypto/pki.ts` | A leaf without extKeyUsage is accepted, as RFC 5280 reads it, where the BRs require one | — |
| PKI-31 | Low | `std/crypto/pki.ts` | A dNSName subtree with a leading period is read as the names below it, not refused; an excluded one leaves the apex allowed | — |
| PKI-32 | Low | `std/crypto/pki.ts` | A root without a subjectKeyIdentifier anchors a path, since one root Mozilla ships lacks it | — |
| SHM-3 | Low | `runtime/runtime-shm.c` (`adopt`) | A same-user peer that shrinks a region with `ftruncate` makes a later access past the new end a `SIGBUS`, not a checked panic | — |
| CRED-1 | Low | `std/credential.ts` (`set`, `delete`, `get`) | A wipe does not reach the disk blocks of a deleted or replaced secret, the page cache, a backup, or a copy the caller made | — |
| CRED-2 | Low | `std/credential.ts` (`get`, `replaceFile`) | A secret's file cut short, by a power cut or another program of the user, is a shorter secret that nothing detects | — |
| CRED-3 | Low | `std/credential.ts` (`replaceFile`, `sweep`) | A writer killed before its rename leaves the secret in a private `.tmp` file until the next writer | — |
| CRED-4 | Low | `std/credential.ts` (`baseDirectory`, `set`) | The owner and mode of the base directory are not checked, so a user who can write to it can take the store away | — |
| CRED-7 | Low | `std/credential.ts` | Guards no test reaches, listed in the record | — |
| CRED-8 | Low | `std/credential.ts` (`findItem`, `lookFor`), `runtime/runtime-os.c` (`nish_spawn_piped_within`) | A buffer the runtime outgrew while reading the answer of `security` or `secret-tool` keeps part of the secret until the arena reuses it | — |
| CRED-10 | Low | `std/credential.ts` (`get`, `remove`) | The index alone says the Keychain or the Secret Service holds an account, and not in which keychain, so a lost index or another keychain path leaves an item that `delete` answers is not there | — |
| CRED-15 | Low | `std/credential.ts` (`store`, `moveToFile`) | A `security` or `secret-tool` that is stopped, or a `clear` that leaves a locked item, can leave an old copy beside the new one, which the index names, until a later `set` or `delete` removes it | — |
| CRED-16 | Low | `std/credential.ts` (`findItem`, `clearItem`) | `secret-tool` also matches another program's item with the same service and account and more attributes: `delete` removes it, a newer one makes `get` answer `CRED_E_STORE`, and a locked one makes `delete` answer that too | — |
| JSH-4 | Low | `std/json-schema-http.ts` (`clientOptions`) | With `remote` and no `allowedHosts`, a name a schema's author chose is looked up before its address can be refused | — |
| JSH-5 | Low | `std/json-schema-http.ts` (`allowedHosts`) | An entry names no port, so a schema reaches every port of a listed host | — |
| JSH-6 | Low | `std/json-schema-http.ts` (`fetch`) | Redirects count neither in `maxFetches` nor in `maxBytes`, so one document can take up to 12 requests | — |
| JSH-7 | Low | `std/json-schema-http.ts` (`load`) | A schema at an `http` URL can be changed on its way | — |
| JSH-8 | Low | `std/json-schema-http.ts` (`load`) | A redirected document's relative references are resolved against the URL asked for, not the final one | — |
| JSH-9 | Low | `std/json-schema-http.ts` (`load`, `fetch`) | An error holds the whole URL, a password or a token in it included | — |
| SERVE-14 | Low | `std/net/serve.ts` (`serveOn`, `serveFreeSlot`) | No per-peer share of `inFlight`: one client with `inFlight` connections, each holding a slow request, has every other request answered 503 | #1278 |
| SERVE-22 | Low | `std/net/http1-server.ts` (`nextRequest`), `std/net/serve.ts` (`turnAt`) | A partial head pipelined behind an answer that fits the output buffer loses from `headTimeout` the time the handler before it took, computing or awaiting, and a pipelined request's body loses from its 30 s the time handlers of the same pass held the thread, so either connection can be closed early | — |
| STATIC-9 | Low | `std/net/static.ts` (`staticFill`) | A file streamed from disk that shrinks while it is sent goes out at its declared length, the missing tail as zero bytes: no carrier offers an abort | — |
| STATIC-10 | Low | `std/net/static.ts` (`staticFile`) | Where the system has no `openat2` or a container's filter refuses it (`fileOpenNoLinks` answers ENOSYS or EPERM), the path is checked by `realpathSync` and then opened by name, so a writer of the served directory can swap a link between the two | — |
| STATIC-11 | Low | `std/net/static.ts` (`staticLoad`, `staticTag`) | A file rewritten with the same size within the same millisecond keeps its cache slot and its ETag | — |
| STATIC-12 | Low | `std/net/static.ts` | Not proven free of panics under `--number-mode f64`, where its calls reach an index in `std/crypto/sha3.ts`; the default `i32` mode is proven | — |
| STATIC-19 | Low | `std/net/static.ts` (`tryServeHandler`) | The 16-byte `Result` it returns stays in the arena after each answer, and the compiler refuses an `arena()` block around the call; `serveHandler` keeps nothing | — |
| HANDLER-25 | Low | `std/net/handler.ts` (`tryParamStart`, `tryParamEnd`, the other `try` calls) | The `Result` each returns stays in the arena after the request and the caller cannot give it back; the plain call beside each keeps nothing | — |
| HTTPSRV-45 | Low | `std/net/http-server.ts` (`tryParamStart`, `tryParamEnd`) | The same: 16 bytes a call; `paramStart` and `paramEnd` keep nothing | — |
| CI-4 | Low | `src/tools/c-import/c-import.ts` (`readHeader`, `readMacros`) | A header clang refuses has clang's errors printed to stderr as clang wrote them, escape bytes and lines of any file it includes among them, as running clang on the header by hand prints them; the module is not written | — |
| CI-10 | Low | `src/tools/c-import/c-import.ts` (`cImport`, `losesHeader`) | `-o` is compared with the header, the overrides file and the `--include` paths by resolved path, not by file, so an `-o` that is a hard link to the header, the overrides file, an `--include` file or a header inside an `--include` directory, kept where no `--include` path covers it, passes, and the file both names share is overwritten. Untested | — |
| CI-11 | Low | `src/checker/variadic.ts` (`checkVariadicArguments`) | A variadic function with no `format` attribute (`fcntl`, `curl_easy_getinfo`) is held to the types of `CVarArg` only, so a `string` passed to one that writes through it compiles and is overwritten; the count of a `scanf` call's arguments, the sizes it writes, the NULL that ends an `execl` call, a `string` C keeps after the call (`CURLOPT_POSTFIELDS`) and a format whose mark the binding lost are not checked either | — |
| TZ-2 | Low | `std/temporal-tzif-load.ts` (`tzifLoad`) | A zone file is read whole before `tzifParse` refuses one over 1 MiB, so an id naming a large file under the zoneinfo directory costs a read of all of it; the directory is the program's. Untested | — |
| ERRR-1 | Low | `std/failure.ts` (`escapeControls`) | A backslash is kept, so a message holding the text `\x0a` renders as one that held a newline | — |
| ERRR-2 | Low | `std/failure.ts` (`escapeControls`) | C1 controls in UTF-8 and the bidirectional overrides pass through a rendered line unescaped | — |
| SSE-12 | Low | `std/net/sse.ts` (`clampLimit`) | The 2^29 clamp on a limit has no check: one would allocate 512 MiB on every run | — |
| SSE-13 | Low | `std/net/sse.ts` (`feed`) | The linear cost over a stream is read from the code, with no check at two lengths | — |
| HD-2 | Low | `runtime/page-datagram.mjs` (`receive`) | A server that floods costs the page one read per datagram: what the page keeps is bounded at 64, the rate is not | — |
| HD-3 | Low | `runtime/page-datagram.mjs` (`opened`) | Only Chromium was run against a real server; the `createWritable()` branch is pinned by a stand-in | — |
| HF-2 | Low | `runtime/page-fetch.mjs` (`read`) | A 307 or 308 sends a `POST`'s body on to another origin, and the program learns of it only afterwards | — |
| HF-3 | Low | `runtime/page-fetch.mjs` (`run`) | What a browser does with cookies, CORS and redirects was run by hand in Chromium alone, not in CI | — |
| HV-2 | Low | `runtime/page-device.mjs` (`ask`, `onTap`) | No real share sheet was opened and no phone was vibrated: a stand-in pins the page half in CI, and a tap was run by hand in Chromium alone | — |
| SV-3 | Low | `std/host/save.ts` (`storeSave`) | A save is not flushed to the disk, so a power cut soon after a write can lose it and the one it replaced, and a crash halfway through a write leaves one temporary file behind | — |
| SV-4 | Low | `std/host/save-place.ts` (`saveFolders`) | No save was written on macOS: its folder is pinned as text alone. On Windows itself CI runs a few writes, and not the rest of the desktop checks | — |
| ASYNC-2 | Low | `runtime/runtime-async.c` (`nish_async_done`) | A task's generation is 32 bits, so a wait that stays pending while its node is reused 2^32 - 1 times resumes the wrong task | — |
| ASYNC-9 | Low | `runtime/runtime-async.c` (`nish_async_wait_fd`) | Two tasks that wait on one descriptor are both woken by one byte, and the second's blocking read stops the thread | — |
| ASYNC-23 | Low | `runtime/runtime-async.c` (`nish_async_wait_fd`, `_WIN32`) | `WSAPoll` waits on sockets only, so a wait on a file, a pipe or the console answers `false` at once on Windows. Untested | — |
| COMP-20 | Low | `std/net/http-compress.ts` (`HttpCompressor`) | A `maxLength` past 2,146,664,726 bytes gives an empty output buffer, so the compressor silently declines instead of being refused | — |
| JWT-1 | Low | `std/crypto/jwt.ts` (`jwtVerifyPublic`) | A caller that keeps its key or its verifier cannot free what a public-key verify allocates | — |
| JWT-14 | Low | `std/crypto/jwt.ts` (`JwtKey.verifyOnce`) | An application can call `verifyOnce`, which accepts any issuer, subject and `typ` | — |
| K1-11 | Low | `std/crypto/hkdf.ts` (`hkdfExtractInto`, `hkdfExpandWindow`) | Under `--number-mode f64`, a salt or PRK longer than 2^31 − 1 bytes is keyed as its first 2^31 − 1 bytes. Untested | — |
| K1-12 | Low | `std/crypto/hmac.ts` (`hmacWipeSha256`) | A `digest` of a wiped `Sha256` answers 32 bytes of zero state where it used to panic | — |
| MLDSA-5 | Low | `std/crypto/mldsa.ts` (`mldsa65Verify`) | A caller cannot free the memory a call allocates, about 8 KB each | — |
| MLKEM-4 | Low | `std/crypto/mlkem.ts` | The loops over whole polynomials are constant time by reading only: `ct_asm` checks the arithmetic on one coefficient | — |
| MLKEM-5 | Low | `std/crypto/mlkem.ts` (`mlkemEncaps`, `mlkemDecapsExposed`, `mlkemKeyGen`) | A caller cannot free the memory a call allocates. Untested | — |
| MLKEM-6 | Low | `std/crypto/mlkem.ts` (`mlkemEncaps`, `mlkemDecapsExposed`, `mlkemSampleNtt`) | That the data-dependent branches see public data only is read, not checked | — |
| MLKEM-7 | Low | `std/crypto/mlkem.ts` | Which array each wipe reaches is read, not checked: the `-O2` check counts wipes for each function | — |
| PKI-R10 | Low | `std/crypto/pki-roots-host.ts` and its platform readers | The bounds of the store readers are untested | — |
| SHA3-6 | Low | `std/crypto/sha3.ts` (`sha3OneShot`) | `shake128` and `shake256` allocate the length the caller asks for, up to 2 GiB. No test asks for a large one | — |
| SHA3-7 | Low | `std/crypto/sha3.ts` | The sponge around the permutation is constant time by reading only | — |
| CT-24 | Low | `tests/cases/ct_asm_p256.ts` | Seven P-256 kernels read above the timing threshold twice on one Ice Lake CPU, and no reading has been taken on it since: no verdict | — |
| DNS-9 | Low | `runtime/runtime-net.c` (`nishdns_config_read`), `std/net/dns-host.windows.ts` | On Windows, a machine whose only DNS servers are IPv6 loads none. That, the 64 KiB cap and a missing `SystemRoot` are untested | — |
| ERRR-3 | Low | `runtime/runtime-wasm.c` (`nish_chain_buf`) | On `wasm32` a cause chain longer than 4,096 bytes is cut with no line that says so. No test reaches the cut | — |
| ERRR-4 | Low | `runtime/core/result.mjs` (`Result.expect`) | Under `--emit-ts`, `expect` panics with its message alone, without the error and its causes | — |
| ERRR-6 | Low | `runtime/runtime-wasm.c` (`nish_chain_escaped`), `runtime/runtime.c` (`nish_panic_chain`) | Three escapes of a cause chain have no check that fails without them | — |
| HF-2 | Low | `std/net/fetch.ts` (`FetchSyncClient.fetch`) | With `crossOriginRedirects` set, a credential sent under a name of the caller's own (`X-Api-Key`) goes on to the new origin | — |
| HF-3 | Low | `std/net/fetch.ts` (`FetchSyncClient.fetch`, `send`, `dial`) | What each fetch allocates stays in the arena until the program resets it | — |
| HF-18 | Low | `std/net/fetch.ts` (`FetchPool`, `httpClientJoinAsync`) | An async fetch through a pool holds descriptors and about 6 KB until the function that made the pool returns, so a process can reach its `ulimit -n` before `maxParked` | — |
| HF-W1 | Low | `trusting("")` in the Windows section of the tests | Under Wine, the "system roots" check passes whichever roots it reads | — |
| PIC-1 | Low | `runtime/page-gfx-picture.mjs` (`fetched`) | A load has no time limit, so four servers that stop answering hold every later load | — |
| GFX-2 | Low | `runtime/gfx/nish-gfx.c` (`nishgfx_adapter_request`, `nishgfx_device_request`, `nishgfx_offscreen_read`) | A request wgpu-native leaves unanswered for 1000 rounds aborts the process. Untested | — |
| GFX-3 | Low | every call into wgpu-native | Some malformed input makes wgpu-native panic, which aborts; the shim screens the inputs known to | — |
| GFX-4 | Low | `src/driver/run-cache.ts` (`gfxFingerprint`) | The run cache does not key on the graphics archives' bytes, so one replaced by hand keeps the old binary | — |
| GFX-5 | Low | `runtime/gfx/nish-gfx.c` (`nishgfx_device_release`) | A buffer, pipeline or pass used after its device is released can fire a callback into freed memory. Untested | — |
| GFX-6 | Low | `std/gpu/*.ts`, `nishgfx_device_lost` | The paths for a lost device have never run | — |
| GFX-7 | Low | `runtime/page.mjs` (`HostTable`) | A handle kept after its object is released names whatever object takes the slot next. Untested | — |
| GFX-10 | Low | `runtime/gfx/nish-gfx.c` (`event_take`, `nishgfx_event_read`) | The pad slots, a dropped touch event, four masks and three functions are read only from the code | — |
| GFX-12 | Low | `std/gfx.ts` (`GfxNative.presentMode`), `std/gfx/scale.ts` (`ScaleController.side`) | Two bounds, on the present mode and on a side past 16384, are read only from the code | — |
| GFX-13 | Low | `std/gfx.ts` (`runApp`, `gfxTakeRefresh`) | Reading the display's refresh rate, at the start and on another display, is untested | — |
| GFX-14 | Low | `runtime/page-gpu.mjs` (`runGpu`, `gpuBufferRead`) | A buffer map the browser never settles hangs `runGpu`, which has no bound. Untested | — |
| GFX-15 | Low | `std/gfx/pass.ts` (`gfxTargetScaled`) | No check that declares passes resizes a real window | — |
| GFX-16 | Low | `std/gfx.ts` (`gfxPassesDrawable`), `std/gfx/pass.ts` (`GFX_MAX_TARGET_SIDE`) | The replay's second look at each record, and a target past the adapter's limit, are read only from the code | — |
| GFX-17 | Low | `std/gfx.ts` (`GfxPassGroups.groupFor`) | A frame whose draws bind more than 16 distinct sets makes up to 64 bind groups every frame | — |
| GFX-18 | Low | `std/gfx.ts` (`GfxPassCompute`), `runtime/page-gfx.mjs` (`buildPassComputes`) | A compute shader that declares a binding the layout lacks fails as a device error, not a compile error. Untested | — |
| GFX-19 | Low | `std/gfx.ts` (`GfxPassStorages`), `runtime/page-gfx.mjs` (`buildPassStorages`) | A storage the device refuses, and an adapter that allows none, are untested | — |
| GFX-21 | Low | `runtime/page-gfx.mjs` (`startGfx`, `createGfxLoop`) | Stopping the game when the browser loses the device is untested | — |
| GFX-22 | Low | `runtime/runtime-parallel.c` (`nish_jobs_run`), `runtime/runtime-wasm.c` (`nish_wasm_replay`) | A worker terminated from outside in the middle of a piece hangs the page's frame. Untested | — |
| GFX-23 | Low | `runtime/runtime-parallel.c` (`nish_worker_run`), `runtime/runtime-wasm.c` (`nish_thread_block`) | A wasm worker's stack has no guard page: its canary is read after the piece, when the heap below may already be written | — |
| GFX-24 | Low | `runtime/gfx/nish-gfx.c` (`nishgfx_window_open`, `event_take`) | The mouse's scaling on a HiDPI display and a failed first size query are untested | — |
| GFX-25 | Low | `std/gfx.ts` (`gfxDivided`, `runApp`) | The rounding of a divided scene at an odd side is untested for a game that records passes | — |
| GFX-26 | Low | `runtime/gfx/nish-gfx.c` (`nishgfx_pad_rumble`, `rumble_window`) | No pad is attached in any check, so the native rumble path is untested | — |
| GFX-27 | Low | `runtime/gfx/nish-gfx.c` (`event_take`) | The shim's wheel scaling and its focus case are untested | — |
| GFX-28 | Low | `std/gfx/framebuffer.ts`, `runtime/gfx/nish-gfx.c` (`nishPageGfxPresent`) | The hosts' own bounds on a lent frame are untested: std's cap comes first | — |
| GFX-29 | Low | `std/gfx/audio.ts`, `runtime/page-gfx-audio.mjs` | Guards on the sound and voice tables that a later bound backs, and a missing or failing audio device, are untested | — |
| GFX-30 | Low | `runtime/gfx/nish-gfx.c` (the depth states) | The native depth states are read from the code, or run in CI with no mutant that shows a check would fail | — |
| GFX-31 | Low | `std/gfx/pass.ts` (`gfxStorageWrite`, `gfxUniform`) | The native guards of a storage write and the wide uniform's size have no failing check | — |
| GFX-32 | Low | `examples/gfx/demos/trails-draw.ts` | What the neon trails demo says of the GPU objects it makes has no mutant that fails its checks | — |
| GFX-33 | Low | `std/ui/app.ts` (`UiApp`) | Parts of the `nish/ui/app` runner have no failing mutant | — |
| GFX-34 | Low | `std/gfx/input.ts` (`gfxReadInput`) | A program that uses `nish/ui/node` keeps about 1 KB for each call of `gfxReadInput` until it ends | — |
| GFX-35 | Low | `runtime/page-gfx-image.mjs` (`make`), `std/gfx/image.ts` (`gfxImage`) | A game in a page is not told that the browser had no memory for a texture | — |
| GFX-36 | Low | `runtime/page-gfx-text.mjs`, `runtime/page-gfx.mjs` (`keyDown`) | Thirteen guards of a page's text box have no failing mutant, and text typed in the frame a field gets the focus can be lost | — |
| HS-2 | Low | `runtime/page-socket.mjs` (`onMessage`) | The browser holds a whole message before the page can refuse it for its size | — |
| HS-4 | Low | `runtime/page-socket.mjs`, `std/host/socket*.ts` | No test opens a connection from a real browser, so its event order is pinned only as a stand-in plays it | — |
| HS-7 | Low | `std/host/socket.wasm32.ts` (`socketReceive`) | A corrupt `SOCKET_IN` writes the fail request over a close or connect request made earlier in the same step | — |
| HTTPSRV-6 | Low | `std/net/http-server.ts` | The cap on requests bounds a connection, not a peer, so one client with a few connections can hold the whole pool until `bodyTimeout` | — |
| HTTPSRV-25 | Low | `std/net/http-server.ts` (`h1Sniff`) | A read that fails while a slot decides its protocol is untested | — |
| HTTPSRV-29 | Low | `std/net/http-server.ts` (`acceptWebSocket`, `obtain`) | A WebSocket keeps its pool request until it closes, so a client with many can hold the pool | — |
| HTTPSRV-31 | Low | `std/net/http-server.ts` (`drawHandshake`) | The branch for a draw that fails after the client random, and the wipe of its key share, are untested | — |
| HTTPSRV-34 | Low | `std/net/http-server.ts` (`h2TakeTable`, `h2Opened`) | Closing a connection for which no stream table can be made is untested | — |
| H1-7 | Low | `std/net/http1-server.ts` (`Http1Connection.sameHead`) | How long `respond` takes can tell a peer whether two of its own responses share a head | — |
| H3-11 | Low | `std/net/http3-server.ts` (`build`, `unowned`) | A built slot's connection holds all-zero entropy until an accept seeds it. Untested | — |
| JSON-16 | Low | `src/features/collections/emit.ts` (`hashOf`) | A `Map` or `Set` keyed by an `f64` or `f32` hashes without a key, so a peer that chooses the floats can make them collide | — |
| JSON-43 | Low | `std/json-schema-file.ts` (`readFile`) | A file replaced with a symbolic link between the root check and the open is followed out of the root | — |
| JSON-47 | Low | `std/json-schema.ts` (`load`) | A compile's memory grows with the absent URIs times the documents opened one after another | — |
| MP-13 | Low | `std/net/multipart.ts` | The parser's cost bound is read from the code, not tested | — |
| MP-20 | Low | `std/net/multipart.ts` (`finish`, `putBytes`, `multipartFinish`) | Three of the writer's bounds have no check that fails without them | — |
| NURING-44 | Low | `runtime/runtime-uring.c` (`nish_uring_send`, `ur_record`) | The bound on a slot's memory past its unsent bytes is read from the code only | — |
| NURING-58 | Low | `runtime/runtime-uring.c` (`ur_pool_cap`, `ur_release`) | The cap on a ring's list of free send buffers is untested | — |
| NURING-59 | Low | `runtime/runtime-uring.c` (`ur_record`, `ur_release`) | A `ring` server's memory rose from 55 to 75 MB in one bench run, and no later run has reproduced it | — |
| NURING-66 | Low | `runtime/runtime-net.c` (`nr_batch`, `nish_poll_wait_batch`) | A descriptor that becomes ready during a batch's second wait is left to the next call | — |
| OB-5 | Low | `std/net/fetch.ts` (`FetchSyncClient.dial`) | A name the attacker chose is still looked up, so the lookup reaches their nameserver and can carry data out | — |
| OB-6 | Low | `std/net` | The outbound policy covers `nish/net/fetch` alone: no other client checks an address | — |
| OB-7 | Low | `OutboundPolicy.permit` | A permitted prefix is permitted for every name, an attacker's included | — |
| OB-9 | Low | `outboundCarriedV4` | Only the well-known NAT64 prefix is read as carrying an IPv4 address, so a network's own prefix is judged as a global IPv6 address | — |
| PG-1 | Low | `playground/page/main.mjs` | A program's output reaches the playground's terminal unescaped, so it can print escape sequences and text shaped like a diagnostic's link | — |
| PG-3 | Low | `playground/page/main.mjs` (`handOver`) | A paste past 64 KiB reaches the program in parts. Untested | — |
| PG-47 | Low | `pgCarrierTlsStart` | A TLS start whose later draw fails after the client random was drawn is untested | — |
| PG-51 | Low | `PgPool.wanted`, `PgPool.connect`, `pgAsyncDial` | The branches for a pool whose lifecycle rules are wrong are read only from the code: no input reaches them | — |
| REL-2 | Low | `install.sh`, `releaseFetchInstaller` | No signature is checked on a release, so a compromised one installs what it says | — |
| REL-3 | Low | `src/driver/upgrade.ts` (`updateNotice`) | The cache's owner and mode are checked before it is read, so a file swapped between the two is read unchecked | — |
| RT-34 | Low | `runtime/runtime-net.c` (`nish_unix_stale`) | Between the probe of a stale socket file and its unlink another process may bind the path, and its file is the one removed | — |
| SECRET-6 | Low | `runtime/core/result.mjs` (`wipe`, `secureZero`) | Under `--emit-ts` a wipe is a loop of plain stores, and the JavaScript engine may have copied the bytes first | — |
| SQL-12 | Low | `runtime/sqlite/nish-sqlite.c` | Three points of an SQL function's call are read from the code only: a failed text conversion, a wrapped call number and the copy of its result | — |
| WH-8 | Low | module storage, as the module reads it | A page can write a value outside its type into an enum, ranged or `boolean` storage element | — |
| WH-12 | Low | `runtime/runtime-wasm.c` (`nish_fields`) | A page can forge a descriptor in the static data, and the trace then reads a word anywhere in memory. Untested | — |
| WH-13 | Low | `runtime/runtime-wasm.c` (`nish_mark_at`) | A page that instantiates a two-memory module itself can call exports that take an address and hand them any. Untested by the suite | — |

#382 also tracks the emitter half of CG-6. The codegen stage closed CG-6 by
refusing `orReturn` inside a `scope()` region. Joining before the return in
`src/codegen/result.ts` would let that refusal go.

## Corrections still to make

None. The stages listed documentation corrections outside their own files,
and the security-policy stage made every one in the user documentation and in
`codegen.md` and `cli.md`. The three it left open have been made since: `runtime/shim.mjs` and
`runtime/nish.d.ts` open their writes with `O_NOFOLLOW`, as the native
runtime does for RT-4 (#405, [runtime.md](runtime.md)); `scripts/bootstrap.sh`
no longer needs the working-directory fallback (#425, [cli.md](cli.md)); and
`std/README.md` no longer says a string built by `join` can pass 2^31 − 1
bytes, since #427 closed CG-3.

## Writing a record

For contributors. A new attacker-facing file — a `std/net` or `std/crypto`
module, a `runtime/*.c` file, a page runtime that reads the network
(`runtime/page-socket.mjs` with `runtime/page-parts.mjs` and
`std/host/socket*.ts`, `runtime/page-datagram.mjs` with
`std/host/datagram*.ts`, `runtime/page-fetch.mjs` with `std/host/fetch*.ts`)
or acts on the player's device (`runtime/page-device.mjs` with
`std/host/device*.ts`, `runtime/page-save.mjs` with `std/host/save*.ts`), or a
builtin or `nish:` module that reads the network, the terminal or another
process — lands with its record and its row in the tables above, in the same
pull request.

The record states its scope,
each finding fixed with a test shown failing before the fix and passing after,
and each finding left open. `node scripts/security-scope.mjs` refuses a file
of that surface that no record's scope names and that "Not yet audited" does
not list.

- **A findings table opens with `Id` and `Severity`, and its last cell is the
  disposition.** The disposition opens with one of `Fixed`, `Open`, `Holds`,
  `Accepted`, `Decided`, `Closed`, `Recorded`, `Mitigated`, `Narrowed` or
  `Superseded`. `node scripts/security-counts.mjs --check` refuses any other.
  `Decided and fixed` counts as fixed, and `Recorded open` and `Fixed in part`
  count as open.
- **A severity opens with `Critical`, `High`, `Medium`, `Low`, `None` or
  `Informational`.** The last two are not counted, nor is a conditional one
  ("High if it failed"). A finding listed in two records counts in each.
- **Every finding has an id and a row.** `--check` refuses a section, a list
  item, a task, a quotation or a bold paragraph that opens with an id and a
  severity (`ID (Severity`, `ID: Severity`, `ID — Severity`) and has no row in
  its record, any of these that opens with a severity and no id, one id listed
  twice with two answers, and a `|` in a cell that is not written `\|`. It
  cannot see an open item that states no severity, so give one.
- **An open finding is also a row under "Open findings"**, with the severity its
  record gives it. `--check` refuses an open finding with no row there, and a
  row whose finding the record no longer has open at that severity. It counts
  the rows of each id and severity, so where two records share an id it does
  not see that a row describes the wrong one.
- **A record states the commit its `file:line` anchors are at.** A row
  rewritten after that commit names the commit its own anchors are at, rather
  than moving them silently (CG-5).
- **A record's Tests list names every check it cites by its exact
  `check(...)` string**, templated names as templates, so a search for the
  string finds the test in `tests/run.js`.
- **A cache entry's `key`, written last, is its only completeness signal.** A
  hit trusts the stored key alone, equal byte for byte to the computed one; a
  missing or mismatched key is a miss and the entry is rebuilt. Files removed
  by hand from an entry whose key is intact are out of scope for the run cache
  and the runtime cache alike (CLI-5, CLI-11), so a review need not raise
  them.
