---
name: WP77 — nish/credential, a credential store for command-line programs
overview: A Nish CLI that signs in has nowhere safe to keep the token. The builtins it needs landed with credential-cli-builtins (spawnPiped, the bytes and mode forms of writeFileSync, createFileSync, mkdirSyncMode, renameSync, lstatOwnerModeSync), but no std module puts them together. Add nish/credential with a locked 0600 file backend (S1), the macOS Keychain through /usr/bin/security (S2) and the Linux Secret Service through secret-tool with a fallback to the file (S3), with its security record.
priority: 130
labels: [ready]
issue: 2081
stages:
  - id: s1-file-backend
    title: WP77 S1 — nish/credential's API and its file backend, with its security record
    goal: std/credential.ts stores, reads and deletes a secret by service and account in a 0600 file inside a 0700 directory, written atomically under a cross-process lock, with secrets handed in and out as Secret values.
    verification: node tests/run.js std_credential && node tests/run.js instruction-coverage && node tests/run.js "secret alias mutation" && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: completed
    issue: 2082
    todos:
      - id: s1-api
        content: Add std/credential.ts with CredentialStore (get, set, delete, accounts, breakLock) and the CRED_BACKEND and CRED_E codes, registered in src/checker/std-modules.ts stdModuleNames; it compiles under the default --deny-panics, so no input (a corrupt file, a helper's output) reaches a panic — see WP77 S1
        status: completed
      - id: s1-location
        content: Place the store under XDG_CONFIG_HOME or HOME/.config on Linux and HOME/Library/Application Support on macOS, refusing a relative or unset base with a code, and refusing an existing directory that lstatOwnerModeSync shows is a link, not owned by geteuid() or open to group or other — see WP77 S1
        status: completed
      - id: s1-atomic
        content: Write each file as bytes, never through a string — createFileSync(tmp, "", 0o600) then writeFileSync(tmp, bytes), which keeps the 0600 mode, then renameSync over the target — inside a 0o700 directory made by mkdirSyncMode; the plain bytes come out of expose as the declassified copy and are secureZero'd once written — see WP77 S1
        status: completed
      - id: s1-format
        content: Keep one 0600 file of raw secret bytes per account, named by the account's hex, read into a fresh u8[] by fileOpen, fileSize and fileReadAt and wrapped by secret() with no copy, plus an index file of account names and backends that holds no secret and ends in a count line; refuse an account over 100 bytes — see WP77 S1, The file format
        status: completed
      - id: s1-lock
        content: Serialise every rewrite with a lock file taken by createFileSync (Err(17) when held) and stamped with a per-acquisition token from crypto.getRandomValues, releasing only a lock still carrying the token; never reclaim a lock by age — a held lock answers CRED_E_LOCKED with its age in detail(), and only an explicit breakLock() removes it; whoever holds the lock removes leftover .tmp files — see WP77 S1, A lock left behind
        status: completed
      - id: s1-tests
        content: Add tests/link/std_credential (round trip, modes read back by lstatOwnerModeSync, a symlinked directory, account, index or lock file refused, a foreign or group-open directory or file refused, a missing account, an overlong account, a corrupt or truncated index answered CRED_E_STORE, a leftover .tmp removed, a held and a broken lock, racing writers through spawned copies) with its expected.caps.json, each case run once with its guard removed to see it fail — see WP77 S1
        status: completed
      - id: s1-scope
        content: Add std/credential.ts to the surface scripts/security-scope.mjs walks (it reads std/net, std/crypto, runtime and the listed host files, not std/credential.ts), so a missing record fails — see WP77 S1
        status: completed
      - id: s1-record
        content: Write docs/security/credential.md with its README row — each never, only and none it states citing the check that fails without its guard, and what no wipe reaches (string copies, buffers the runtime outgrew, the file on disk, the page cache) under open findings — plus a guide page docs/guide/using-nish/credentials.md routed in scalar.config.json, and std/README.md and standard-library.md rows — see WP77 S1
        status: completed
      - id: s1-instructions
        content: Satisfy the instruction-coverage check in tests/run.js with a counted program — a bench/std-credential.ts that only reads a fixture store, with its bench/run.mjs row and bench/instructions.json baseline; no exemption line — see WP77 S1
        status: completed
      - id: s1-secret-callers
        content: Add std/credential.ts to the callers list of the nish:secret check in tests/run.js (every std caller of secret(v) compiles) — see WP77 S1
        status: completed
  - id: s2-macos-keychain
    title: WP77 S2 — the macOS Keychain backend through /usr/bin/security -i
    goal: On macOS the store keeps secrets in the login Keychain by sending security's interactive commands on stdin, so no secret reaches argv, and it tells a missing item from a locked or unreachable Keychain by exit status.
    verification: node tests/run.js std_credential && node tests/run.js crypto_base64url && node tests/run.js ct_asm_k1_base64url && node tests/run.js std-panics && node tests/run.js ci-scope && node tests/run.js spec && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: completed
    issue: 2083
    todos:
      - id: s2-base64
        content: Add panic-free, allocation-free constant-time byte-range forms to std/crypto/base64url.ts (encode into and decode into a caller's array, answering -1 on a bad range or text, as nish/base64's base64EncodeInto does), because base64StdPadEncodeInto and base64StdPadDecodedLength reach panic sites a --deny-panics caller cannot prove away and base64StdPadDecode takes a string; spec-first, rerunning vector check and mutate on contracts/rfc4648-base64.json — never nish/base64, which is not constant time — see WP77 S2
        status: completed
      - id: s2-commands
        content: Send add-generic-password with -U, find-generic-password with -w and delete-generic-password to /usr/bin/security -i through spawnPipedWithin, never by bare name — see WP77 S2
        status: completed
      - id: s2-quoting
        content: Quote for security's line parser (double quotes, backslash escapes for backslash and quote), refuse control characters in service and account, and cap the line below the 4096-byte buffer — see WP77 S2
        status: completed
      - id: s2-encoding
        content: Store the secret base64-encoded behind a prefix so find-generic-password never answers it as hex, and read exit 44 alone as not found; build the stdin command as a u8[] (never a string) inside expose, decode the answer into an exact-size array the caller wraps with secret(), and secureZero the stdin and stdout arrays — see WP77 S2
        status: completed
      - id: s2-tests
        content: Add the macos-keychain CI job (no job of that name exists yet; #2077 reuses it later) and its check, against a throwaway keychain named by path, covering round trip, quotes and backslashes, an overlong line, a locked keychain and an argv that is only /usr/bin/security -i — see WP77 S2
        status: completed
  - id: s3-secret-service
    title: WP77 S3 — the Linux Secret Service backend through secret-tool, and the auto backend
    goal: On Linux the store keeps secrets through secret-tool found on an absolute PATH entry with the secret on stdin, and the auto backend falls back to the file backend when no Secret Service answers, recording which backend holds each account.
    verification: node tests/run.js std_credential && node tests/run.js credential && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 2084
    todos:
      - id: s3-secret-tool
        content: Run secret-tool store, lookup, search and clear with the attributes after `--` and the secret on stdin, in S2's prefix and base64 and never over 8,191 bytes, telling a missing item from a locked one with a search, resolving secret-tool on absolute PATH entries only and finding nothing when PATH is unset — see WP77 S3
        status: pending
      - id: s3-auto
        content: Add CRED_BACKEND_AUTO that tries the OS store and falls back to the file on a failed write, and record the holding backend in the file's index so get and delete ask the right one — see WP77 S3
        status: pending
      - id: s3-stale-line
        content: Have set replace an index line whose backend holds nothing for the account, instead of refusing it (#3976 item 1) — see WP77 S3
        status: pending
      - id: s3-tests
        content: Add checks in tests/suite/link.js with a stub secret-tool placed ahead on PATH, proving behaviour by the stub's recorded calls and exit status, plus a relative PATH entry ignored, and a section against a real Secret Service that skips by name where none is installed (register it in the AREAS of scripts/split-suite.mjs) — see WP77 S3
        status: pending
      - id: s3-docs
        content: Extend docs/security/credential.md and the credentials guide page with both OS backends and auto — see WP77 S3
        status: pending
---

# WP77 — nish/credential, a credential store for command-line programs

## Context

The `credential-cli-builtins` run (#992) landed what a credential-storing CLI needs from the runtime, each in [`runtime/nish.d.ts`](../../runtime/nish.d.ts):

| Builtin | Line | Capability |
| --- | --- | --- |
| `writeFileSync(path, data: string, mode)` (refuses a symlink with `Err(40)`; a string only) | 1372 | fs.write |
| `writeFileSync(path, bytes: readonly u8[])` (any byte; refuses a symlink with `Err(40)`; keeps an existing file's mode, 0644 when it creates one) | 1347 | fs.write |
| `createFileSync(path, data: string, mode)` (`O_CREAT \| O_EXCL`; `Err(17)` if present) | 1429 | fs.write |
| `mkdirSyncMode(path, mode)` (`Err(17)` for any path already there, its mode left alone) | 1446 | fs.write |
| `renameSync`, `unlinkSync` | 1398, 1410 | fs.write |
| `readBytesSync(path)` (`Result<u8[], i32>`; for the index, never a secret: `secret(r.value)` is refused, NL2512) | 1262 | fs.read |
| `fileOpen(path)`, `fileReadAt(fd, buf: u8[], off, len, pos: i64)`, `fileSize(fd)` (`Result<i64, i32>`), `fileClose(fd)` | 1278, 1297, 1307, 1316 | fs.read |
| `statMtimeSync(path)` (`Result<f64, i32>`) | 1833 | fs.read |
| `lstatOwnerModeSync(path)`, `geteuid()` | 959, 969 | fs.read, env |
| `spawnPiped(argv, stdin, stdout, stderr)`, `spawnPipedWithin(…, timeoutMs)` (the runtime grows `stdout` and `stderr`) | 1574, 1605 | process.spawn |
| `getenv` | 1797 | env |
| `secureZero(bytes)` | 933 | none |

Each answers a `Result` with a positive errno, or a status for the spawns; none panics. The plan once named `writeFileSyncMode` and `createFileExclusiveSync` with negative codes; those are the mode form of `writeFileSync` and `createFileSync` now.

No `std/` module combines them, so every CLI that signs in writes its own store: where it lives, its modes, an atomic rewrite, a lock, and how to talk to the OS keyring without leaking the secret into a process list. A generated API CLI (`login`/`logout`) needs exactly this.

The stages are a chain, S1 then S2 then S3. S2 and S3 both need S1's API, S3 stores its values in the prefix and base64 forms S2 adds, and both edit `std/credential.ts`, its record and its guide page, so they never run at the same time.

**Shared (append-only):** `tests/suite/link.js`, `tests/nish-cmp/**` (a new file only), `tests/runner-costs.json`, `tests/shard-costs.json`, `bench/instructions.json` (the `std-credential` row only, which other runs' rows sit beside), `docs/security/README.md`, `std/README.md`, `docs/guide/using-nish/standard-library.md`, `docs/AI.md`

**Generated (regenerate, never merge by hand):** `tests/self/goldens/checked/**`, `docs/reference/**` and its routes in `scalar.config.json`, `docs/site/break/**`, `examples/break-web/help.ts`

## Approach

- **One API, three backends.** `CredentialStore(service, backend)` with `CRED_BACKEND_FILE`, `CRED_BACKEND_KEYCHAIN` (macOS), `CRED_BACKEND_SECRET_SERVICE` (Linux) and, from S3, `CRED_BACKEND_AUTO`.
- **Secrets are `Secret` values** (`nish:secret`): `get` answers `Secret<u8[]> | null` and `set` takes one, and every buffer that held the plain value is wiped before return. What a wipe cannot reach (the child process's copy, the file on disk, the page cache, an array the runtime outgrew) is recorded under the record's open findings, not as a bound.
- **I/O happens outside `expose`.** The function `expose` or `exposeWith` runs may reach no I/O, clock, entropy or C (a probe of `exposeWith` calling `createFileSync` is refused: "the function `exposeWith` runs may reach no I/O, no clock, no entropy, no C ..."). So `set` uses `expose` only to build the bytes to write or send (a copy, or its encoding) as a plain `u8[]` sized exactly once; that return is the one declassification point, and the caller `secureZero`s it as soon as the write or spawn returns. `get` reads into a `u8[]` it made itself and returns `secret(v)` on it with no copy: `fileOpen`, `fileSize` with a 64 KiB cap, `new Array<u8>(n)`, `fileReadAt`, `fileClose`, and `secureZero(v)` on a failed or short read. The prover wants an `n < 0` guard before the allocation and an `n > v.length` guard before the read; a probe with both compiles on the 0.74.0 seed (compiled, not run). `secret(r.value)` on the array inside a `Result` is refused, so `readBytesSync` cannot serve here.
- **The plain value never passes through a string.** A string cannot be wiped, so the mode form of `writeFileSync` (string only), `readFileSync`, `std/json` and string concatenation never carry a secret or its encoding. Files are written with the bytes form after `createFileSync` sets the mode, read with `fileReadAt` into a `u8[]`, and a helper's stdin is a `u8[]`.
- **No panic on untrusted bytes.** The module compiles under the default `--deny-panics`, so a corrupt file or a helper's odd output answers `CRED_E_STORE`, never a panic; `nish/crypto/base64url`'s `base64StdPadEncodeInto` and `base64StdPadDecodedLength` reach panic sites (`std/crypto/base64url.ts:332`, `:385`) a caller cannot prove away, so S2 adds panic-free forms.
- **Secrets never go in argv.** A process's command line is readable by other processes, so every helper takes the secret on stdin. `security -i` qualifies because the secret travels inside the command it reads on stdin.
- **Helpers by absolute path.** `/usr/bin/security` on macOS (SIP keeps it there, and a user-writable PATH entry could shadow it). `secret-tool` is looked up on absolute PATH entries only, and an unset PATH finds nothing: the lookup fails closed.
- **The real operation decides fallback, not a probe.** A failed OS-store write falls back to the file under `AUTO`; a read that finds nothing is "not found". The holding backend is recorded per account so `delete` never reports success over a live secret.

## WP77 S1 — nish/credential's API and its file backend, with its security record

**Owns:** `std/credential.ts`, `src/checker/std-modules.ts`, `tests/link/std_credential*/**`, `scripts/security-scope.mjs`, `docs/security/credential.md`, `docs/guide/using-nish/credentials.md`, `scalar.config.json`, `bench/std-credential.*`, `bench/run.mjs`, `bench/instructions.json`, `bench/README.md`

```ts
export const CRED_OK: i32 = 0
export const CRED_E_NOT_FOUND: i32 = -1
export const CRED_E_LOCKED: i32 = -2        // the lock is held; detail() gives its age
export const CRED_E_STORE: i32 = -3         // the store or helper failed; see detail()
export const CRED_E_LOCATION: i32 = -4      // no usable base directory
export class CredentialStore {
  constructor(service: string, backend: i32)
  get(account: string): Secret<u8[]> | null  // null with code() CRED_E_NOT_FOUND or an error
  set(account: string, secret: Secret<u8[]>): i32
  delete(account: string): i32
  accounts(): string[]                       // from the file's index
  breakLock(): i32                           // removes a lock whose holder the caller knows is gone
  code(): i32
  detail(): string
}
```

- **Location.** Linux: `$XDG_CONFIG_HOME/<service>/` when it is absolute, else `$HOME/.config/<service>/`. macOS: `$HOME/Library/Application Support/<service>/`. A relative or unset base is `CRED_E_LOCATION`. `service` is refused if it holds `/`, `..`, NUL or a control character.
- **Directory.** Made `0o700` with `mkdirSyncMode`. When it is already there (`Err(17)`), `lstatOwnerModeSync` must show a directory, not a link, owned by `geteuid()` with no group or other bits; anything else is `CRED_E_STORE`, never a silent use of someone else's directory.
- **File.** One file per account, as [the file format](#the-file-format) says. Every write is `createFileSync(<name>.<token>.tmp, "", 0o600)`, then `writeFileSync(tmp, bytes)` (the bytes form keeps the 0600 mode; checked with a probe on the 0.73.0 seed, which read back 0o600 and the bytes 0, 200, 65), then `renameSync` over the target. The bytes are the plain copy `expose` returned, `secureZero`d after the write whether it succeeded or not. `renameSync` over a symlink replaces the link and a read follows one, so neither refuses it: before reading or replacing an account, index or lock file, `lstatOwnerModeSync` checks that it is a regular file, owned by `geteuid()`, with no group or other bits, and anything else answers `CRED_E_STORE`, as the directory check does. The check and the open are two calls; the 0700 directory owned by the caller is what keeps another user out between them, and the record says so. An account is at most 100 bytes of UTF-8: its hex plus `.<token>.tmp` with a 32-digit token then fits the 255-byte file name limit. A longer or empty one is refused with its own code before any file is touched.
- **Lock.** `credentials.lock` taken with `createFileSync` (`Err(17)` when held), holding a random token from `crypto.getRandomValues` and the time. Release unlinks only a lock still holding this acquisition's token. The lock is held across the helper call and the index write together. A writer killed before its `renameSync` leaves a `.tmp` holding the raw secret, so `set`, `delete` and `breakLock` remove leftover `.tmp` files while they hold the lock. A lock left by a killed process stays until `breakLock()`, as [a lock left behind](#a-lock-left-behind) says.
- **Tests.** `tests/link/std_credential`: round trip, modes 0600/0700 read back with `lstatOwnerModeSync`, a symlink at the directory, an account file, the index or the lock refused by the `lstat` check, a group-open directory or file refused, a missing account, an overlong account, a corrupt or truncated index answered `CRED_E_STORE`, a leftover `.tmp` gone after the next `set`, a held lock answered with its age and removed by `breakLock()`, and racing writers (several spawned copies each adding an account; every account survives). Each case is run once with its guard removed and seen to fail before it is cited. The capability report is pinned in `expected.caps.json`.
- **Record and docs.** `docs/security/credential.md`: scope `std/credential.ts`; each "never", "only" and "none" it states (the modes, the symlink and foreign-directory refusals, the secret absent from argv, the lock) cites the check that fails without its guard; what a wipe cannot reach goes under open findings, with two more: a truncated account file is a shorter secret nothing detects, and a killed writer's `.tmp` holds the secret until the next writer removes it. Its row goes in [`docs/security/README.md`](../../docs/security/README.md). `node scripts/security-scope.mjs` walks `std/net/**`, `std/crypto/*.ts`, `runtime/*.c` and a hand-listed set of host files, so `std/credential.ts` is added to that surface in the same PR (it reads other processes' output, which the attacker-facing rule in CLAUDE.md covers). A new guide page `docs/guide/using-nish/credentials.md` with its route in `scalar.config.json`, and rows in [`std/README.md`](../../std/README.md) and [`standard-library.md`](../../docs/guide/using-nish/standard-library.md).

- **Instruction coverage.** The `instruction-coverage` check in `tests/run.js` wants every tracked `std/` module reached by a program `node bench/run.mjs --instructions` counts. A write draws a random lock token, so its counts may differ between runs; a program that only reads a fixture store may not. Add that counted program, `bench/std-credential.ts`, and run it twice to see the counts agree. `EXEMPT_LINES` is not raised: the check allows that only for a module no counted run can reach, and a read path here is reachable.

### The file format
Decided by the owner (amritk, 2026-12-21) on [#2082](https://github.com/amritk/nish/issues/2082): one 0600 file per account holding the raw secret bytes, named by the hex of the account, plus a small index file of account names and backends with no secret in it. `get` reads the file into a fresh `u8[]` and `secret()` takes it with no copy and no decoder over untrusted bytes, `set` writes `expose`'s copy, and a corrupt index cannot reach a secret. A single `credentials.json` was rejected: it needs a hand-written parser over untrusted bytes.

The index is text: `nish-credential 1`, one `<backend> <hex account>` line per account, then `end <count>`. A missing or wrong last line, a count that disagrees, an unknown backend or a non-hex name answers `CRED_E_STORE`, so a truncated index is detected. An account file holds no length or checksum, because the decision is raw bytes: truncation there is a recorded open finding.

### A lock left behind
Decided by the owner (amritk, 2026-12-21) on [#2082](https://github.com/amritk/nish/issues/2082): nothing reclaims a lock by age. A held lock answers `CRED_E_LOCKED`, `detail()` gives its age (from the time in the lock, or from `statMtimeSync` when a holder was killed before writing it), and an explicit `breakLock()` removes it when the caller, or its user, decides the holder is gone. Reclaiming by age has a race no builtin closes (there is no `flock` and no process id): two writers both find the lock stale, A unlinks it and takes a fresh one, then B unlinks A's and takes its own, and both write.

## WP77 S2 — the macOS Keychain backend through /usr/bin/security -i

**Owns:** `std/credential.ts`, `std/crypto/base64url.ts`, `contracts/rfc4648-base64*.json`, `specs/rfc4648-base64.*`, `test/spec/rfc4648-base64.ts`, `rfcs/rfc4648.txt`, `tests/link/std_credential*/**`, `tests/link/crypto_base64url*/**`, `tests/cases/ct_asm_k1_base64url*`, `docs/security/ct-verification.md`, `docs/security/credential.md`, `docs/security/crypto-k1.md`, `docs/guide/using-nish/credentials.md`, `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`, `tests/ci-scope/**`, `docs/wp10-ci.md`, `tests/std-panics.json`, `tests/ct-timing.js`, `bench/instructions.json`, and in `tests/run.js` the lane lists of its `ci-scope` section, which a new lane changes rather than appends to

- **Commands.** `add-generic-password -U -s <service> -a <account> -w <value>`, `find-generic-password -s … -a … -w` and `delete-generic-password -s … -a …`, sent on stdin to `/usr/bin/security -i` through `spawnPipedWithin` with a timeout. A test-only keychain path can be passed as the commands' last argument.
- **Quoting.** `security -i`'s line parser (`split_line` in Apple's `SecurityTool`) is not a shell: inside double quotes only a backslash escapes, and the closing quote ends the argument. So wrap each argument in `"`, escape `\` and `"`, and refuse CR, LF, NUL and other control characters in service and account. The parser reads each line into a 4096-byte buffer and runs whatever overflows as the next command, so cap the line well below that; under `AUTO` an oversized secret goes to the file.
- **Encoding.** `find-generic-password -w` prints a value with any non-printable byte as bare hex, so the secret is stored as a fixed prefix plus base64, and a value without the prefix is refused. The base64 is `nish/crypto/base64url`'s constant-time padded alphabet, through new byte-range forms this stage adds (encode into and decode into a caller's array, answering -1 rather than panicking), spec-first against `contracts/rfc4648-base64.json` with vector's `check` and `mutate` rerun. The whole `security -i` input line is built as a `u8[]` by `expose`, passed as `stdin`, and `secureZero`d after; the answer is decoded from `stdout` into an exact-size array handed to `secret()`, and `stdout` is `secureZero`d. The runtime grows `stdout` as the child writes, so a copy it outgrew is recorded as unreachable. Whether `security -i` echoes a command it reads is not checked yet: the `macos-keychain` test asserts the secret is absent from `stdout` and `stderr` of the add.
- **Exit status.** `security` exits with the low byte of the OSStatus. Only 44 (`errSecItemNotFound`) is "not found". Anything else (36 is a locked keychain over ssh) is `CRED_E_STORE`, so a caller never reads a locked store as empty.
- **Tests** run in the `macos-keychain` CI job WP75 S2 adds (the main `test` job is ubuntu only; whichever stage lands first adds the job, scoped by `scripts/ci-scope.mjs` with a per-command test in `node tests/run.js ci-scope`), against a throwaway keychain made with `security create-keychain`: round trip, names with quotes and backslashes, an overlong line refused, a locked keychain answered `CRED_E_STORE`, and the argv the module builds is only `/usr/bin/security -i`. This check runs only on macOS, so the stage is confirmed by a green `macos-keychain` job, not by a run in a Linux container.
- **As merged by S1 (#3632).** `std/credential.ts` has `CRED_BACKEND_FILE` alone, and its constructor answers `CRED_E_STORE` for any other backend. The index has one `file <hex account>` line per account and `parseIndex` refuses any other word, so this stage adds a `keychain` word beside it: a file with only `file` lines still reads as it did. A Keychain account is written under the same lock and has an index line, so `accounts()` lists it, and it has no account file. `CRED_BACKEND_KEYCHAIN` off macOS keeps answering `CRED_E_STORE`. A secret too long for the command line is `CRED_E_STORE` with a `detail()` that says so, before anything is started.
- **What the new capability changes.** The module now starts a process, so `expected.caps.json` of both `std_credential` cases can gain `process.spawn`, and the record's "A secret is never in an argument list. The module starts no process" is no longer true as written: it is replaced by the argv property and the check that pins it. `docs/security/runtime.md`'s RT-31 is about a program handing a secret to a child; the new open finding on `stdout`'s growth copies cites it.
- **The CI lane.** `macos-keychain` mirrors `sha256-macos`: a `scope` output, a `LANES` entry with `pullRequests: false` and `pullRequestPaths` naming `std/credential.ts`, `std/crypto/base64url.ts`, `runtime/runtime-os.c` (the spawn builtins), and the check's own fixtures, a row in `docs/wp10-ci.md`'s lane table, the header comment and the `ci-gate` needs list. Because this stage changes a listed path, the job runs on its pull request, and the stage is confirmed by that run. The job runs one `tests/run.js` section, so S3 extends the section without editing the workflow. The section says it was skipped, and why, on any other platform.
- **Collisions.** WP83 S1 ([#2147](https://github.com/amritk/nish/issues/2147)) also edits `std/crypto/base64url.ts` and `bench/instructions.json`, and [#1853](https://github.com/amritk/nish/issues/1853) covers `std/crypto`. WP83 S1 has merged since and added no range forms (read on 2026-12-23), so this stage writes them.

## WP77 S3 — the Linux Secret Service backend through secret-tool, and the auto backend

**Owns:** `std/credential.ts`, `tests/link/std_credential*/**`, `docs/security/credential.md`, `docs/guide/using-nish/credentials.md`

- **The index.** A third word, `secret-service`, joins `file` and `keychain`. Under `AUTO`, a `set` that moves an account from one backend to another removes the old copy, or answers `CRED_E_STORE` and leaves an index line that names a copy that exists.
- **Commands.** `secret-tool store --label=<service> -- service <service> account <account>` with the secret on stdin, and `lookup`, `search` and `clear`, each with `-- service <service> account <account>`. Tried on libsecret 0.21.4 with gnome-keyring under `dbus-run-session`:
  - Without `--`, an account that starts with `-` is read as an option (exit 2). With it, the round trip works.
  - `store` keeps the first 8,192 bytes of a longer secret, says "password is too long" on stderr and **exits 0**. So the store refuses to start `store` when the prefix and base64 come to more than 8,191 bytes: `CRED_E_STORE`, or the file under `AUTO`. The exit status can never stand in for this check.
  - A NUL and a trailing newline did come back whole from this version. S2's prefix and base64 are used all the same: they tell an item this store wrote from another, and a value cut short from a whole one.
  - An account that is not UTF-8 is refused with exit 2, and argv cannot carry a NUL. A control character is refused before anything starts, as for the Keychain.
- **Missing, locked or no service.** `lookup` and `clear` exit 1 for all three. After either one fails, `secret-tool search -- service … account …` (without `--unlock`) tells them apart: a status other than 0 is no service, 0 with nothing on stdout is no such item, and 0 with output is an item that is there but could not be read or removed, which is `CRED_E_STORE`. The nonce search this plan named first would have answered "not found" for a locked item, and a `delete` would have dropped its line. For an unlocked item `search` prints the secret on stdout, so both of its streams are zeroed like `lookup`'s.
- **A run that did not finish** (stopped at the deadline, or ended by a signal) may have stored the item. As in S2, it is `CRED_E_STORE` with the index line kept, and `AUTO` does not fall back over it. The deadline allows for a person answering an unlock prompt.
- **A line with nothing behind it (#3976, item 1).** A `set` that finds the account under another backend asks that backend first. When it answers that it holds nothing, the line is replaced and the `set` goes on. When it holds a secret, or cannot be asked (a Keychain line on Linux, a locked item), an explicit backend still answers `CRED_E_STORE`.
- **Lookup.** `secret-tool` is resolved on absolute PATH entries only; a relative entry (`.`, `node_modules/.bin`) is skipped, because it would run whatever the working directory holds. No PATH means no helper.
- **AUTO.** It tries the OS store for the platform and falls back to the file when the helper is missing or a write fails. When the OS store already holds the account's old secret, falling back also means removing that copy first; if it cannot be removed, the answer is `CRED_E_STORE` and the old secret stays the one stored. The record says that `AUTO` can put a secret in a plain file, and the store says which backend holds an account. It records the holding backend in the index, and `get` and `delete` ask that backend. A delete whose clear fails but whose follow-up lookup finds nothing drops the entry and warns; one whose lookup still finds the secret is refused.
- **Tests** in `tests/suite/link.js` put a stub `secret-tool`, built by the test, ahead on PATH. Behaviour is proved by the stub's recorded calls and exit status, never by message text, because CI's runners are not this container (`.claude/testing.md` → "Checks that spawn a process"). Cases: store and lookup, the secret absent from the stub's argv, a relative PATH entry ignored, a missing service falling back to the file under `AUTO`, a secret at the 8,191 byte limit and one over it, a locked item (search prints, lookup fails) that is neither "not found" nor dropped by `delete`, an account that starts with `-`, a move between backends each way, and a stale line of each kind.
- **Against a real service.** A section of its own runs the same round trips against `gnome-keyring-daemon` under `dbus-run-session`, with a home and a runtime directory it makes and removes. It skips, by name, where `secret-tool`, `gnome-keyring-daemon` or `dbus-run-session` is missing, which CI's runners are expected to be, so the PR body and the record say which checks ran against a real service, where, and which ran against the stand-in only. No workflow file changes in this stage.
  In a cloud container `apt-get install -y libsecret-tools gnome-keyring dbus` supplies all three, and this ran there: `env HOME=<new dir> XDG_RUNTIME_DIR=<new 0700 dir> dbus-run-session -- bash <script>`, the script opening with `echo -n pw | gnome-keyring-daemon --unlock --components=secrets`. `secret-tool lock --collection=login` then gives the locked case. Stop the daemon the section started by its own process id.
- **Decided.** The new checks go in a section named `credential-secret-service`, beside `credential-keychain`. "No Secret Service" is every way the helper can fail before it stores anything: not on PATH, no bus, no service on the bus.

## Acceptance criteria

Derived from this plan and the owner's answers on #2082, and checked on `main` once the stages have merged.

1. A small program that sets a secret of bytes including 0, 10 and 200 and reads it back in a second process gets the same bytes, and the store's directory reads 0700 and each file in it 0600.
2. With the store directory replaced by a symlink, or made group-readable, `get` and `set` both answer an error code and the link's target is unchanged.
3. Ten processes that each add a different account at once, retrying on `CRED_E_LOCKED`, leave a store that lists all ten.
4. After a process is killed while it holds the lock, `set` keeps answering `CRED_E_LOCKED` with an age in `detail()` however old the lock is, and succeeds after `breakLock()`.
5. A truncated or random-byte index makes every call answer a code, and the program exits normally.
6. No secret appears in a helper's argv: a stub `secret-tool` records its command line, and `security` is only ever started as `/usr/bin/security -i`, shown by the code and the macOS check.
7. On macOS a round trip through a throwaway keychain passes, and a locked keychain answers `CRED_E_STORE`, not `CRED_E_NOT_FOUND`.
8. On Linux with no Secret Service, `CRED_BACKEND_AUTO` stores to the file, and `get` and `delete` then act on that copy.
9. A reader of `docs/guide/using-nish/credentials.md` can copy its example, compile it with no flag and store a credential.
10. `docs/security/credential.md` names a check for each property it states, and lists what no wipe reaches as open.

## Out of scope

- Windows Credential Manager (WP79).
- OAuth flows, token refresh and revocation: a caller's job, built on this store.
- Encrypting the file backend at rest with a passphrase.
- Enumerating Keychain or Secret Service items the store did not write.

## Tests

| Stage | Cases | Mirror |
| --- | --- | --- |
| S1 | round trip, modes, symlinks refused, corrupt index, overlong account, leftover `.tmp`, held and broken lock, racing writers, caps report | the `tests/link/std_*` programs with `expected.caps.json` |
| S2 | throwaway keychain in the `macos-keychain` job; quoting; line cap; locked keychain | the `sha256-macos` job in `.github/workflows/ci.yml` |
| S3 | stub `secret-tool` ahead on PATH; argv free of the secret; fallback | the spawn checks in `tests/run.js` |

## Verification

Per stage, its `verification:` line, plus CLAUDE.md's definition of done: `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node scripts/gen-reference.mjs --check`, `node scripts/security-scope.mjs`, the goldens regenerated with `node tests/self/goldens.js --update` for any `std/` change, and every CI test shard green on the PR head.
