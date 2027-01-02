// The standard library, as the resolver sees it: where it lives and what is in
// it (stage0's `src/std-modules.ts` is the stage0 twin).
//
// This is the counterpart of `nish-modules.ts`, and the contrast is the point.
// A `nish:` module is a builtin — no file, no code, nothing linked. A `nish/`
// module is ordinary Nish source that ships beside the compiler and is compiled
// into whatever imports it, so all this module answers is a path and a listing;
// everything after that is the ordinary module path.

import { CLI, STD_PREFIX } from "../driver/branding"
import { normalizePath } from "../support/paths"
import { splitByte } from "../support/strings"
import { ASYNC_SPECIFIER } from "./nish-modules"

const SLASH: i32 = 47
const DOT: i32 = 46

/** The directory the library lives in, relative to the package root. */
export const STD_DIR: string = "std"

/**
 * `nish/text` -> `std/text.ts`: the name a standard-library module carries in
 * its IR header, its `DIFile` and its diagnostics (stage0's `src/std-modules.ts` answers
 * the same string).
 *
 * Package-relative and nothing else, which is the half of a module's identity
 * that `packageRoot()` must not reach. The path below is where the file *is*,
 * and it is `<dir of argv[0]>/../std/text.ts`, so it says as much about how the
 * compiler was invoked as about the program: `./build/nish` and
 * `/abs/build/nish` name one module two ways, and the harness happened to use
 * the spelling that agreed with stage0 (WP19 §A7's third bullet). The name is
 * what goes in the IR, so the name is the one that may not depend on it.
 */
export const stdModuleName = (specifier: string): string =>
  `${STD_DIR}/${specifier.substring(STD_PREFIX.length)}.ts`

/**
 * `nish/text` -> `<package root>/std/text.ts`, normalised: the file to open.
 *
 * The normalisation keeps the *identity* tidy — `packageRoot()` answers
 * `<dir of argv[0]>/..`, so without it the path would be
 * `./build/../std/text.ts` — and it is no longer what keeps the two compilers'
 * headers equal, because the header is `stdModuleName` now.
 */
export const stdModulePath = (root: string, specifier: string): string =>
  normalizePath(`${root}/${STD_DIR}/${specifier.substring(STD_PREFIX.length)}.ts`)

/** The file name a module's wasm32 twin ends in, in place of `.ts` (WP89 S6). */
const WASM_TWIN_EXTENSION: string = ".wasm32.ts"

/**
 * `std/gfx.ts` -> `std/gfx.wasm32.ts`: the twin a wasm build compiles in place
 * of a library module, when the library ships one beside it. Applied to both
 * the name and the path `stdModuleName` and `stdModulePath` answer, so the
 * twin keeps the library's identity: `isStdModule` still holds of it, and its
 * name is package-relative like its sibling's. A name that does not end in
 * `.ts` is answered unchanged, which no library module is.
 */
export const wasmTwinOf = (file: string): string =>
  file.endsWith(".ts") ? `${file.substring(0, file.length - 3)}${WASM_TWIN_EXTENSION}` : file

/** The file name a module's Windows twin ends in, in place of `.ts` (WP79 S4). */
const WINDOWS_TWIN_EXTENSION: string = ".windows.ts"

/**
 * `std/crypto/pki-roots.ts` -> `std/crypto/pki-roots.windows.ts`: the twin an
 * `x86_64-w64-windows-gnu` build compiles in place of a library module, when
 * the library ships one beside it (`docs/wp79-windows-target.md` §3.3). As for
 * `wasmTwinOf`, applied to both the name and the path, and a name that does
 * not end in `.ts` is answered unchanged.
 */
export const windowsTwinOf = (file: string): string =>
  file.endsWith(".ts") ? `${file.substring(0, file.length - 3)}${WINDOWS_TWIN_EXTENSION}` : file

/** The file name a module's macOS twin ends in, in place of `.ts` (WP75 S2). */
const DARWIN_TWIN_EXTENSION: string = ".darwin.ts"

/**
 * `std/crypto/pki-roots-host.ts` -> `std/crypto/pki-roots-host.darwin.ts`: the
 * twin a macOS build, for either architecture, compiles in place of a library
 * module, when the library ships one beside it. As for `wasmTwinOf`, applied
 * to both the name and the path, and a name that does not end in `.ts` is
 * answered unchanged.
 */
export const darwinTwinOf = (file: string): string =>
  file.endsWith(".ts") ? `${file.substring(0, file.length - 3)}${DARWIN_TWIN_EXTENSION}` : file

/**
 * Whether a module named `name` at `path` is a standard-library module: the
 * pair the two functions above answer for one specifier, under the library
 * root `root`. Asked by where the module was resolved rather than by its
 * package name, because a dependency may itself be called `nish`
 * (WP35, `src/capabilities/report.ts`).
 */
export const isStdModule = (root: string, name: string, path: string): boolean =>
  name.startsWith(`${STD_DIR}/`) && path === normalizePath(`${root}/${name}`)

/**
 * Whether `nish/<name>` names a module *inside* the library
 * (`isStdModuleName` in stage0's `src/std-modules.ts` is the same rule).
 *
 * `parseBareSpecifier`'s rule, one package along: no segment may be empty or
 * begin with a `.`, which rules out a `..` climbing out of the package and a
 * `//` that joins to nothing. It is what makes the name above package-relative
 * as a property rather than as a description of the specifiers people happen to
 * write — `nish/../../escape/lib` would be named from wherever the compiler is
 * installed, and every install would spell it differently.
 *
 * The empty name is left to the caller: `nish/` is answered by the sentence
 * that lists the library, which is the more useful of the two.
 */
export const isStdModuleName = (name: string): boolean => {
  for (const segment of splitByte(name, SLASH)) {
    if (segment.length === 0 || segment.charCodeAt(0) === DOT) {
      return false
    }
  }
  return true
}

/**
 * The modules the library has, for the diagnostic that lists them, sorted and
 * each by what follows `nish/` (`std/crypto/sha256.ts` is `crypto/sha256`).
 * A literal, not a directory read: `src/` has to compile under the *last
 * released* compiler (the WP19 G2 gate `scripts/bootstrap.sh --verify` runs),
 * so it may only use builtins that release had, and `readdirSync` is newer.
 * `tests/run.js` walks `std/` at every depth and fails when the two disagree,
 * which is the same arrangement that keeps `VERSION` in `branding.ts` honest
 * against `package.json`.
 */
export const stdModuleNames = (): string =>
  "array, async, atoms/grow, atoms/hex, base64, bytes, case, cli, cli-args, cli-flags, collate, collections, compress/checksum, compress/deflate, compress/gzip, compress/inflate-reader, compress/zlib, credential, crypto/aes, crypto/base64url, crypto/bcrypt, crypto/bcrypt-batch, crypto/chacha20poly1305, crypto/ct, crypto/ed25519, crypto/hkdf, crypto/hmac, crypto/jwt, crypto/mldsa, crypto/mlkem, crypto/p256, crypto/p384, crypto/pki, crypto/pki-roots, crypto/pki-roots-host, crypto/pki-roots-records, crypto/public-suffix, crypto/rsa, crypto/rsa-sign, crypto/scram, crypto/sha1, crypto/sha256, crypto/sha3, crypto/sha512, crypto/x25519, crypto/x509, crypto/x509-random, date, failure, font/raster, font/ttf, fsm, gfx, gfx/actions, gfx/audio, gfx/bloom, gfx/clock, gfx/cull, gfx/drawing, gfx/ease, gfx/framebuffer, gfx/image, gfx/input, gfx/lettering, gfx/mat4, gfx/merge, gfx/mesh, gfx/noise, gfx/pass, gfx/picture, gfx/quat, gfx/ray, gfx/scale, gfx/shapes, gfx/skin, gfx/solids, gfx/sprite, gfx/stream, gfx/text, gfx/texture, gfx/touch, gfx/wgsl, glob, gpu/buffer, gpu/context, gpu/frame, gpu/pipeline, gpu/sys, gpu/texture, gpu/ui-pass, gpu/web, host/datagram, host/device, host/fetch, host/game, host/ring, host/save, host/save-place, host/socket, host/text, input, json, json-constraints, json-equal, json-format, json-lines, json-number, json-pointer, json-recover, json-schema, json-schema-file, json-schema-http, json-tokenizer, json-typed, json-value, map, math, molecules/grow, molecules/json-escape, net/buffer-pool, net/dns, net/dns-config, net/dns-host, net/dns-message, net/dns-resolver, net/fetch, net/grpc, net/handler, net/hpack, net/http-compress, net/http-fields, net/http-server, net/http1-client-codec, net/http1-codec, net/http1-server, net/http2, net/http2-cleartext, net/http2-client, net/http2-frame, net/http2-tls, net/http3, net/http3-frame, net/http3-server, net/multipart, net/multipart-random, net/oidc, net/outbound, net/postgres, net/postgres-async, net/postgres-carrier, net/prefork, net/protobuf, net/qpack, net/quic, net/quic-conn-ack, net/quic-conn-cid, net/quic-conn-params, net/quic-datagram, net/quic-frame, net/quic-listener, net/quic-packet, net/quic-recovery, net/quic-stream, net/router, net/serve, net/sse, net/static, net/tls, net/tls-tcp, net/tls/client, net/tls/client-auth, net/tls/client12, net/tls/codec, net/tls/prf12, net/tls/record, net/tls/record-client, net/tls/record-server, net/tls/record12, net/tls/schedule, net/tls/ticket, net/tls/verify, net/upstream, net/url, net/websocket, net/webtransport, pair, png, property, random, raster, regex, region, release, secret, signals, sort, sound/ambience, sound/compose, sound/ears, sound/ears-measured, sound/effects, sound/foley, sound/guns, sound/instruments, sound/mixer, sound/music, sound/parts, sound/room, sqlite, sync/ring, sync/shm, synth, temporal, temporal-tzdata, temporal-tzdata-embedded, temporal-tzif, temporal-tzif-load, term, term-io, term-pixels, term-probe, term-rate, testing, text, threads, ui/app, ui/atlas, ui/controls, ui/dirty, ui/display-list, ui/editor/buffer, ui/editor/commands, ui/editor/complete, ui/editor/expand, ui/editor/moves, ui/editor/tokens, ui/events, ui/focus, ui/import-tokens, ui/layout, ui/node, ui/paint, ui/paint-cpu, ui/paint-gpu, ui/scroll, ui/text, ui/text-input, ui/theme, ui/tokens, ui/ui-shader, ui/virtual-list, yaml, yaml-json, yaml-lines, yaml-write"

/**
 * `nish/collections`: the module the global `Map` and `Set` are declared in
 * (docs/wp32-map.md §4). A program never has to import it — naming `Map` or
 * `Set` is what loads it — and it writes no `.ll` of its own: every instance a
 * module uses is emitted into that module.
 */
export const COLLECTIONS_SPECIFIER: string = "nish/collections"

/**
 * Whether a module is the standard library's `std/collections.ts`. The
 * package is part of the test, as it is for `nish/threads`: a root-package
 * file that happens to sit at `std/collections.ts` is an ordinary module, so
 * the compiler that tests the library by compiling it directly compiles it as
 * written.
 */
export const isCollectionsModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(COLLECTIONS_SPECIFIER)

/**
 * `nish/failure`: the `Error` base and the `Failure` class (docs/wp67-error-causes.md).
 * A program never imports it: naming `Error`, `Failure`, `FailureCode`,
 * `FailureField` or `PublicFailure`, or calling `new Error`, `Failure.*`,
 * `wrap`, `wrapPublic`, `context`, `withContext`, `withTime`, `hasCode`,
 * `findCause`, `errorChain`, `errorText`, `toLogJson`, `toPublic` or
 * `toPublicJson`, is what loads it (the checker's `importFailure`).
 */
export const FAILURE_SPECIFIER: string = "nish/failure"

/** The local `new Error(...)` is checked as a call to: `std/failure.ts`'s `newError`. */
export const ERROR_NEW_LOCAL: string = "Error.new"
/** `newErrorText`: `new Error(message, { cause })` with a string cause. */
export const ERROR_TEXT_LOCAL: string = "Error.text"
/** `newErrorEnum`: `new Error(message, { cause })` with an enum cause. */
export const ERROR_ENUM_LOCAL: string = "Error.enum"
/**
 * The local `std/failure.ts`'s `FailureCode` is bound by in a module that
 * declares or imports a `FailureCode` of its own: bare `Failure`'s default and
 * the code a one-argument `r.context` gives are the library's, never the
 * module's (`tests/cases/failure_core_own_code`).
 */
export const FAILURE_CODE_LOCAL: string = "FailureCode#library"
/** `failureNew`: `Failure.internal(...)` and `Failure.public(...)`. */
export const FAILURE_NEW_LOCAL: string = "Failure.new"
/** `failureWrap`: a `Failure` whose cause is an `Error`. */
export const FAILURE_WRAP_LOCAL: string = "Failure.wrap"
/** `failureWrapText`: a `Failure` whose cause is a string. */
export const FAILURE_WRAP_TEXT_LOCAL: string = "Failure.wrapText"
/** `failureWrapEnum`: a `Failure` whose cause is a string enum. */
export const FAILURE_WRAP_ENUM_LOCAL: string = "Failure.wrapEnum"
/** `failureWithContext`: `e.withContext(key, value)` (WP67 S2). */
export const FAILURE_WITH_CONTEXT_LOCAL: string = "Failure.withContext"
/** `failureWithTime`: `e.withTime()`. */
export const FAILURE_WITH_TIME_LOCAL: string = "Failure.withTime"
/** `failureHasCode`: `e.hasCode(code)` on an `Error`. */
export const FAILURE_HAS_CODE_LOCAL: string = "Failure.hasCode"
/** `failureHasCodeText`: `e.hasCode(code)` on a string or string enum, which holds no code. */
export const FAILURE_HAS_CODE_TEXT_LOCAL: string = "Failure.hasCodeText"
/** `failureFindCause`: `findCause(e)` on an `Error`. */
export const FAILURE_FIND_CAUSE_LOCAL: string = "Failure.findCause"
/** `failureFindCauseText`: `findCause(e)` on a string or string enum, which has no links. */
export const FAILURE_FIND_CAUSE_TEXT_LOCAL: string = "Failure.findCauseText"
/** `failureErrorChain`: `errorChain(e)` on an `Error` (WP67 S3). */
export const FAILURE_CHAIN_LOCAL: string = "Failure.errorChain"
/** `failureErrorChainText`: `errorChain(e)` on a string error. */
export const FAILURE_CHAIN_TEXT_LOCAL: string = "Failure.errorChainText"
/** `failureErrorChainEnum`: `errorChain(e)` on a string enum error. */
export const FAILURE_CHAIN_ENUM_LOCAL: string = "Failure.errorChainEnum"
/** `failureErrorText`: `errorText(e)` on an `Error`. */
export const FAILURE_RENDER_LOCAL: string = "Failure.errorText"
/** `failureErrorTextText`: `errorText(e)` on a string error. */
export const FAILURE_RENDER_TEXT_LOCAL: string = "Failure.errorTextText"
/** `failureErrorTextEnum`: `errorText(e)` on a string enum error. */
export const FAILURE_RENDER_ENUM_LOCAL: string = "Failure.errorTextEnum"
/** `failureToLogJson`: `e.toLogJson()` on a `Failure`. */
export const FAILURE_TO_LOG_JSON_LOCAL: string = "Failure.toLogJson"
/** `failureToPublic`: `e.toPublic()` on a `Failure`. */
export const FAILURE_TO_PUBLIC_LOCAL: string = "Failure.toPublic"
/** `failureToPublicJson`: `e.toPublicJson()` on a `Failure`. */
export const FAILURE_TO_PUBLIC_JSON_LOCAL: string = "Failure.toPublicJson"

/** `resultContext`: `r.context(...)` on a `Result` whose error is an `Error`. */
export const RESULT_CONTEXT_LOCAL: string = "Result.context"
/** `resultContextText`: `r.context(...)` on a `Result` whose error is a `string`. */
export const RESULT_CONTEXT_TEXT_LOCAL: string = "Result.contextText"
/** `resultContextEnum`: `r.context(...)` on a `Result` whose error is an enum. */
export const RESULT_CONTEXT_ENUM_LOCAL: string = "Result.contextEnum"
/** `resultContextVoid`: `r.context(...)` on a `Result<void, E>` whose error is an `Error`. */
export const RESULT_CONTEXT_VOID_LOCAL: string = "Result.contextVoid"
/** `resultContextTextVoid`: `r.context(...)` on a `Result<void, string>`. */
export const RESULT_CONTEXT_TEXT_VOID_LOCAL: string = "Result.contextTextVoid"
/** `resultContextEnumVoid`: `r.context(...)` on a `Result<void, E>` whose error is an enum. */
export const RESULT_CONTEXT_ENUM_VOID_LOCAL: string = "Result.contextEnumVoid"

/** Whether a module is the standard library's `std/failure.ts`: the package is part of the test, as for `isCollectionsModule`. */
export const isFailureModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(FAILURE_SPECIFIER)

/**
 * `nish/map`: `reserve` and `getOrInsert` (docs/wp32-map.md §9.2). Their
 * bodies are what runs under Node; natively every call is lowered in place,
 * to the table's `reserveSlots` and to one `probe` and a write through its
 * answer, so like `nish/collections` it writes no `.ll` of its own.
 */
const MAP_EXTRAS_SPECIFIER: string = "nish/map"

/** Whether a module is the standard library's `std/map.ts`: the package is part of the test, as for `isCollectionsModule`. */
export const isMapExtrasModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(MAP_EXTRAS_SPECIFIER)

/**
 * `nish/json-typed`: ordinary Nish but for `jsonDecode` and `jsonEncode`,
 * whose every call the compiler lowers in place to code it writes from the
 * class's fields (`src/features/json/typed.ts`, `src/features/json/emit.ts`). The module writes
 * a `.ll` of its own for everything else in it.
 */
const JSON_TYPED_SPECIFIER: string = "nish/json-typed"

/** Whether a module is the standard library's `std/json-typed.ts`: the package is part of the test, as for `isCollectionsModule`. */
export const isJsonTypedModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(JSON_TYPED_SPECIFIER)

/**
 * `std/secret.ts`, the source behind the builtin module `nish:secret`
 * (`src/checker/nish-modules.ts`). It is in the library's directory so that it ships,
 * type-checks and is listed like every other module, but it is imported only
 * as `nish:secret`: `resolveSpecifier` refuses this spelling, so the rules of
 * `src/features/secret/secret.ts` have one name to be read under.
 */
export const SECRET_STD_SPECIFIER: string = "nish/secret"

/**
 * `std/async.ts`, the source of `WaitOutcome`, the one export of `nish:async`
 * that is a type. A program names it only through `nish:async`, and
 * `Checker.importWaitOutcome` refuses this spelling.
 */
export const ASYNC_STD_SPECIFIER: string = "nish/async"

/**
 * The specifier a program wrote for the module `specifier` names, for a
 * message: an import of `WaitOutcome` is bound to `nish/async`, a spelling the
 * checker refuses, so a message that printed it would send the reader there.
 *
 * @param specifier The specifier an import is bound to.
 * @returns `nish:async` for `nish/async`, and any other specifier unchanged.
 */
export const writtenSpecifier = (specifier: string): string =>
  specifier === ASYNC_STD_SPECIFIER ? ASYNC_SPECIFIER : specifier

/** The local `WaitOutcome` is bound under where the program imports a bounded wait but does not name its answer. */
export const WAIT_OUTCOME_LOCAL: string = "WaitOutcome#library"

/** Whether a module is the standard library's `std/async.ts`: the package is part of the test, as for `isCollectionsModule`. */
export const isAsyncModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(ASYNC_STD_SPECIFIER)

/**
 * `nish/text`: ordinary Nish but for one call, `indexOfAny`'s walk, which the
 * emitter replaces with the runtime kernel (`src/features/simd/kernels.ts`).
 */
const TEXT_SPECIFIER: string = "nish/text"

/** Whether a module is the standard library's `std/text.ts`: the package is part of the test, as for `isCollectionsModule`. */
export const isTextModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(TEXT_SPECIFIER)

/**
 * `nish/bytes`: ordinary Nish but for five calls, the walks of `skipBlank`,
 * `skipDigits`, `skipJsonText`, `skipJsonPlain` and `copyBytes`, which the
 * emitter replaces with runtime kernels and a `memmove` (`src/features/simd/kernels.ts`).
 */
const BYTES_SPECIFIER: string = "nish/bytes"

/** Whether a module is the standard library's `std/bytes.ts`: the package is part of the test, as for `isTextModule`. */
export const isBytesModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(BYTES_SPECIFIER)

/**
 * `nish/json`: ordinary Nish but for one call, the writer's f64 walk, which
 * the emitter replaces with a runtime kernel (`src/features/simd/kernels.ts`).
 */
const JSON_SPECIFIER: string = "nish/json"

/** Whether a module is the standard library's `std/json.ts`: the package is part of the test, as for `isTextModule`. */
export const isJsonModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(JSON_SPECIFIER)

/**
 * `nish/crypto/aes`: ordinary Nish but for four calls, the seams the emitter
 * puts behind a branch to the runtime's AES kernels (`src/features/simd/kernels.ts`).
 */
const CRYPTO_AES_SPECIFIER: string = "nish/crypto/aes"

/** Whether a module is the standard library's `std/crypto/aes.ts`: the package is part of the test, as for `isTextModule`. */
export const isCryptoAesModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(CRYPTO_AES_SPECIFIER)

/**
 * `nish/compress/checksum`: ordinary Nish but for one call, `Crc32.update`'s
 * walk, which the emitter puts behind a branch to the runtime's CRC-32 kernel
 * (`src/features/simd/kernels.ts`).
 */
const COMPRESS_CHECKSUM_SPECIFIER: string = "nish/compress/checksum"

/** Whether a module is the standard library's `std/compress/checksum.ts`: the package is part of the test, as for `isTextModule`. */
export const isCompressChecksumModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(COMPRESS_CHECKSUM_SPECIFIER)

/**
 * `nish/regex`: ordinary Nish but for one call, the match-start scan's walk,
 * which the emitter replaces with the runtime kernel (`src/features/simd/kernels.ts`).
 */
const REGEX_SPECIFIER: string = "nish/regex"

/** Whether a module is the standard library's `std/regex.ts`: the package is part of the test, as for `isTextModule`. */
export const isRegexModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(REGEX_SPECIFIER)

/**
 * `nish/math`: `Math.atan2`, `Math.tan` and `Math.hypot` on `f64`, in Nish
 * rather than libm, and on a page module or under `--deterministic` `sin`,
 * `cos`, `exp`, `log`, `pow` and the float `%` as well. Like
 * `nish/collections` a program never imports it: a call to one of them is
 * what loads it, and the functions it reaches are copied into the calling
 * module, so it writes no `.ll` of its own. Each is
 * exported as `<name>F64`: `tan`, `atan2` and `hypot` are the C library's names.
 */
export const MATH_SPECIFIER: string = "nish/math"

/** Whether a module is the standard library's `std/math.ts`: the package is part of the test, as for `isCollectionsModule`. */
export const isMathModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(MATH_SPECIFIER)

/**
 * `nish/json-constraints`: the checks a class's typed JSON `constraints` run
 * while it decodes. A program never imports it: a class whose
 * `static readonly json` gives `constraints` is what loads it (the checker's
 * `importJsonConstraints`), so a program with no constraint links none of it.
 */
export const JSON_CONSTRAINTS_SPECIFIER: string = "nish/json-constraints"

/** The local name prefix its checks are imported under: dotted, so no declaration can take one. */
export const JSON_CONSTRAINTS_LOCAL: string = "JSON.constraints."

/** The functions `nish/json-constraints` exports, each imported where a class gives `constraints`. */
export const jsonConstraintChecks = (): string[] => [
  "jsonCheckLength",
  "jsonCheckPattern",
  "jsonCheckFormat",
  "jsonCheckNumber",
  "jsonCheckMultipleOf",
  "jsonCheckCount",
  "jsonUniqueI32",
  "jsonUniqueU32",
  "jsonUniqueI64",
  "jsonUniqueU64",
  "jsonUniqueBoolean",
  "jsonUniqueString",
]

/**
 * `nish/sort`: the stable merge sort `xs.sort(cmp)` compiles to. Like
 * `nish/math` a program never imports it: a `.sort(...)` call is what loads
 * it (the checker's `importSort`), and the call is checked as one to its
 * `sortWith` template, instantiated per comparator.
 */
export const SORT_SPECIFIER: string = "nish/sort"

/** The local name `sortWith` is imported under: dotted, so no declaration can take it. */
export const SORT_LOCAL: string = "Array.prototype.sort"

/**
 * The local name a page module imports `nish/math`'s `fmodF64` under, for the
 * float `%` it lowers to (`importMath`, `CheckedProgram.floatRemainderOf`):
 * an operator, which no declaration can take.
 */
export const FLOAT_REM_LOCAL: string = "%"

/**
 * The local name `--deterministic` imports a `nish/math` function under for
 * the builtin it answers (`importMath`): `quietBitsF64` or `quietBitsF32` for
 * `f64ToBits` or `f32ToBits`, `numberExact` for `Number` and
 * `parseFloatExact` for `parseFloat`. The builtin's name with call
 * parentheses, which no declaration can take.
 */
export const routedBuiltinLocal = (builtin: string): string => `${builtin}()`

/** Whether `name` in `packageName` is `std/sort.ts`, which is copied into its user like `std/math.ts`. */
export const isSortModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(SORT_SPECIFIER)

/**
 * `nish/array`: the loops `xs.map(f)`, `xs.filter(f)`, `xs.some(f)`,
 * `xs.every(f)`, `xs.find(f)`, `xs.findIndex(f)`, `xs.forEach(f)`,
 * `xs.reduce(f, init)` and `xs.slice(a, b)` compile to. Like
 * `nish/sort` a call of one of those methods is what loads it (the checker's
 * `importArrayMethods`), and the call is checked as one to its template,
 * instantiated per callback; a program may import the templates by name too.
 */
export const ARRAY_SPECIFIER: string = "nish/array"

/** Whether `name` is one of the array methods `nish/array` holds templates for. */
const isArrayMethod = (name: string): boolean =>
  name === "map" ||
  name === "filter" ||
  name === "some" ||
  name === "every" ||
  name === "find" ||
  name === "findIndex" ||
  name === "forEach" ||
  name === "reduce" ||
  name === "slice"

/**
 * The index of `findScalar` among the templates of `find`: the pair for an
 * array of scalars follows the pair for elements held by reference.
 */
export const FIND_SCALAR: i32 = 2

/**
 * How many templates of `nish/array` a method `name` may become: a callback
 * method has one for a callback that takes no index and one, `<name>Indexed`,
 * for one that does; `find` has that pair twice, for elements held by reference
 * and for scalars; `slice` has one per argument count. 0 for any other name.
 */
export const arrayMethodTemplateCount = (name: string): i32 => {
  if (name === "slice") {
    return 3
  }
  if (name === "find") {
    return FIND_SCALAR + 2
  }
  return isArrayMethod(name) ? 2 : 0
}

/**
 * The `k`th template `arrayMethodTemplateCount` counts for `name`. Each answer
 * is a literal or `name` itself, so a loop over them allocates nothing. A
 * method `isArrayMethod` gains without a line here is left with no indexed
 * template to load, never with another method's.
 */
export const arrayMethodTemplate = (name: string, k: i32): string => {
  if (name === "slice") {
    if (k === 0) {
      return "sliceAll"
    }
    return k === 1 ? "sliceFrom" : "slice"
  }
  if (k === 0) {
    return name
  }
  if (name === "map") {
    return "mapIndexed"
  }
  if (name === "filter") {
    return "filterIndexed"
  }
  if (name === "some") {
    return "someIndexed"
  }
  if (name === "forEach") {
    return "forEachIndexed"
  }
  if (name === "every") {
    return "everyIndexed"
  }
  if (name === "findIndex") {
    return "findIndexIndexed"
  }
  if (name === "find") {
    if (k === FIND_SCALAR) {
      return "findScalar"
    }
    return k === 1 ? "findIndexed" : "findScalarIndexed"
  }
  return name === "reduce" ? "reduceIndexed" : ""
}

/** The prefix of the local name a `nish/array` template is imported under. */
const ARRAY_LOCAL_PREFIX: string = "Array.prototype."

/** The local name a `nish/array` template is imported under: dotted, so no declaration can take it. */
export const arrayMethodLocal = (template: string): string => `${ARRAY_LOCAL_PREFIX}${template}`

/**
 * Whether an import under `local` is one the checker gave a module for an
 * array-method call (`importArrayMethods`), not one the program wrote: no
 * declaration can take a dotted name.
 */
export const isArrayMethodLocal = (local: string): boolean => local.startsWith(ARRAY_LOCAL_PREFIX)

/**
 * The array method a call of the std template imported under `local` was
 * written as (`sort` for `SORT_LOCAL`, `map` for `Array.prototype.mapIndexed`),
 * or `""` when `local` is no such name.
 */
export const rewrittenArrayMethod = (local: string): string => {
  if (local === SORT_LOCAL) {
    return "sort"
  }
  return isCollectionForEachLocal(local) ? "forEach" : arrayMethodOfLocal(local)
}

/**
 * The `nish/collections` templates a `.forEach(...)` call may become:
 * `forEachEntry` for a `Map` callback of a value and a key, `forEachValue` for
 * one of a value alone, and `forEachElement` for a `Set`.
 */
export const FOR_EACH_ENTRY: string = "forEachEntry"
export const FOR_EACH_VALUE: string = "forEachValue"
export const FOR_EACH_ELEMENT: string = "forEachElement"

/**
 * The local name a `nish/collections` `forEach` template is imported under
 * (`importArrayMethods`): dotted, like `arrayMethodLocal`'s, so no declaration
 * can take it.
 */
export const collectionForEachLocal = (template: string): string =>
  template === FOR_EACH_ELEMENT ? `Set.prototype.${template}` : `Map.prototype.${template}`

/** Whether an import under `local` is one the checker gave a module for a `Map` or `Set` `forEach` call. */
export const isCollectionForEachLocal = (local: string): boolean =>
  local === "Map.prototype.forEachEntry" ||
  local === "Map.prototype.forEachValue" ||
  local === "Set.prototype.forEachElement"

/** The suffix of a template for a callback that takes the index (`mapIndexed`). */
const INDEXED_SUFFIX: string = "Indexed"

/**
 * The array method a call of the template imported under `local` was written
 * as (`map` for `Array.prototype.mapIndexed`), or `""` when `local` names no
 * `nish/array` template.
 */
export const arrayMethodOfLocal = (local: string): string => {
  if (!isArrayMethodLocal(local)) {
    return ""
  }
  const template = local.substring(ARRAY_LOCAL_PREFIX.length)
  if (template === "sliceAll" || template === "sliceFrom" || template === "slice") {
    return "slice"
  }
  const method = template.endsWith(INDEXED_SUFFIX)
    ? template.substring(0, template.length - INDEXED_SUFFIX.length)
    : template
  if (method === "findScalar") {
    return "find"
  }
  return method !== "slice" && isArrayMethod(method) ? method : ""
}

/** Whether `name` in `packageName` is `std/array.ts`, which is copied into its user like `std/sort.ts`. */
export const isArrayModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(ARRAY_SPECIFIER)

/**
 * `nish/case`: Unicode case mapping, which `s.toUpperCase()` and
 * `s.toLowerCase()` compile to. A call of either is what loads it (the
 * checker's `importCaseMethods`), and a program may import its functions by
 * name too.
 */
export const CASE_SPECIFIER: string = "nish/case"

/** The prefix of the local name a `nish/case` function is imported under for a method call. */
const STRING_LOCAL_PREFIX: string = "String.prototype."

/** Whether `name` is a string method `nish/case` answers. */
export const isCaseMethod = (name: string): boolean => name === "toUpperCase" || name === "toLowerCase"

/** The local name the function that answers string method `name` is imported under: dotted, so no declaration can take it. */
export const stringMethodLocal = (name: string): string => `${STRING_LOCAL_PREFIX}${name}`

/**
 * The string method a call of the function imported under `local` was written
 * as (`toUpperCase` for `String.prototype.toUpperCase`), or `""` when `local`
 * is no such name.
 */
export const stringMethodOfLocal = (local: string): string =>
  local.startsWith(STRING_LOCAL_PREFIX) ? local.substring(STRING_LOCAL_PREFIX.length) : ""

/** Whether `name` in `packageName` is `std/case.ts`. */
export const isCaseModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(CASE_SPECIFIER)

/** Whether a module is `std/secret.ts`: the package is part of the test, as for `isCollectionsModule`. */
export const isSecretModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(SECRET_STD_SPECIFIER)

/** Whether a module is `std/gfx/<part>.ts`: the package is part of the test, as for `isCollectionsModule`. */
export const isGfxModule = (part: string, packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(`nish/gfx/${part}`)
