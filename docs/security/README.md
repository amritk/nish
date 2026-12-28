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

Counts are by severity, C / H / M / L, and say what is true on `main` now. A
finding one stage left open and a later stage fixed is counted as fixed, under
the record that found it. The notes below the table name each such finding.

| Area | Record | Scope | Fixed (C / H / M / L) | Open (C / H / M / L) |
| --- | --- | --- | ---: | ---: |
| AEADs | [crypto-aead.md](crypto-aead.md) | `std/crypto/chacha20poly1305.ts`, `std/crypto/aes.ts`, `runtime/runtime-aes.c` | 0 / 0 / 0 / 3 | 0 / 0 / 0 / 2 ³⁶ |
| SHA-256 block kernel | [crypto-sha256-hw.md](crypto-sha256-hw.md) | `runtime/runtime-sha256.c`; its lowering (`isSha256Seam` in `src/features/simd/kernels.ts`, `emitKernelArm` in `src/codegen/emit.ts`) | 0 / 0 / 0 / 1 | 0 / 0 / 0 / 1 |
| ChaCha20 keystream kernel | [crypto-chacha20-hw.md](crypto-chacha20-hw.md) | `runtime/runtime-chacha20.c` but its DIT pair, which is [ct-verification.md](ct-verification.md)'s; its lowering (`isChacha20Seam` in `src/features/simd/kernels.ts`, `emitKernelArm` in `src/codegen/emit.ts`) | 0 / 0 / 0 / 1 | 0 / 0 / 0 / 1 |
| P-256 and X25519 | [crypto-ecc.md](crypto-ecc.md) | `std/crypto/p256.ts`, `std/crypto/x25519.ts`, `std/crypto/ed25519.ts`, their constant-time fixtures | 0 / 0 / 0 / 3 | 0 / 0 / 0 / 0 |
| RSA signatures | [crypto-rsa.md](crypto-rsa.md) | `std/crypto/rsa.ts`, `std/crypto/rsa-sign.ts`, and `x509ParseRsaPrivateKey` in `std/crypto/x509.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 ²³ |
| SHA-2, HMAC, HKDF, ct, base64url | [crypto-k1.md](crypto-k1.md) | `std/crypto/sha256.ts`, `sha512.ts`, `hmac.ts`, `hkdf.ts`, `ct.ts`, `base64url.ts` | 0 / 3 / 0 / 7 ¹ | 0 / 0 / 0 / 2 |
| DER, PEM, X.509 | [crypto-x509.md](crypto-x509.md) | `std/crypto/x509.ts` | 0 / 0 / 1 / 12 | 0 / 0 / 0 / 2 |
| Constant-time checks | [ct-verification.md](ct-verification.md) | `tests/ct-asm.js`, `tests/ct-asm-runtime.js`, `tests/ct-timing.js`, the `ct_asm_*` fixtures, the harness in `tests/run.js` | 0 / 0 / 0 / 19 ² | 0 / 0 / 0 / 2 |
| Codegen | [codegen.md](codegen.md) | `src/analysis/bounds.ts`, `src/analysis/attributes.ts`, `src/analysis/escape.ts`, `src/features/parallel/parallel.ts`, `src/codegen/arrays.ts`, `src/checker/arrays.ts`, `src/features/failure/failure.ts` | 0 / 11 / 3 / 4 ³ | 0 / 1 / 0 / 0 |
| C runtime | [runtime.md](runtime.md) | `runtime/*.c`, `runtime/nish.h`; RT-14 to RT-16, RT-18, RT-51 to RT-53 and RT-63 anchor in `src/` (`codegen/strings.ts`, `analysis/escape.ts`, `codegen/emit.ts`, `checker/declarations.ts`, `checker/builtins.ts`, `checker/expressions.ts`, `analysis/attributes.ts`, `features/parallel/parallel.ts`, `checker/structs.ts`, `codegen/classes.ts`, `checker/annotations.ts`, `interop/abi.ts`, `interop/header.ts`) | 0 / 3 / 25 / 23 ⁴ | 0 / 0 / 0 / 2 |
| CLI and `nish run` | [cli.md](cli.md) | `src/compile.ts`, `src/driver/run-cache.ts`, `src/driver/build-cache.ts` (the module cache of `nish run` and a debug `--link`), `src/driver/compilation.ts` (module resolution), `std/cli.ts` (the terminal and colour probe) | 0 / 1 / 2 / 7 ⁵ | 0 / 0 / 0 / 0 |
| TLS 1.3 server and client handshakes, records and TCP carrier | [tls.md](tls.md) | `std/net/tls.ts`, `std/net/tls/codec.ts`, `std/net/tls/schedule.ts`, `std/net/tls/record.ts`, `std/net/tls/record-server.ts`, `std/net/tls/client.ts`, `std/net/tls/client-auth.ts`, `std/net/tls/record-client.ts`, `std/net/tls/verify.ts`, `std/net/tls-tcp.ts` | 0 / 0 / 1 / 7 ⁹ | 0 / 0 / 0 / 2 |
| TLS 1.2 client handshake, key schedule and record protection | [tls12.md](tls12.md) | `std/net/tls/client12.ts`, `std/net/tls/prf12.ts`, `std/net/tls/record12.ts`; the TLS 1.2 parts of `std/net/tls/client.ts` and `std/net/tls/record-client.ts` | 0 / 0 / 0 / 2 | 0 / 0 / 0 / 0 |
| QUIC packets, connections and listener | [quic.md](quic.md) | `std/net/quic-packet.ts`, `std/net/quic.ts`, `std/net/quic-frame.ts`, `std/net/quic-conn-params.ts`, `std/net/quic-conn-ack.ts`, `std/net/quic-conn-cid.ts`, `std/net/quic-listener.ts`, `std/net/quic-recovery.ts` | 0 / 0 / 1 / 11 ¹¹ | 0 / 0 / 0 / 0 |
| Supply chain | [supply-chain.md](supply-chain.md) | `install.sh`, `bin/`, the install, seed and build scripts, `.github/workflows/`, `runtime/nish.mjs` and `shim.mjs`, `web/`, the agent-skill linker | 3 / 0 / 6 / 25 | 0 / 0 / 0 / 0 ⁶ |
| HTTP/1.1 and WebSocket | [http1-codec.md](http1-codec.md) | `std/net/http1-codec.ts`, `std/net/http1-server.ts`, `std/net/websocket.ts` | 0 / 0 / 3 / 6 | 0 / 0 / 0 / 0 ⁷ |
| HTTP/1.1 client | [http1-client-codec.md](http1-client-codec.md) | `std/net/http1-client-codec.ts` | 0 / 0 / 1 / 0 | 0 / 0 / 0 / 1 |
| Blocking HTTP client | [fetch.md](fetch.md) | `std/net/fetch.ts`, on Linux, macOS and Windows | 0 / 0 / 2 / 12 | 0 / 0 / 0 / 4 |
| Outbound policy | [outbound.md](outbound.md) | `std/net/outbound.ts` | 0 / 1 / 2 / 3 | 0 / 0 / 0 / 4 |
| HTTP/2 | [http2.md](http2.md) | `std/net/http2.ts`, `std/net/http2-tls.ts`, `std/net/hpack.ts` | 0 / 0 / 2 / 3 | 0 / 0 / 0 / 0 ⁷ |
| HTTP/2 over cleartext (h2c) | [http2-cleartext.md](http2-cleartext.md) | `std/net/http2-cleartext.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 1 |
| HTTP/2 client connection | [http2-client.md](http2-client.md) | `std/net/http2-client.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 2 |
| HTTP/3 | [http3.md](http3.md) | `std/net/http3.ts`, `std/net/http3-server.ts` | 0 / 0 / 0 / 11 | 0 / 0 / 0 / 1 ⁷ |
| QUIC on every core | [quic-multicore.md](quic-multicore.md) | the UDP path of `nish/net/prefork`; the worker byte in `std/net/quic.ts`, `std/net/quic-listener.ts` and `std/net/quic-conn-cid.ts` | 0 / 0 / 0 / 2 | 0 / 0 / 0 / 0 ²⁷ |
| WebTransport | [webtransport.md](webtransport.md) | `std/net/webtransport.ts` | 0 / 0 / 0 / 2 | 0 / 0 / 0 / 0 ⁷ |
| JSON | [json.md](json.md) | `std/json-tokenizer.ts`, `std/json-lines.ts`; the typed layer: `std/json-typed.ts`, `std/json-constraints.ts`, `src/features/json/typed.ts`, `src/features/json/emit.ts`, its `constraints` checks included; the dynamic tree: `std/json-value.ts`, `JsonWriter.keyBytes` and `stringBytes` in `std/json.ts`, `jsonEqual` and its key sort in `std/json-equal.ts`; the recovering reader: `std/json-recover.ts`; the schema validator: `std/json-schema.ts`, and its file loader: `std/json-schema-file.ts`; the global `Map`'s key hashes: `std/collections.ts`, `src/features/collections/emit.ts` | 0 / 0 / 10 / 14 | 0 / 0 / 1 / 4 ¹⁰ |
| Percent-decoding and encoding, query strings, form bodies and URL parsing | [url.md](url.md) | `std/net/url.ts`; `std/atoms/hex.ts`, the hex digits every parser here shares | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 ¹² |
| YAML into a JsonDocument | [yaml.md](yaml.md) | `std/yaml-json.ts`, `std/yaml.ts` (the merge check, and the cost of key, anchor and tag lookups) | 0 / 0 / 7 / 2 | 0 / 0 / 0 / 0 |
| Error chain rendering | [error-render.md](error-render.md) | The rendering section of `std/failure.ts`; its rewrite in `importFailure` and `importFailureCall` (`src/checker/checker.ts`) and `renderCall` (`src/emit-ts/failure.ts`); `expect`'s panic, `nish_panic_chain` (`runtime/runtime.c`, `runtime/runtime-wasm.c`) and `emitExpectPanic` (`src/codegen/result.ts`) | 0 / 0 / 0 / 1 | 0 / 0 / 0 / 5 |
| `nish:secret` checker rules | [secret.md](secret.md) | `src/features/secret/secret.ts`; `Compilation.checkSecrets` in `src/driver/compilation.ts`; the field rule's `src/checker/structs.ts`, `src/checker/members.ts`, `src/interop/header.ts`, `src/analysis/attributes.ts`, `src/diagnostics/codes.ts` and `src/checker/types.ts` | 0 / 0 / 2 / 3 | 0 / 0 / 0 / 0 |
| HTTP router | [router.md](router.md) | `std/net/router.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 ¹³ |
| Static files | [static.md](static.md) | `std/net/static.ts` | 0 / 0 / 2 / 3 | 0 / 0 / 0 / 4 ³² |
| Regular expressions | [regex.md](regex.md) | `std/regex.ts`; the `nish_regex_scan` kernel in `runtime/runtime-simd.c`, its contract in `runtime/nish.h` and its lowering in `src/features/simd/kernels.ts` | 0 / 0 / 1 / 7 | 0 / 0 / 1 / 0 ¹⁴ |
| Glob patterns | [glob.md](https://github.com/amritk/nish/blob/main/docs/security/glob.md) | `std/glob.ts` | 0 / 0 / 0 / 2 | 0 / 0 / 0 / 0 |
| TrueType fonts | [font.md](https://github.com/amritk/nish/blob/main/docs/security/font.md) | `std/font/ttf.ts`, `std/font/raster.ts` | 0 / 0 / 1 / 0 | 0 / 0 / 0 / 0 |
| PNG pictures | [png.md](https://github.com/amritk/nish/blob/main/docs/security/png.md) | `std/png.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
| `nish:term` and `std/term` | [term.md](term.md) | `runtime/runtime-term.c`, `std/term.ts`; the `nish:term` builtins' checker rules in `src/` | 0 / 0 / 1 / 4 | 0 / 0 / 0 / 0 |
| `nish/bytes` runs and `copyBytes` | [bytes.md](bytes.md) | `runtime/runtime-bytes.c` (with `nish_json_put_string`'s walks), `std/bytes.ts`; their lowering in `src/features/simd/kernels.ts` and `src/codegen/arrays.ts`; the N-API array argument in `src/interop/napi.ts` | 0 / 0 / 0 / 2 | 0 / 0 / 0 / 0 |
| Browser host | [runtime-browser.md](runtime-browser.md) | `runtime/browser.mjs`, `runtime/browser.d.ts`, `runtime/core/host.mjs` | 0 / 0 / 1 / 1 | 0 / 0 / 0 / 0 ¹⁵ |
| `--sandbox` | [sandbox.md](sandbox.md) | `runtime/runtime-sandbox.c`; the wrapper and the scope constants in `src/codegen/emit.ts`; the flag, its refusals and the directory scopes in `src/compile.ts`, `src/driver/options.ts`; the `ffi` widening in `src/driver/compilation.ts`; the spawn handed to the sandbox in `runtime/runtime-os.c` | 0 / 1 / 1 / 1 | 0 / 0 / 0 / 0 |
| io_uring ring layer | [net-uring.md](https://github.com/amritk/nish/blob/main/docs/security/net-uring.md) | `runtime/runtime-uring.c`; the ring slot layer in `runtime/runtime-net.c` | 0 / 2 / 12 / 20 | 0 / 0 / 0 / 6 ³⁸ |
| Shared memory between processes | [shm.md](shm.md) | `runtime/runtime-shm.c`, `std/sync/shm.ts`, `std/sync/ring.ts`, `src/features/shm-window/window.ts`, `src/features/shm-window/emit.ts` | 0 / 0 / 1 / 3 | 0 / 0 / 0 / 1 |
| SQLite amalgamation and `nish/sqlite` | [sqlite.md](sqlite.md) | `runtime/sqlite/sqlite3.c`, `runtime/sqlite/sqlite3.h`, `runtime/sqlite/nish-sqlite.c`, `std/sqlite.ts` | 0 / 0 / 2 / 3 | 0 / 0 / 1 / 6 |
| Stored credentials | [credential.md](credential.md) | `std/credential.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 9 |
| A dependency's capabilities | [capabilities.md](capabilities.md) | `src/driver/compilation.ts` (`readCapabilityPolicy`, `packageDirectory`, `settleOwner`, `dependencyAbove`, `rootPackageDirFor`, `grantOf`, `lockRows`, `refuseDependencyCapabilities`), `src/capabilities/report.ts` (`dependencyPackages`, `dependencyMasks`, `dependencyWitness`, `chargeOutside`), `src/driver/manifest.ts` (`manifestReadGrants`, `grantPlace`); the grant arguments (`grantArgument`, `refuseNarrowGrants`, `narrowSandbox` in `src/driver/compilation.ts`, `literalReaches` in `src/capabilities/report.ts`) | 0 / 1 / 0 / 0 | 0 / 0 / 1 / 0 ¹⁶ |
| A package's C link | [package-link.md](package-link.md) | `src/driver/manifest.ts` (`manifestNish`'s `link` key, `manifestLink`, `manifestReadLinkObject`, `manifestReadLinkList`, `manifestReadLinkGrants`, `manifestLinkLibrary`, `manifestPrintableAscii`, `manifestLinkProblem`, `manifestLinkFileProblem`, `manifestLinkSuffixes`, `manifestLinkEndsIn`, `manifestLinkOutside`), `src/driver/link-inputs.ts`, `src/compile.ts` (`readLinkSet`, `readDependencyLinks`, `linkPackages`, `refuseUngranted`, `addLinkRequest`, `linkEntry`, `linkDirectory`, `addLinkFile`, `addPkgConfig`, `readLinkIncludes`, `linkProgram`), `src/driver/run-cache.ts` (`LinkSet`, `makeRulePaths`, `linkSetLines`, `runCacheKey`), `scripts/build.sh` (the `--link-*` flags, `--link-file` and `--c-heap`), `runtime/page-libc.c`, `runtime/page-libc/*` | 0 / 0 / 1 / 2 | 0 / 0 / 0 / 0 ³⁰ |
| PostgreSQL client, its handler carrier and async pool | [postgres.md](postgres.md) | `std/net/postgres.ts`, `std/net/postgres-carrier.ts`, `std/net/postgres-async.ts`, `std/crypto/scram.ts` | 0 / 0 / 10 / 11 | 0 / 0 / 0 / 2 ¹⁷ |
| bcrypt | [crypto-bcrypt.md](crypto-bcrypt.md) | `std/crypto/bcrypt.ts`, `std/crypto/bcrypt-batch.ts` | 0 / 0 / 1 / 0 | 0 / 0 / 0 / 0 ¹⁸ |
| Compression and HTTP content coding | [compress.md](compress.md) | `std/compress/deflate.ts`, `gzip.ts`, `zlib.ts`, `inflate-reader.ts`, `checksum.ts`, `runtime/runtime-checksum.c`, `std/net/http-compress.ts`, `Http1Connection.acceptEncoding`, `acceptEncodingOf`, `identityRefused`, `respondEncoded` and `unrespond` in `std/net/http1-server.ts` | 0 / 0 / 4 / 2 | 0 / 0 / 0 / 1 ¹⁹ |
| P-384 ECDSA verification | [crypto-p384.md](crypto-p384.md) | `std/crypto/p384.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 ²⁰ |
| PKI trust anchors | [crypto-pki.md](crypto-pki.md) | `std/crypto/pki-roots.ts`, `std/crypto/pki-roots-host.ts`, `std/crypto/pki-roots-host.windows.ts`, `std/crypto/pki-roots-host.darwin.ts`, `std/crypto/pki-roots-records.ts`, `runtime/runtime-keychain.c`; `nishpki_store_read` in `runtime/runtime-os.c` | 0 / 1 / 0 / 2 | 0 / 0 / 0 / 1 ²¹ |
| PKI path validation and hostnames | [crypto-pki.md](crypto-pki.md) | `std/crypto/pki.ts`, `std/crypto/public-suffix.ts` | 0 / 0 / 1 / 9 | 0 / 0 / 1 / 6 ²⁴ |
| DNS stub resolver, its codec, `resolv.conf` and `hosts` | [dns.md](dns.md) | `std/net/dns.ts`, `std/net/dns-resolver.ts`, `std/net/dns-message.ts`, `std/net/dns-config.ts`, `std/net/dns-host.ts`, `std/net/dns-host.windows.ts`, `nishdns_config_read` in `runtime/runtime-net.c` | 0 / 0 / 2 / 2 | 0 / 0 / 0 / 1 ²² |
| JSON Web Tokens, and HMAC's keyed state | [crypto-jwt.md](crypto-jwt.md) | `std/crypto/jwt.ts`; `std/crypto/hmac.ts`'s `HmacKey` section | 0 / 0 / 1 / 3 | 0 / 0 / 0 / 2 ²⁵ |
| OpenID Connect discovery and the JWK Set | [oidc.md](oidc.md) | `std/net/oidc.ts` | 0 / 0 / 1 / 5 | 0 / 0 / 0 / 0 ²⁹ |
| HTTP request handler | [handler.md](handler.md) | `std/net/handler.ts` | 0 / 0 / 6 / 3 | 0 / 0 / 0 / 0 |
| Async server | [serve.md](serve.md) | `std/net/serve.ts` | 0 / 1 / 1 / 1 | 0 / 0 / 0 / 2 |
| One HTTP server for HTTP/1.1, 2 and 3 | [http-server.md](http-server.md) | `std/net/http-server.ts` | 0 / 0 / 10 / 2 | 0 / 0 / 1 / 5 |
| Upstream HTTP calls | [upstream.md](upstream.md) | `std/net/upstream.ts` | 0 / 0 / 3 / 1 | 0 / 0 / 0 / 0 ²⁶ |
| The wasm-host boundary: module storage, windows, panics and `nish/page` | [wasm-host.md](wasm-host.md) | `runtime/page.mjs`, `runtime/page.d.ts`, `std/host/ring.ts`; the `nish.panic` import in `runtime/runtime-wasm.c`; the generated loader's `panicText`, `panicOf`, `guardLoader` (`refuse`, `typedIn`, `stringOut`), `stringIn`, `payloadIn`, `resultIn`, `arrayIn`, `hostImportsOf` (`text`), `pushHostEntry` and `layoutLoader`, and the wrapper's `wasmTypedIn`, `wasmPayloadWriter` and `refused`, in `src/interop/wasm.ts`; `emitHostWindow` and `emitHostString` in `src/codegen/strings.ts`, `hostWindowProven` in `src/analysis/attributes.ts`, `src/features/module-storage/storage.ts`, and `std/host/text.ts`; root storage's keep (`nish_runtime_root_keep` and its trace) and the second memory's copies and crossings in `runtime/runtime-wasm.c`, `runtime/wasm-memories.mjs`, and its descriptors in `src/features/module-storage/root.ts` | 0 / 1 / 3 / 6 ²⁸ | 0 / 0 / 0 / 3 |
| `nish/host/socket` and its page half | [host-socket.md](host-socket.md) | `std/host/socket.wasm32.ts`, `std/host/socket.ts`, `runtime/page-socket.mjs`, `runtime/page-socket.d.ts`, `runtime/page-parts.mjs`, `runtime/page-parts.d.ts`; where `startGame` in `runtime/page-game.mjs` and `startGfx` in `runtime/page-gfx.mjs` load the parts, and where `startGame` calls them around each step and `createGfxLoop` around each frame's steps and update | 0 / 0 / 1 / 2 | 0 / 0 / 0 / 3 |
| `nish/host/datagram` and its page half | [host-datagram.md](host-datagram.md) | `std/host/datagram.wasm32.ts`, `std/host/datagram.ts`, `runtime/page-datagram.mjs`, `runtime/page-datagram.d.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 2 |
| `nish/host/fetch` and its page half | [host-fetch.md](host-fetch.md) | `std/host/fetch.wasm32.ts`, `std/host/fetch.ts`, `runtime/page-fetch.mjs`, `runtime/page-fetch.d.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 2 |
| `nish/host/device` and its page half | [host-device.md](host-device.md) | `std/host/device.wasm32.ts`, `std/host/device.ts`, `runtime/page-device.mjs`, `runtime/page-device.d.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 1 |
| `nish/host/save` and its page half | [host-save.md](host-save.md) | `std/host/save.wasm32.ts`, `std/host/save.ts`, `std/host/save-place.ts`, `runtime/page-save.mjs`, `runtime/page-save.d.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 2 |
| Async executor | [async.md](async.md) | `runtime/runtime-async.c`, its `WSAPoll` wait on Windows included; the emitted driver and `awaitAll`'s lanes (`src/features/async/emit.ts`); what a spawned task may share (`src/features/async/check.ts`, `src/features/region/rules.ts`); `nish_region_adopt` and `nish_region_lane` in `runtime/runtime-region.c` and the carved chunks they leave in `runtime/runtime.c` | 0 / 1 / 9 / 4 | 0 / 0 / 1 / 3 |
| Update notice, `nish upgrade` and `nish/release` | [release.md](release.md) | `std/release.ts`, `src/driver/upgrade.ts`; `noticeSuppressed`, `selfPath`, `upgrade` and `cachedTool` in `src/compile.ts` | 0 / 0 / 0 / 5 | 0 / 0 / 0 / 2 |
| Header import, `nish c-import`, and C callbacks | [c-import.md](c-import.md) | `src/tools/c-import/c-import.ts`, `src/tools/c-import/model.ts`, `src/tools/c-import/cjson.ts`, `src/tools/c-import/ast-stream.ts`, `src/tools/c-import/ownership.ts`, `src/tools/c-import/handles.ts`, `src/tools/c-import/companion.ts`, `src/tools/c-import/cpp.ts`, `src/tools/c-import/cpp-import.ts`; the NL3062 data-model refusal in `src/driver/compilation.ts`; the build's plain-`char` sign in `src/checker/visibility.ts`; the NL3073 refusal and the C callback refusals in `src/features/fnrefs/fnrefs.ts` and its C-ABI entry and guard in `src/features/fnrefs/emit.ts`; the close order of a handle and the one it was opened from in `src/features/handles/ties.ts`; the panic hook and `nish_init` a C host calls in `runtime/runtime.c`, and `--lib` in `scripts/build.sh` | 0 / 0 / 3 / 5 | 0 / 0 / 0 / 2 ³¹ |
| Protobuf wire format | [protobuf.md](https://github.com/amritk/nish/blob/main/docs/security/protobuf.md) | `std/net/protobuf.ts`; `src/tools/proto/lex.ts`, `src/tools/proto/parse.ts`, `src/tools/proto/emit.ts`, `src/tools/proto/cli.ts` and the `decode` methods they write | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
| gRPC calls, unary and streaming | [grpc.md](https://github.com/amritk/nish/blob/main/docs/security/grpc.md) | `std/net/grpc.ts` | 0 / 0 / 3 / 0 | 0 / 0 / 0 / 0 ³³ |
| Graphics shim over wgpu-native and SDL3, `nish/page/gpu` in the browser, and `nish/gfx` with `nish/page/gfx` | [gfx.md](https://github.com/amritk/nish/blob/main/docs/security/gfx.md) | `runtime/gfx/nish-gfx.c`, `runtime/gfx/nish-gfx.h`, `runtime/page-gpu.mjs`, `runtime/page-gfx.mjs`, `runtime/page-gfx-advice.mjs`, `runtime/page-gfx-audio.mjs`, `runtime/page-gfx-image.mjs`, `runtime/page-gfx-input.mjs`, `runtime/page-gfx-mesh.mjs`, `runtime/page-gfx-screen.mjs`, `runtime/page-gfx-sprite.mjs`, `runtime/page-gfx-stream.mjs`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/gfx/*.ts`, `std/ui/app.ts`, `examples/gfx/demos/web/coi-sw.js`, `examples/gfx/demos/web/_headers` | 0 / 0 / 0 / 4 | 0 / 0 / 0 / 30 ³⁴ |
| multipart/form-data and media types | [multipart.md](https://github.com/amritk/nish/blob/main/docs/security/multipart.md) | `std/net/multipart.ts`; `std/net/multipart-random.ts`; the media-type section of `std/net/http-fields.ts` (`MediaType`, `mediaTypeParse`, `formDataDispositionParse`, `mediaTypeParam` and their helpers) | 0 / 0 / 1 / 1 | 0 / 0 / 0 / 2 ³⁵ |
| TZif zone files and zone ids | [temporal-tz.md](https://github.com/amritk/nish/blob/main/docs/security/temporal-tz.md) | `std/temporal-tzif.ts`, `std/temporal-tzif-load.ts`, `std/temporal-tzdata.ts`, `std/temporal-tzdata-embedded.ts` | 0 / 0 / 0 / 5 | 0 / 0 / 0 / 1 ³⁷ |
| SHA-3 and SHAKE | [crypto-sha3.md](https://github.com/amritk/nish/blob/main/docs/security/crypto-sha3.md) | `std/crypto/sha3.ts` | 0 / 0 / 0 / 2 | 0 / 0 / 0 / 3 ³⁹ |
| ML-KEM-768 | [crypto-mlkem.md](https://github.com/amritk/nish/blob/main/docs/security/crypto-mlkem.md) | `std/crypto/mlkem.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 4 ⁴⁰ |
| ML-DSA-65 verification | [crypto-mldsa.md](https://github.com/amritk/nish/blob/main/docs/security/crypto-mldsa.md) | `std/crypto/mldsa.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 1 ⁴² |
| Playground page: share links, Run and Stop, stdin and `--serve` | [playground.md](https://github.com/amritk/nish/blob/main/docs/security/playground.md) | `playground/page/share.mjs`, `playground/page/main.mjs`, `playground/worker/run.mjs`, `playground/worker/build.mjs`, `playground/worker/check.mjs`, `playground/build.mjs`; the stdin reader in `web/wasi.mjs` | 0 / 0 / 0 / 2 | 0 / 0 / 0 / 2 |
| std/crypto under Valgrind | [ct-memcheck.md](https://github.com/amritk/nish/blob/main/docs/security/ct-memcheck.md) | `tests/ct-memcheck.js`, `tests/ct-memcheck/`, the `ct_memcheck` section of `tests/run.js` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
| Server-sent events | [sse.md](https://github.com/amritk/nish/blob/main/docs/security/sse.md) | `std/net/sse.ts` | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 2 ⁴¹ |
| `nish schema`: the text of the module or schema and the messages it writes | [schema.md](https://github.com/amritk/nish/blob/main/docs/security/schema.md) | `src/tools/schema/emit.ts`, `src/tools/schema/cli.ts`, `src/tools/schema/read-module.ts`, `src/tools/schema/reverse.ts` | 0 / 0 / 0 / 2 | 0 / 0 / 0 / 0 |
| Picture files, `nish/gfx/picture` | [gfx-picture.md](https://github.com/amritk/nish/blob/main/docs/security/gfx-picture.md) | `std/gfx/picture.ts`, `std/gfx/picture.wasm32.ts`, `runtime/page-gfx-picture.mjs` | 0 / 0 / 0 / 0 | 0 / 0 / 1 / 1 |
| **Total** ⁸ | | | **3 / 27 / 151 / 311** | **0 / 1 / 8 / 146** |

1. K1-6 (High) was found by the K1 stage and fixed by the two after it: `push`
   and `new Array` by the codegen stage, and the file reads and concatenation
   by the runtime stage. The one source left, `join`, was closed with CG-3
   (#427, for #382) and is counted under it.
2. CT-13, High *if real*, is closed as an artefact and is not counted: it did
   not reproduce in 54 later runs on a VM of the same class or in three
   weekly runs on the CI runners, and `ladderStep`'s code on both targets is
   made of instructions whose time does not follow their operands. The host
   and the driver layout that read the 35–42 were never re-measured, so its
   cause is not known. CT-19 (Low), the weekly run failed by one
   reading of `macEqual` that did not repeat, is fixed by the harness's
   re-measure rule and counted as a fixed Low.
3. CG-9 (Low) was fixed by the runtime stage as RT-7; the codegen record
   counts CG-9 and the runtime record counts RT-7. K1-6, which the codegen
   record also lists, is counted once, under K1. CG-19 (High), whose array a
   `push` grows, is fixed. The Total moves by it: fixed +1 High.
4. RT-9 added the ownership primitives CLI-7 and CLI-9 need; it is counted as a
   fixed Low. RT-10, RT-11, RT-12 and RT-13 (Low) were left open by the runtime
   stage and fixed by #405 (closes #387). The "CG-3 (rest)" row of that record
   is CG-3 and is counted under codegen. RT-14 (Medium), a `string` lent to C
   by a `declare function` (WP27 S3.1), was decided and fixed by the stage that
   found it, and is counted as a fixed Medium; its anchors are in `src/`, not
   in the runtime. RT-15 (Medium), a `string` a `declare function` returns
   (WP27 S3.2), is counted the same way. So is RT-16 (Medium), `readCString`
   and the literal `null` a `CPtr | null` parameter takes (WP27 S3.3), and
   RT-18 (Medium), a `u8[]` lent to C with its count checked (WP53 B1.2), and
   RT-20 (Medium), the C resource a `using` owns (#861), and RT-51 (Medium),
   a `declare class` lent to C by pointer (WP27 S4.1), and RT-52 (Medium),
   `readStruct`, a C struct copied out (WP27 S4.2). RT-21 (Low),
   `nish_argv_init` testing `malloc`'s answer for null only after computing
   from it, was found by #888's harness stage while building the runtime under
   UBSan, fixed there, and is counted as a fixed Low.

   RT-24 and RT-25 (Medium), the mode race and the link a secret's
   write could follow, and RT-26 (Low), the umask on `mkdirSyncMode`, were
   decided and fixed by the stage that added the mode-taking writes (#992),
   and are counted as fixed. RT-27, RT-28 and RT-30 (Medium) and RT-29
   (Low), `spawnPiped`'s deadlock, output cap, pipe descriptors and SIGPIPE,
   were found and fixed by the stage that added it, and are counted as
   fixed; RT-30's Darwin window is recorded in the row and is not counted.

   RT-31, the stdin channel itself, is a decision and is not counted, and so
   is RT-32, how `netMss` reads the kernel's reply (#1094).
   RT-33 and RT-35 (Medium) and RT-36 (Low), the Unix path copy, the socket
   file's mode window and the error paths of the Unix-domain calls, were
   found and fixed by the stage that added them, and are counted as fixed.
   RT-34 (Low), the stale-socket unlink racing another binder, is counted as
   an open Low: its boundary is the socket's directory.

   RT-37 (Low), the descriptors `recvFd` closes and the family check, and RT-40
   (Low), `spawnWithFds`' self-dups and collisions, were found and fixed by the
   stage that added descriptor passing, and are counted as fixed. RT-38 (Low),
   the window on Darwin before a received descriptor is close-on-exec, is
   counted as an open Low. RT-39, what `peerCredentials` reads and when, is a
   decision and is not counted. RT-17 and RT-19 were amended there, not
   reopened.

   RT-41 (High), RT-42 (Medium), RT-43 and RT-44 (Low), the region
   handle's checks, the enter and leave order, the table's limits and the
   chunk sizes, were found and fixed by the stage that added regions to the
   runtime (WP46 stage 1) and are counted as fixed. RT-45 (Medium), a mark
   carried across a region boundary, RT-46 (Low), the lock a region panic
   holds, and RT-47 (Low), the unbounded chunk doubling, were fixed by the
   stage that gave regions to the language (WP46 stage 2) and are counted as
   fixed. RT-48 (Medium), a child region pointing into its parent's memory,
   was fixed in the design of child regions and is counted as fixed. RT-49
   (Medium), `spawnPipedWithin`'s unbounded final wait, was found and fixed
   by the stage that added it and is counted as fixed; its pid-only kill and
   the grandchild it leaves are a decision and are not counted.

   RT-50 (Medium), the file-window reads' path, open flags, window and
   position checks, was found and fixed by the stage that added `fileOpen`,
   `fileReadAt`, `fileSize` and `fileClose` (WP44 F1), and is counted as a
   fixed Medium. Its use after close is recorded in the row, as nothing
   checks it for a socket either, and is not counted, as RT-30's Darwin
   window is not.

   RT-53 (Low), the `cErrno` slot and the errno capture around a C call
   (WP27 S5), was reviewed with nothing to fix and is not counted.

   RT-55 and RT-58 (Medium), the 8-byte realign of a compact-class offset
   and the range chunk kept from `realloc`, and RT-56 and RT-57 (Low), the
   refused reservation's message and the debug fault window, were found and
   fixed by the stage that added the compact-class range (WP48 stage 1) and
   are counted as fixed. RT-17, RT-19, RT-23 and RT-54 are decisions and are
   not counted. With them the row was recounted from the record's table:
   fixed 0 / 3 / 24 / 21, open 0 / 0 / 0 / 2 (RT-34, RT-38). The row it
   replaced, 0 / 3 / 21 / 17, had missed one fixed Medium and two fixed
   Lows; the Total moves by the row's change, fixed +3 Medium and +4 Low.

   RT-59 (Low), a sized scope's thread start that ended the process when the
   system refused a thread, was fixed by the stage that has `s.join()` answer
   the errno (#2592), and is counted as a fixed Low: fixed 0 / 3 / 24 / 22,
   and the Total moves by +1 Low.

   RT-60 (Medium), `udpSendBatch` and `udpRecvBatch` reading positions and
   counts the program chose into `sendmmsg` and `recvmmsg`, was fixed before
   landing by the stage that adds them (#2904): every argument is checked
   before the first system call and the count clamped to 1,024. It is counted
   as a fixed Medium: fixed 0 / 3 / 25 / 22, and the Total moves by +1 Medium.

   RT-61, that the path builtins' `Result` forms (#2888) reach the kernel
   through the old calls' own runtime functions and add only the errno, is a
   decision and is not counted. RT-62, that the descriptor and stat builtins'
   `Result` forms (#2889) do the same for
   `fileOpen`, `fileReadAt`, `fileSize`, `fileClose`, `lstatOwnerModeSync` and
   `statMtimeSync`, is a decision and is not counted.

   RT-63, a tag a C host writes into a function-typed field an
   `--emit-header` build lists (WP93 S3), is a property checked and found to
   hold, and is not counted, as WH-11 is not.

   RT-64 (Low), the cgroup quota read through a `0::/../x` path the kernel
   writes for a cgroup outside the reader's namespace, which named a
   `cpu.max` outside `/sys/fs/cgroup`, was fixed while answering a CodeQL
   alert on the same function. It is counted as a fixed Low: fixed
   0 / 3 / 25 / 23, and the Total moves by +1 Low.

   RT-65, `nish:string`'s builder grown while another arena's builder stack
   is current (WP56 S2), is a property checked and found to hold, and is not
   counted.
5. CLI-6 (Medium) was fixed in the runtime as RT-4. The compiler is built by
   the last release, so `nish` itself has the fix from 0.16.0. CLI-8 (Low)
   was left open by the CLI stage and fixed by #425 (for #386): the cache
   entry is named by a SHA-256. CLI-7 and CLI-9 (Low) were fixed by #486 once
   the release carrying RT-9's primitives seeded the compiler, and are counted
   as fixed Lows.
6. SC-17 (Low) is accepted rather than open, and is not counted: `curl … | sh`
   runs `install.sh` unverified, and the record says why that stands.
   SC-36 (Low) is accepted too, once narrowed: Cloudflare builds the
   playground from `main`, with an account-wide token beside the build.
   SC-34 (Low) is counted as fixed for its zod half; its minimatch half is
   accepted, with the reason in the record.
   SC-16 (Low), left open by the supply-chain stage, was fixed by #389's
   build provenance attestation and is counted as a fixed Low. SC-28
   (Medium) is counted as fixed: its Linux rows gate, and its macOS rows
   report rather than gate, for the reason its record gives.
7. H2-2, H3-4, WT-3, WT-4 and WT-5 (Low) are accepted, with the reason in
   their records, and are not counted, as SC-17 is not. H1-2, H2-3 and WT-2
   are closed and counted as fixed: each layer takes the clock from the
   program's `expire`, as H1-1's does. H3-5 is closed and counted as a fixed
   Low: `Http3Server` closes an idle slot at `idleTimeout` and one trickling a
   request's head at `headTimeout`, with no program code. WT-1 repeats H3-1 and
   is counted in its own record. H3-1, H3-2, H3-3, H3-5, H3-6, H3-7, H3-8 and
   WT-1 are closed and counted as fixed, and QUIC-9, the microsecond pacer H3-8
   rests on, is closed and counted as a fixed Low in the QUIC row.

   H1-1
   (Medium), the slowloris head, was closed by #895 (`headTimeout`), H2-1
   (Medium), the arena a header block left, by #473, and H2-4 (Medium), the
   resets the server sent for the client, by #805; each is counted as a fixed
   Medium. H1-3 (Low), the arena a WebSocket accept left, is fixed: a slot
   keeps the storage the accept key and the 101 are written into. H1-4
   (Low), the bound on when `expire` walks every slot, and H1-6 (Low), the UTF-8
   check that waited for a whole WebSocket frame, are fixed and counted as
   fixed Lows, with H1-2, H1-9 and H1-10.
8. A finding that two records both list is counted in each record, except
   K1-6, which is counted once, under K1: CG-9 and RT-7, CLI-6 and RT-4, and
   H3-1 and WT-1. The Total therefore counts those twins twice.
9. TLS-3, QUIC-3's remainder and H3-1 now agree on what a handshake leaves
   behind: nothing. #492 moved the QUIC handshake's state into the slot,
   #512 made the server's P-256 signature in scratch, and #515 made the
   listener read the first Initial in place and answer into scratch, so a
   handshake through a reused slot keeps 0 bytes of arena memory.
   TLS-2, the AES key schedule zeroed by ordinary stores, was closed by
   #430's TLS stage and is counted as a fixed Low.
   TLS-5, the ChaCha20 state each ChaCha20-Poly1305 seal and open left
   unwiped, was found in review of the resumption design, closed by #639,
   and is counted as a fixed Low.
   TLS-1, an open connection's secrets kept in plain fields, was closed by
   #674's secret-fields stage, which made each a `Secret` field, and is
   counted as a fixed Low.
   The client (#480) adds three Lows. TLS-8, a secp256r1 share the client
   could not complete, was closed by `p256Ecdh` and is counted as a fixed
   Low. TLS-7, no TLS 1.2 by default, and no 0-RTT or client-side
   resumption, is open by design, and TLS-9, a refusal in the ServerHello's
   own `receive` sealed under the clear state, is open; both are counted as
   open Lows. The carrier's TLS-4, no idle timeout, was closed by
   `TlsTcpServer.expire` and is counted as a fixed Low. TLS-10, the bound on
   the identities a server tries, is fixed and counted.
10. JSON-1, JSON-4, JSON-5, JSON-6, JSON-7, JSON-8, JSON-9, JSON-11 and JSON-12 (Low) are accepted, with the reason in
    their record, and are not counted, and so is JSON-14 (Low), a `JsonNumber`'s
    bytes written raw, and JSON-17 (Low), a tagged union's read-ahead to a
    tag that is not the first key, and JSON-22 to JSON-24 (Low): a `JsonRaw`
    field's text kept whole, a class's `unknown` option deciding over the
    decoder's, and the in-place reset of an optional field's default, and
    JSON-27 (Low), the defaults a `coerce` class's body chooses. JSON-2 is open. JSON-13 (Medium), the map keys a body
    can make collide, was bounded by `jsonDecode` (#622, `maxMapKeys`) and
    closed by #900, which seeds the global `Map`'s string hash; it is counted
    as a fixed Medium. JSON-15 (Medium), the same flood through integer, `boolean`
    and enum keys, was closed by #1107, which keys the integer hash; it is
    counted as a fixed Medium. JSON-16 (Low), float keys still hashed unkeyed,
    is open, beside JSON-2. JSON-18 to JSON-20 (Low), the unchecked span
    stores, `newNode`'s columns and `jsonEqual`'s invented `false` (#2453), are
    counted as fixed Lows; JSON-21, a decided property, is not counted.
    JSON-25 (Low), a `constraints` pattern compiled per value, and JSON-28
    (Low), the `multipleOf` steps one body can ask for, were closed by #3558
    and are counted as fixed Lows; the accepted half of JSON-25, a body's
    pattern compiled for `format: "regex"`, is not counted again.
    JSON-29 (Low), keys with no value that `nish/json-recover` held to no limit
    but the text's, and JSON-31 (Low), memory each of its reads left behind,
    are counted as fixed Lows; JSON-30 (Low), strings that reader leaves as
    invalid UTF-8, is accepted and not counted.
    JSON-32 (Medium), memory a `Schema.validate` call takes and does not give
    back, is open. JSON-33 (Medium), errors whose text was built under `not`
    and `if`, which drop them all, and by the size of the whole schema, and JSON-34 (Low), work
    charged less than it takes, are fixed. So are JSON-35 (Medium), a pattern's
    capture table held to no limit, JSON-36 (Medium), a member search charged
    by the count of members alone, JSON-37 (Low), the table of JSON-35 in a
    value under `format: "regex"`, JSON-38 (Low), two equal numbers past
    10^15 in the exponent compared as different, JSON-39 (Medium), the search
    tables of a schema's patterns held to no limit together, JSON-40
    (Medium), the memory of a `\p{…}` charged as less than it is, JSON-41
    (Medium), a character class in a schema's pattern counted as one
    instruction whatever its table takes, and JSON-42 (Low), the same in a value
    under `format: "regex"`. JSON-43 (Low), a link swapped between the check of
    a schema file's path and its opening, is open. JSON-44 (Medium), the memory
    of a compile kept for each file the loader adds, JSON-45 (Low), a root
    on a Windows drive compared without its last `/`, and JSON-46 (Medium), a
    waiting reference read again for each document added, are fixed. JSON-47
    (Low), the list of missing documents made anew in each round, is open. The
    Total moves by them: open +1 Medium and +2 Low, fixed +8 Medium and +5 Low.

    JSON-3, duplicate keys
    reported as tokens, was left open by the tokenizer stage and is fixed for
    `jsonDecode` callers by the typed layer (#573), which refuses a duplicate
    of a field; it is counted as a fixed Low. The tokenizer is unchanged, a
    program reading tokens itself still decides, and the duplicates of a key
    `ignoreUnknown` steps over are the accepted JSON-4. `JsonDocument` (#597)
    closes it for its own callers too, refusing a repeated key unless the
    program asks for `JSON.parse`'s reading. JSON-10, the memory a document
    keeps per value, was found and fixed by the same change (`maxValues`) and
    is counted as a fixed Low.
11. QUIC-2 (Low), what a connection holds between calls, was left open by the
    Q2 stage and closed for #430: every key a connection holds, AES schedules
    included, is wiped with a store no optimiser removes when its level, its
    key generation or the connection ends, the end of the closing or draining
    period included. It is counted as a fixed Low.

    QUIC-5 (Low), the server's static keys and the listener's seed, was closed
    for #430 too: `QuicListener.release` wipes the listener's seed, scratch,
    INVALID_TOKEN keys and last answer, and `Http3Server.stop` the
    configuration's stateless reset and Retry token keys with every connection.
    A copy of a key the caller keeps stays the caller's to wipe, and a
    configuration shared with another server is left keyed with zeros. It is
    counted as a fixed Low.

    QUIC-1 (Low), the `QuicKeys` the one-shot key forms answered, was left open
    by #430's secret-boundary stage and closed by #674's secret-fields stage:
    `quicKeys` and `quicKeysUpdate` now derive into a `QuicKeysSlot` the caller
    passes, leave in the arena only the `HkdfScratch` each makes, which wipes
    its hashers and output blocks before the call returns, and a slot the
    caller owns is the caller's to wipe. It is counted as a fixed Low.

    QUIC-6 (Low), RFC 9001 §6.6's AEAD limits, and QUIC-7 (Low), an optimistic
    ACK, were closed by #784: a write key starts a key update at three quarters
    of its confidentiality limit and the connection closes with
    AEAD_LIMIT_REACHED at it when none can be made or past the integrity limit,
    and the server skips a 1-RTT packet number every 128 to 1,024 packets and
    closes with PROTOCOL_VIOLATION on an ACK of one. Each is counted as a fixed
    Low.

    QUIC-10 (Low), ECN counts parsed and ignored, was closed by #914, which
    has the carriers mark ECT(0); it is counted as a fixed Low.
    QUIC-11 (Low), a peer's address change not followed, was closed by
    #1210: a NAT rebinding is followed after path validation, within the
    anti-amplification limit; it is counted as a fixed Low.
    QUIC-12 (Low), a NAT rebinding missed while a stream's send buffer
    waited behind one lost packet, was closed by #1485: the server sends an
    ACK-eliciting probe half a round trip after its last ACK-eliciting
    packet, so the client answers from its new port; it is counted as a
    fixed Low.
12. URL-1 to URL-8 (Low) are accepted, with the reason in their record, and
    are not counted: the byte API's output is not checked as UTF-8, a
    refused decode leaves the bytes before the refusal written, a repeated
    key is answered by its first value, an IPv6 host is compared as written,
    `user:@` writes back as `user@`, an empty http path stays empty, the
    URL parser leaves the input's length to its caller, and a host's
    trailing dot is kept, so `a.com.` is its own origin.
13. ROUTE-1 to ROUTE-7, and ROUTE-10 to ROUTE-14, are the shapes an attacker's target can take, checked
    and found to hold, and are not findings. ROUTE-8 (Low), dot segments
    matched as bytes, and ROUTE-9 (Low), the path matched before it is
    decoded, are accepted, with the reason in their record, and are not
    counted, as SC-17 is not.
14. REGEX-4 (Medium), iterating matches in time quadratic in the subject when
    a preferred branch reads to the end before a short one wins, is accepted,
    with the reason in its record, and is not counted: one search is linear,
    and the docs now say iterating may not be. The open 1 is REGEX-9, the
    fuzz target's timeouts, whose time goes to that iteration.
15. BROWSER-2 (Low), the module's state outliving a `NishExit`, and BROWSER-4
    (Low), a lone surrogate the core reads as U+FFFD, are accepted, with the
    reason in their record, and are not counted. The guide says what a
    caller does about each.
16. CAPS-1 to CAPS-4 are the ways a dependency could hide a capability,
    checked and found to hold, and are not findings. CAPS-5 to CAPS-8 (Low),
    the limits of a compile-time check (install scripts, the C behind a
    granted `ffi`, a function argument blamed on its template, nothing
    confined at run time), are accepted, with the reason in their record,
    and are not counted.

    Of the grant arguments' rows, CAPS-14 to CAPS-16
    and CAPS-20 hold and are not findings, CAPS-17 (Medium) and CAPS-18
    (Low), what the build check cannot see and a run-time scope shared by
    every package, are accepted and not counted, and CAPS-19 (Medium), a
    `net=<host>` grant that binds no computed host at run time, is open.

    CAPS-22 (High), a grant and a lockfile row matched by package name alone,
    is fixed. The Total moves by it: fixed +1 High.
17. PG-1 to PG-8 are the shapes a hostile server's bytes can take, checked
    and found to hold, and are not findings. PG-9 (Medium), no TLS, is
    fixed for `PgCarrier`, and every other path refuses a `PgConfig` that
    asks for TLS. PG-10 (Low), no way to require SCRAM, and PG-11 (Low),
    MD5 and cleartext refused, are accepted, with the reason in their
    record, and are not counted. PG-12 (Low), ClientKey left in a hasher, and PG-13 (Low), an
    unbounded send buffer, were found by the module's first review and fixed
    before it merged.

    PG-14, the batcher's check of the ordinal a server
    routes rows by, holds and is not a finding. PG-15 (Medium), a late or
    repeated server event panicking on or reaching a reused run, PG-16
    (Medium), one bad text key failing its whole batch, and PG-17 (Low),
    collidable key hashing, were found by the batcher's first review and
    fixed before it merged.

    PG-18, PG-19 and PG-20 are the shapes a connection target can take; PG-18
    and PG-19 hold and are not findings, and PG-20 (Medium), a URL's user
    information ending at its last `@` where libpq ends it at the first, was
    found by the Unix-socket targets' first review and fixed before it merged.
    PG-21 (Low), a socket another local user can create, and PG-22 (Low), a
    socket file taken as its directory, are accepted and not counted.

    PG-23 (Medium), a carrier
    query held for ever by a server that accepts and never answers, and
    PG-24 (Medium), a batcher's requests held for ever behind an execution
    lost before it was taken, were found as the carrier was written and
    fixed before it merged. PG-25, a reset socket ending its connection,
    holds and is not a finding; PG-26 (Low), no deadline on a query once
    its connection is up, and PG-27 (Low), a connect attempt with no
    backoff while the server is down, are accepted and not counted.

    PG-28 to PG-31, the async pool's framing, its connections never carrying
    a session to the next task, its tickets and its bounded claim wait, hold
    and are not findings. PG-32 (Low), a NUL in an async query's text
    parameter sent to the server, was found as the pool was written and
    fixed before it merged. PG-33 (Low), no deadline on an async wait, and
    PG-34 (Low), a query awaited outside a task keeping its memory until its
    scope ends, are accepted and not counted. PG-35 (Medium), a connection
    given back as reusable with bytes after its answer, and PG-36 (Medium),
    a result's memory bounded only by the product of its caps, were found by
    the pool's first review and fixed before it merged. PG-37 (Low), a
    cancelled query closing its connection without a CancelRequest, is
    accepted and not counted; since cancellation, a program bounds PG-33's
    wait with `cancelAfter`. PG-38 (Low), an async connect reading before it
    wrote its queued SCRAM answer and so never finishing against a SCRAM
    server, was found when a serve handler first ran the pool live and is
    fixed. PG-39, statements from many tasks pipelined on one connection
    each answered to their own task, holds and is not a finding. PG-40
    (Low), an async connect with no deadline on its startup, is fixed with
    the pipelining change. PG-41 (Low), the async benchmark entry holding
    its password for the life of the process to redial, is accepted and not
    counted. PG-42 (Medium), tasks waiting for a seat turned away under load,
    and PG-43 (Medium), a cancelled pipelined statement closing its
    connection, were found under the TechEmpower load and are fixed. PG-44
    (Low), a task waiting its turn able to wait on a wake byte nobody reads,
    was found by the review of that change and fixed before it merged,
    with the wake rung again while its byte is unread so the fix loses none.
    PG-45 (Low), a failed SCRAM nonce or carrier TLS draw exiting the
    process, is fixed by the entropy-result plan; PG-46 (Low), a carrier
    query waiting while the draw keeps failing, is accepted and not counted.
    PG-47 (Low), the TLS start's partial-draw branch and its zeroing of
    drawn key bytes, has no check and is open. PG-49 (Low), a URL's
    `sslmode` kept on its target, is fixed and counted. PG-50 (Low), an async
    reconnect keeping its memory until the caller's scope ended, is fixed
    and counted. PG-51 (Low), what a pool does without a lifecycle, has no
    test and is open.
18. BCRYPT-1 to BCRYPT-4, BCRYPT-6 and BCRYPT-7 (Low) are accepted, with the
    reason in their record, and are not counted: each is the reference's
    behaviour or the algorithm's, kept so a hash verifies wherever `crypt_r`
    does. BCRYPT-10 (Low), the calibrated width following a clock, is
    accepted too: the width changes only the speed, never a hash. BCRYPT-8
    (Low), accepted when found, is superseded, since the kernel is now as
    wide as the lanes given; BCRYPT-9 was a limitation of the language, since
    lifted. BCRYPT-5 is a property checked and found to hold, not a finding.
    BCRYPT-12 (Medium), the login batcher's ticket counter overflowing at
    the 2^31st request, was found by WP83's panic-site work and fixed.
19. COMP-11, COMP-12 and COMP-13 (Medium), stale bytes queued by
    `respondEncoded` after `H1_AGAIN`, a `GzipWriter` panic inside its own
    bound, and the AArch64 CRC-32 kernel reading four bytes past its window,
    were found by a review of the first version and fixed. COMP-19 (Low),
    `GzipWriter.bound`, `gzipFixedBound` and a `GzipWriter` used after
    `finish` panicking, was found by WP84's panic-site work and fixed. COMP-8
    (Low), COMP-9 (Medium) and COMP-17 (Low), a stream of small dynamic blocks
    rebuilding the decoder's tables, the BREACH class of length leaks and
    deflate with `identity;q=0` answered as identity, are accepted, with the
    reason in their record, and are not counted. COMP-1 to COMP-7, COMP-10 and
    COMP-16 (the Adler-32 kernels' window and sums) are properties checked and
    found to hold, as are COMP-14 and COMP-23 (the small-body encoder and
    `gzipInto`) and COMP-28 (`InflateReader`); COMP-24 (None), the guards and bounds under those two that no
    check pins one at a time, is an open test gap and is not counted. COMP-20 (Low), an `HttpCompressor` built with a
    `maxLength` past `compressBound`'s largest input declining every body
    instead of refusing the length, is open. COMP-21 (Low), deflate's
    sums cast through `u32` to wrap instead of being proven or refused, was
    found by WP84's work on those sums and fixed. The Total moves by COMP-19:
    fixed +1 Low, by COMP-20: open +1 Low, and by COMP-21: fixed +1 Low.
    COMP-27 (Medium), the name and comment of a gzip header searched again
    each time more of the header arrived, was found by a later audit and fixed.
20. P384-1 to P384-3 are properties checked and recorded, not findings: high
    `s` accepted, variable time on public input, and digest truncation.
21. PKI-R6 (Low) is accepted, with the reason in its record, and is not
    counted: the size cap and file-type check that a descriptor-based builtin
    would tighten. PKI-R7 (Low), the macOS Keychain the loader did not read,
    is fixed: a root its trust settings trust is added and one they deny is
    dropped. The Total moves by it: fixed +1 Low. PKI-R8 (Low), the overflow check the uncapped `skipped`
    count kept, is fixed: the count stops at `PKI_ROOTS_MAX_SKIPPED`.
    PKI-R1 to PKI-R5 and PKI-R9 are properties checked and found to hold.
    PKI-R10 (Low) is open: the bounds of the Windows and macOS store readers
    have no failing check. PKI-R11 (Low), the Windows store's trust settings, is accepted and
    not counted.
22. DNS-1 to DNS-4 (Low) are accepted, with the reason in their record, and
    are not counted: DNS-1 to DNS-3 are the trust a stub resolver places in
    its recursive server, as glibc's and musl's do, and DNS-4 is the second
    literal reader a module that compiles on `wasm32` needs. DNS-5 (Medium),
    a datagram flood holding the caller's loop inside `DnsClient.ready`, was
    found and fixed by the resolver stage. DNS-6 (Low), a later search
    candidate's NODATA masked by an earlier candidate's fallback error, and
    DNS-7 (Low), `resolveHost` discarding an answered family at its timeout,
    were found and fixed by the fallback-and-timeout stage.
    DNS-8 (Medium), `dnsLoadSystem` reading the drive-rooted `/etc` paths on
    Windows, was found and fixed by WP79 S4, which reads `GetNetworkParams`
    and `%SystemRoot%`'s hosts file instead; DNS-9 (Low), its untested
    limits (IPv4 servers only, the 64 KiB cap, the `C:\Windows` default), is
    open.
23. RSA-1, RSA-3 and RSA-4 (Low), the DigestInfo without its NULL refused,
    the key-size and exponent caps, and a message over 2^31 − 1 bytes
    panicking in the hash, are accepted, with the reason in their record, and
    are not counted. Nor is RSA-7 (Low), a key with the ROCA weakness, which
    reads and verifies, and which `rsaIsRoca` tells. RSA-2 and RSA-5 are
    properties checked and found to hold.
    RSA-S1 to RSA-S6 cover RSA-PSS signing. RSA-S4 (Low), the key's bounds and
    strict DER, is fixed by design. RSA-S5 (Low), what a wipe cannot reach,
    is recorded. RSA-S1 to RSA-S3 are properties, and RSA-S6 is a test gap,
    closed by vectors from NIST, OpenSSL, Go and pyca. None is counted.
24. PKI-18 (Medium) and PKI-21 to PKI-24 (Low) were found by running the
    module against x509-limbo and are fixed: a root's own constraints, a
    root checked as an issuer, key identifiers, the leaf's server profile and
    its key. PKI-27 (Low), a root's authorityKeyIdentifier fields and a
    malformed authorityInfoAccess, PKI-26 (Low), an extension marked
    against RFC 5280 §4.2, a nameConstraints included, and PKI-28 (Low), a
    wildcard over a public suffix, are fixed by #1028. PKI-34 (Low), a
    dNSName constraint that is not a name refused, is fixed and counted.

    PKI-17 (Medium) and PKI-19, PKI-20, PKI-25 and PKI-30
    to PKI-32 (Low) are open and counted: no revocation, no policy
    processing, Names compared byte for byte, chains limbo accepts refused,
    a leaf without extKeyUsage accepted as RFC 5280 reads it, a
    leading-period dNSName subtree read rather than refused, and a root
    without a subjectKeyIdentifier accepted, as one Mozilla ships is.
    PKI-29 (Informational), a common name not checked against the SANs, is
    not counted. PKI-1 to PKI-16 are properties checked and found to hold.
25. JWT-1 (Low), the memory of a public-key verify, which a caller that keeps
    its key or its verifier cannot free (NL2424, NL2610, NL2615), and JWT-14 (Low), an application can call `verifyOnce`, are open.
    JWT-2 to JWT-5 (Low) are accepted, with the reason in their record, and are
    not counted: the public token is read in variable time, unregistered
    members may repeat, `peekKid`'s `kid` is unauthenticated by design, and
    what the wipes cannot reach. JWT-6 (Medium, a wiped key still MACed under
    zeroed pads) and JWT-7 (Low, a hand-built key could pair an RS name with an
    HMAC check) were found in review and fixed with a before/after test, as was
    JWT-8 (Low, the JSON read went through `nish/bytes`' variable-time scan
    kernels, which BYTES-2 refuses in `std/crypto`), and JWT-11 (Low), a
    refused token leaving no claims, is fixed and counted. JWT-12, JWT-13 and
    JWT-15 record what ML-DSA-65 costs, and are not counted. JWT-P1 to JWT-P10
    are properties checked and found to hold. The Total moves open +2 Low.
26. UPSTREAM-9 to UPSTREAM-11 (Low) are accepted, with the reason in their
    record, and are not counted: a deadline is checked only when the program
    reads the pool, the origin's one lookup blocks at start-up and is never
    refreshed, and only `http:` is spoken. UPSTREAM-8 (Medium) was found
    while writing the record, and UPSTREAM-7 (Low), UPSTREAM-12 and
    UPSTREAM-13 (Medium) in review; each is fixed with a before/after test.
    UPSTREAM-1 to UPSTREAM-6 are properties checked and found to hold.
27. QM-3, QM-4 and QM-5 (Low) are accepted, with the reason in their record,
    and are not counted.
28. WH-10 (Low), the root-storage trace believing a graph the page forged, was
    left open by WP55 and fixed by bounding every pointer and length the trace
    reads to the arena; it is counted as a fixed Low. Those bounds do not
    cover the trace's descriptors: WH-12 (Low), a forged descriptor slot
    offset that has the compaction write outside the arena, is open and
    untested, and the Total moves by it: open +1 Low. WP59's second memory
    closes what WH-10 left for a two-memory build, not for a one-memory build
    with root storage (the record lists which builds link one memory), and
    moves no count. WH-13 (Low), a page that calls the module's raw exports
    round the loader still reaching memory 0, through any export with a
    parameter that lowers to a pointer into it, is open and untested by the
    suite: open +1 Low. WH-14 (Low), a string argument's length, room and
    count (WP97 S10), is bounded by the change that added it: fixed +1 Low, and the Total moves by it.
    WH-11, a tag a page writes into a function-typed
    field of an `--emit-dts` or `--emit-napi` build, is a property checked
    and found to hold, and is not counted.
29. Fixed in review: OIDC-5 (Medium, a cross-origin `jwks_uri` reached
    internal addresses) and OIDC-6 to OIDC-9 (Low). OIDC-1 to OIDC-4 (Low)
    are accepted, with the reason in their record, and are not counted:
    fetches block where the caller calls them, a body over the bound is
    stopped by the transport's cap before any parser sees it, discovery is
    read once, and the `kid` is read unauthenticated to choose a key.
    OIDC-11 (Low), an RSA key with the ROCA weakness, is accepted with a
    warning and not counted. OIDC-P1 to OIDC-P6 are properties checked and
    found to hold.
    The Total is the sum of every row above it, this one included, column
    by column: fixed `3 / 18 / 98 / 211` and open `0 / 0 / 3 / 42`. The
    Total `main` carried before this row (fixed `3 / 17 / 96 / 207`, open
    `0 / 0 / 2 / 42`) did not sum its rows; it is recomputed here. OIDC-10
    (Low, a JWK's `key_ops` was never read) was found by a later audit and
    fixed, and the Total moves by it: fixed +1 Low.
30. PL-F1 and PL-F2 (Low) were fixed in review and are counted as fixed Lows.
    PL-7, PL-8, PL-9 and PL-10 are accepted limits, with the reason in their record,
    and are not counted. The Total moves by this row: fixed +2 Low.

    PL-F3 (Medium), a link grant matched by package name alone, is fixed. The
    Total moves by it: fixed +1 Medium.
31. CI-A1 to CI-A4 (Low), the limits of running clang on a header the
    attacker wrote and of trusting the overrides file beside it, are
    accepted, with the reason in their record, and are not counted. CI-A9
    (Low), that the header's ownership marks are trusted, and CI-A10 (Low),
    that a C++ header is trusted for what C++ does not say, are accepted the
    same way.
32. STATIC-1 to STATIC-8 are the shapes an attacker's request can take,
    checked and found to hold, and are not findings. STATIC-13 to STATIC-15
    (Low) were fixed in the stage that wrote the record, STATIC-16 and
    STATIC-17 (Medium) later. The Total moves by this row: fixed +2 Medium
    and +3 Low, open +4 Low.
33. GR-5 (Medium) was fixed in the stage that added streaming calls: a
    stream slot every Trailers-Only answer kept until its connection closed,
    on `main` before it. GR-7 (Medium) was fixed after it: a message buffer
    past 64 KiB is kept for its request index's next call and at least doubles
    when it grows, where each call allocated its own. GR-8 (Medium) was fixed
    after that: the arrays an answer is written from are kept and used again,
    where each answer allocated its own. GR-1 to GR-4 are properties and are
    not counted. The Total moves by GR-5, then GR-7, then GR-8: fixed +1
    Medium each.
34. GFX-1 (Low) was fixed in the stage that wrote the record: a bind group
    entry of size 0 that aborted the process in wgpu-native. GFX-2 to GFX-5
    (Low) are open. The Total moves by this row: fixed +1 Low, open +4 Low.
    WP89 S5 (std/gpu) added GFX-6 (Low, open), a lost device no test can
    provoke: open +1 Low. WP89 S7 (`nish/page/gpu`) added GFX-7 (Low,
    open), a freed host-table slot reused with no generation tag, and fixed
    GFX-8 (Low), a device `runGpu` left open on a throw: fixed +1 Low, open
    +1 Low. WP89 S8 (`nish/gfx`, `nish/page/gfx`) found GFX-9 (Low),
    std/gpu's `wasm32` step and first-vertex guards that no check ran, and
    fixed it with a check that runs them: fixed +1 Low. It also fixed GFX-11
    (Low), a device `startGfx` left open when the canvas failed before the
    game ran, and recorded GFX-10 (Low, open), the shim's input paths no
    check reaches: fixed +1 Low, open +1 Low. WP89 S9 (dynamic resolution,
    the present mode) recorded GFX-12 (Low, open), two bounds read only
    from the code, and GFX-13 (Low, open), the refresh-rate feed no
    display here reports and the scene format the sRGB check cannot tell
    apart: open +2 Low. WP89 S11 (compute and readback) recorded GFX-14
    (Low, open), the page side of GFX-2: `runGpu`'s unbounded wait for the
    reads, the reads started after it and the reads never taken: open +1
    Low. WP89 S12b (render passes) recorded GFX-15 (Low, open), the scaled
    targets a window resize makes again, which no check resizes, and GFX-16
    (Low, open), the native replay's re-check no check reaches and the
    target side held to the shim's limit, not the adapter's, and GFX-17
    (Low, open), the bind groups a frame of more than 16 distinct target
    triples makes again each frame: open +3 Low. WP89 S15a (compute
    and instanced draws) recorded GFX-18 (Low, open), a shader that compiles
    but declares bindings the fixed layout lacks, which fails as a device
    error at pipeline creation and no check provokes, and GFX-19 (Low,
    open), the storage-creation failure no check reaches and the native
    pass layout's gate on an adapter that allows no storage buffer in a
    stage: open +2 Low. WP89 S15 (the particles demo) recorded GFX-20 (Low,
    open), the two Metal fixes to the demo's draws, the still particle's
    hue and the quarter step its fragment writes, that no check here fails
    without: open +1 Low. WP89 S19 (the demos in the browser) recorded
    GFX-21 (Low, open), the page's handler for a lost device, which no
    check loses a device to reach, and a device that never settles its
    work: open +1 Low. WP89 S19b (wasm threads in the gallery) recorded
    GFX-22 (Low, open), the worker pool's paths no check reaches: a worker
    that stops mid-piece, which the main thread's unbounded spin waits on,
    a trap no panic raised on a worker, and a pool that runs out of memory
    for a worker's block, and GFX-23 (Low, open), a worker's stack with no
    guard page, whose canary misses a write that skips it: open +2 Low.
    WP101 S1 (native-size rendering) recorded GFX-24 (Low, open), the
    native window's first size and mouse density, which no check reaches at
    a density other than 1, and GFX-25 (Low, open), the divisor's rounding
    that only a passes game at an odd side reaches: open +2 Low.
    WP101 S2 (game input) recorded GFX-26 (Low, open), the native rumble
    path no pad here reaches, and GFX-27 (Low, open), the wheel's NaN test
    that is an equivalent mutant and the shim's wheel scale and focus kinds
    that no check reaches: open +2 Low.
    WP101 S1b (a lent framebuffer) recorded GFX-28 (Low, open), the
    hosts' own bounds on a lent buffer, which std's checks before the call
    leave no check to reach: open +1 Low.
    WP101 S3 (game audio) recorded GFX-29 (Low, open), three audio guards
    a later bound backs, the sample clamp, the page's paths with no or a
    failing `AudioContext` and the shim's own checks behind std's, which no
    check reaches: open +1 Low.
    WP101 S8 (retiring the old demos) closed GFX-20 with the code it named,
    the particles demo's kernel, which no gallery demo draws now: open -1
    Low. Its demo-harness rows for the raymarch, swarm, terrain, diorama
    and shrine demos went with their checks, and the harness's
    `drawArenaBytes` row gained a mutant check that fails without its bound.
    gfx-neon-trails S1 (HDR targets and depth) recorded GFX-30 (Low, open),
    the shim's depth and float-format states, which only CI's native run
    draws and no mutant edits, and the paths no check reaches: a wide
    offscreen's refused readback, a deep target's resize and a wide scene's
    fallback: open +1 Low.
    gfx-neon-trails S2 (storage writes, a 32-float uniform block and a
    pixel-ratio cap) recorded GFX-31 (Low, open), the native write replay
    and creation count, which only CI's native run reaches and no mutant
    edits, and the write guards a later test backs or no check reaches:
    open +1 Low.
    gfx-neon-trails S4 (the neon trails demo) recorded GFX-32 (Low, open),
    what the demo's checks leave with no mutant, its frames making no GPU
    object and its resize's count, and what no check reaches, its cap on a
    frame's segment writes and its flags' refusals: open +1 Low.
    WP92 S4 (`nish/ui/app`) recorded GFX-33 (Low, open), what the runner's
    checks leave with no mutant, and one frame too many it can ask for in a
    waiting app: open +1 Low. It also recorded GFX-34 (Low, open), about 1 KB
    of memory kept by each frame that takes events: open +1 Low.
    WP113 S1 (images a draw samples) recorded GFX-35 (Low, open), an image the
    browser has no memory for, which the game is not told of: open +1 Low.
35. MP-11 (Medium), a repeated-parameter check that was quadratic in a header
    line, and MP-12 (Low), a body cut after a CR refused as malformed, were
    fixed in the stage that wrote the record. MP-13 (Low) is open. MP-1 to
    MP-8 are properties and MP-9 and MP-10 are accepted decisions, and none
    of them is counted. The stage that added the writer opened MP-20 (Low);
    its MP-14 to MP-19 are properties and are not counted. The Total moves by
    this row: fixed +1 Medium +1 Low, open +2 Low.
36. The AEADs' panic-site counts are taken in both build modes: AEAD-5's 0
    sites in `aes.ts` and `chacha20poly1305.ts` holds for each module built
    as its own root (open-world) and for a program built with `--link`
    (closed-world), the two passes of `node tests/run.js std-panics`. The two
    open Lows are AEAD-4 and AEAD-6, five sites a downstream program reports
    that no build here reproduces. The Total does not move.
37. TZ-1 (Low), a footer rule read over too few years, TZ-3 (Low), a UT
    indicator accepted with no standard/wall indicators, and TZ-4 (Low), a
    `nextTransition` past Temporal's range, were fixed in the stage that wrote
    the record. TZ-2 (Low) is open. The Total moves by this row: fixed +3 Low,
    open +1 Low.
38. NURING-58 (Low), the send-record free list's 16 MiB bound, read only from
    the code and untested, is open. The row's Medium fixed count was 9 on
    `main`, against the 11 fixed Medium findings its record lists (NURING-7,
    8, 9, 10, 18, 28, 33, 36, 40, 52 and 56), and is recounted here. The
    Total moves by this row: fixed +2 Medium, open +1 Low. NURING-59 (Low), a
    PSS rise at 90,000 connections that no run here reproduces and the send
    pool explains at most about 6 MB of, is open and untested, and NURING-60
    (Low), a batch slice that overflowed into an unbounded `poll(2)`, is
    fixed. The Total moves by them: fixed +1 Low, open +1 Low. NURING-61
    (Low), a wait that re-armed every recv the buffers had run out on at
    once, is fixed. The Total moves by it: fixed +1 Low. NURING-62
    (Low), a ring listener's rings reserved at startup, is decided and moves
    no count. NURING-63 (Low), a receive read in place from a kept
    ring buffer, is decided and moves no count. NURING-64 (Low), a watched
    batch window whose one-enter step did not end at the signal's poll, was
    fixed before landing (a batch step's bound is the caller's, past
    UR_SLEEP_MAX_MS, only unwatched): fixed +1 Low. NURING-66 (Low), a
    `pollWaitBatch` loop that hears an ordinary descriptor or a signal up to
    twice `maxWaitMs` after it came, is open, its bound pinned: open +1 Low.
    NURING-67 (Low), the 256-event cap on one batch, is decided and moves no
    count. NURING-68 (Low), `pollWaitBatch`'s Darwin branch, never run in CI,
    is decided, untested, and moves no count. NURING-70 (Low), exact-size
    send records in recycled per-ring arena pages, is decided and moves no
    count; the untested paths its row lists lie within its nine-page bound
    and are not counted as open findings. NURING-71 (Low), a ring slot's
    128-byte record holding the net layer's connection, is decided and moves
    no count; its untested fail-closed branch is not counted as open.
    NURING-72 (Medium), ready slots a wait dropped for a descriptor on every
    wait and so never reported, is fixed: fixed +1 Medium.
39. SHA3-6 (Low), a one-shot's output allocated at the caller's length, and
    SHA3-4 (Low), the f64 absorb path for an array over 2^31 − 1 bytes, which
    no test reaches, are open, and so is SHA3-7 (Low), the sponge functions
    outside the permutation and the absorb step, which carry ML-KEM's
    secrets and are held constant time by reading alone. SHA3-3 (Low), the sponge left unwiped, and
    SHA3-5 (Low), `reset`'s untested block wipe, were fixed by PQ S3, whose
    volatile wipe an `-O2` check pins. SHA3-1 and SHA3-2 are properties and
    are not counted. The Total moves by this row: open +4 Low when the record
    landed, then fixed +2 Low and open −2 Low with PQ S3, and open +1 Low
    with SHA3-7.
40. MLKEM-4 (Low), the NTT, its inverse, the multiply-accumulate, the CBD
    sampler and the module's loops held constant time by reading rather than
    by a ct_asm copy, and MLKEM-5 (Low), the memory each call keeps because
    no arena scope may release around it (NL2424), are open, and so are
    MLKEM-6 (Low), the data-dependent branches read in the encapsulation,
    decapsulation and SampleNTT loops with no check pinning them, and MLKEM-7
    (Low), which arrays each wipe reaches, read from the code. MLKEM-1, -2
    and -3 are properties and are not counted. The Total moves open +4 Low.
41. SSE-12 (Low), the 2^29 clamp on a limit, which a check would need 512 MiB
    to reach, and SSE-13 (Low), the linear cost of `feed`, read from the code,
    are open. SSE-1 to -7 are properties and SSE-8 to -11 are accepted, and
    are not counted. The Total moves by this row: open +2 Low.
42. MLDSA-5 (Low), the memory of a verification that a caller cannot free
    (NL2424), is open. MLDSA-1 to -4 are properties and are not counted. This
    row adds open +1 Low. The Total `main` carried before it (fixed
    `3 / 21 / 120 / 266`, open `0 / 1 / 5 / 93`) did not sum its rows; it is
    recomputed here, column by column.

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
`runtime/*.c`, `runtime/gfx/**/*.c`, `runtime/page-gpu.mjs`, `runtime/page-gfx*.mjs`, `runtime/page-parts.mjs`, `runtime/page-socket.mjs`, `runtime/page-datagram.mjs`, `runtime/page-fetch.mjs`, `runtime/page-device.mjs`, `runtime/page-save.mjs`, `std/host/socket*.ts`, `std/host/datagram*.ts`, `std/host/fetch*.ts`, `std/host/device*.ts`, `std/host/save*.ts`, `std/credential.ts`) that no record's `## Scope` table names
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
| CAPS-19 | Medium | `src/capabilities/capabilities.ts` (`refuseNarrowGrants`), the sandbox's seccomp filter | A `net=<host>` grant binds only literal hosts: a host computed at run time is not checked, with or without `--sandbox` | — |
| PKI-17 | Medium | `std/crypto/pki.ts` | Revocation is not checked: no CRL, OCSP or stapled response is read, so a revoked certificate chains until it expires | — |
| REGEX-9 | Medium | `std/regex.ts` (`Regex.addThread`, `Regex.vm`) | The `regex` fuzz target stopped on a one-second timeout in eight of nine `fuzz.yml` runs from 2026-10-30 to 2026-12-19; the time goes to iterating every match (REGEX-4), not to one search | — |
| SQL-11 | Medium | `runtime/sqlite/sqlite3.c` (`sqlite3ExprCodeGeneratedColumn`; `flattenSubquery`, `substExpr`) | The expression depth limit is checked on each expression as written; one SQLite builds out of several is not bounded and can overflow the stack, which ends a native process and can corrupt a wasi module's memory | — |
| HTTPSRV-38 | Medium | `std/net/http-server.ts` (`h3Expire`) | An HTTP/3 response waiting for its client's window has no deadline but QUIC's `maxIdleTimeout`, so it holds its request until the connection ends | — |
| HC-1 | Low | `std/net/http1-client-codec.ts` (`http1ClientFieldLine`) | In the default strings mode each response's fields and reason are kept as strings, about 59 bytes a response of three fields, until the program resets its arena; bounded for each response by `maxHeaderBytes`. Spans mode (`fieldsAsSpans`) allocates nothing per response | Move `fetch.ts` and `websocket.ts` to spans mode |
| H2C-1 | Low | `std/net/http2-cleartext.ts` | Cleartext by design: no confidentiality or integrity on the path. Serve h2c only behind a TLS-terminating proxy, on loopback or a private network | — |
| H2CL-1 | Low | `std/net/http2-client.ts` (`expired`) | A response that keeps moving without finishing (a byte of body, an interim head or a PING now and then) passes neither of the connection's deadlines and holds its stream; a deadline on the whole request is the program's or the carrier's. Memory does not grow | — |
| H2CL-2 | Low | `std/net/http2-client.ts` (`feed`, `gather`, `sendHead`, `frameData`) | The connection's buffers and HPACK table keep the octets last written to them, credentials included, until they are overwritten or the connection is dropped; they hold one program's own exchanges and no key | — |
| AEAD-4 | Low | `runtime/runtime-aes.c` (`nish_aes_schedule`, `nish_aes_block`, `nish_aes_ctr`, `nish_aes_ghash`) | Each kernel now clears every vector register and caller-saved general register before it returns (`nish_aes_clear`), spills no vector register, and wipes the two stack buffers it owns; tests/run.js reads all three in the `-O2` assembly on x86-64, x86-64-v3 and aarch64. What is left: the `debug` profile's `-O0` stack, a signal frame taken while a kernel runs, and the operating system's saved context, none of which a store or clear in the kernel reaches | — |
| AEAD-6 | Low | `std/crypto/chacha20poly1305.ts` (`chacha20Poly1305TagMatch`, `chacha20Poly1305Open`) | A downstream program (vector) reports five sites, four in `chacha20Poly1305TagMatch` and one call in `chacha20Poly1305Open`, that every build here counts as 0, open-world and under `--link`; unreproduced until a `tests/link` case shaped like vector's tests reaches them | — |
| SHA256HW-2 | Low | `runtime/runtime-sha256.c` (`nish_sha256_compress`) | On the SHA-NI and ARMv8 SHA-256 path the state, the message words and every round's intermediates pass through vector registers, and on x86-64 seven spills of them, which no store from C or the language can wipe; the kernel keeps no buffer and writes only the new state to `h`, which HMAC wipes (K1-7). Recorded rather than reached, as AEAD-4 | — |
| CHACHAHW-2 | Low | `runtime/runtime-chacha20.c` (`nish_chacha20_xor`) | On the AVX2 and NEON path the state, every round's working words and the keystream pass through vector registers, and `clang -O2` spills some to the stack, which no store from C or the language can wipe; the stack buffers the kernel names are wiped by volatile stores, and the caller's state is the caller's to wipe. Recorded rather than reached, as AEAD-4 | — |
| RT-38 | Low | `runtime/runtime-net.c` (`nish_recv_fd`) | On Darwin a descriptor `recvFd` keeps is made close-on-exec by an `fcntl` after `recvmsg`, so a child another thread spawns in between inherits it; Linux marks it in the receive. The window RT-30 records for pipes, recorded rather than reached | — |
| NURING-12 | Low | `runtime/runtime-net.c` (`nr_close`, `nr_pump`) | A lingering close has no deadline: a peer that keeps its window shut holds the slot, up to 256 KiB of unsent bytes and the pool buffers carrying them (at most 368 KiB by a reading of the code, untested); bounded by the set's slots, and a full set ends lingering closes | — |
| NURING-13 | Low | `runtime/runtime-uring.c` (`ur_top_up`), `runtime/runtime-net.c` (`nr_dispatch`) | Accepts stay queued whether or not the program calls `tcpAccept`, so the listen backlog no longer bounds held peers; bounded by the set's slots (NURING-6) | — |
| TLS-7 | Low | `std/net/tls/client.ts` | TLS 1.2 is spoken only when a program asks for it (`allowTls12`, or fetch's `minTlsVersion`), under the profile of [tls12.md](tls12.md); by default it is refused (`protocol_version`, or `illegal_parameter` for the downgrade sentinel), and TLS 1.1 and below always are; 0-RTT and client resumption are not offered | — |
| TLS-9 | Low | `std/net/tls/record-client.ts` (`fail`, `pump`) | A handshake that fails within the `receive` that delivered the ServerHello seals its fatal alert in the clear, before the client's handshake write keys are installed | — |
| CT-16 | Low | `tests/run.js` | The check reads `clang -O2` for the baseline CPU and `x86-64-v3` (the one level `--cpu` accepts). CI reads no other level: others were read once, by hand, with `tests/ct-asm-runtime.js`'s `--fixtures` and `--modules-at`. Documented in [`docs/LANGUAGE.md`](../reference/language/builtins.md#constant-time-ctselect-and-cteq) | — |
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
| SERVE-14 | Low | `std/net/serve.ts` (`serveOn`, `serveFreeSlot`) | No per-peer share of `inFlight`: one client with `inFlight` connections, each holding a slow request, has every other request answered 503 | #1278 |
| SERVE-22 | Low | `std/net/http1-server.ts` (`nextRequest`), `std/net/serve.ts` (`turnAt`) | A partial head pipelined behind an answer that fits the output buffer loses from `headTimeout` the time the handler before it took, computing or awaiting, and a pipelined request's body loses from its 30 s the time handlers of the same pass held the thread, so either connection can be closed early | — |
| STATIC-9 | Low | `std/net/static.ts` (`staticFill`) | A file streamed from disk that shrinks while it is sent goes out at its declared length, the missing tail as zero bytes: no carrier offers an abort | — |
| STATIC-10 | Low | `std/net/static.ts` (`staticResolve`) | The path is checked by `realpathSync` and then opened by name, so a writer of the served directory can swap a link between the two | — |
| STATIC-11 | Low | `std/net/static.ts` (`staticLoad`, `staticTag`) | A file rewritten with the same size within the same millisecond keeps its cache slot and its ETag | — |
| STATIC-12 | Low | `std/net/static.ts` | Not proven free of panics; `examples/http-app` reaches none of the sites | — |
| CI-4 | Low | `src/tools/c-import/c-import.ts` (`readHeader`, `readMacros`) | A header clang refuses has clang's errors printed to stderr as clang wrote them, escape bytes and lines of any file it includes among them, as running clang on the header by hand prints them; the module is not written | — |
| CI-10 | Low | `src/tools/c-import/c-import.ts` (`cImport`, `losesHeader`) | `-o` is compared with the header, the overrides file and the `--include` paths by resolved path, not by file, so an `-o` that is a hard link to the header, the overrides file, an `--include` file or a header inside an `--include` directory, kept where no `--include` path covers it, passes, and the file both names share is overwritten. Untested | — |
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
