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
    verification: node tests/run.js std_credential && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 2082
    labels: [needs-decision]
    todos:
      - id: s1-api
        content: Add std/credential.ts with CredentialStore (get, set, delete, accounts) and the CRED_BACKEND and CRED_E codes, registered in src/checker/std-modules.ts stdModuleNames; it compiles under the default --deny-panics, so no input (a corrupt file, a helper's output) reaches a panic — see WP77 S1
        status: pending
      - id: s1-location
        content: Place the store under XDG_CONFIG_HOME or HOME/.config on Linux and HOME/Library/Application Support on macOS, refusing a relative or unset base with a code, and refusing an existing directory that lstatOwnerModeSync shows is a link, not owned by geteuid() or open to group or other — see WP77 S1
        status: pending
      - id: s1-atomic
        content: Write each file as bytes, never through a string — createFileSync(tmp, "", 0o600) then writeFileSync(tmp, bytes), which keeps the 0600 mode, then renameSync over the target — inside a 0o700 directory made by mkdirSyncMode; the plain bytes come out of expose as the declassified copy and are secureZero'd once written — see WP77 S1
        status: pending
      - id: s1-format
        content: Apply the file-format decision (option 1 by default — one 0600 file of raw secret bytes per account, named by the account's hex, read with readBytesSync and wrapped by secret() with no copy) — see WP77 S1, Decision needed — the file format
        status: pending
      - id: s1-lock
        content: Serialise every rewrite with a lock file taken by createFileSync (Err(17) when held) and stamped with a per-acquisition token from crypto.getRandomValues, releasing only a lock still carrying the token; apply the stale-lock decision (option 1 by default — no time-based reclaim) — see WP77 S1, Decision needed — reclaiming a stale lock
        status: pending
      - id: s1-tests
        content: Add tests/link/std_credential (round trip, modes read back by lstatOwnerModeSync, a symlinked store or directory refused, a foreign or group-open directory refused, a missing account, a corrupt or truncated store answered CRED_E_STORE, racing writers through spawned copies) with its expected.caps.json, each case run once with its guard removed to see it fail — see WP77 S1
        status: pending
      - id: s1-scope
        content: Add std/credential.ts to the surface scripts/security-scope.mjs walks (it reads std/net, std/crypto, runtime and the listed host files, not std/credential.ts), so a missing record fails — see WP77 S1
        status: pending
      - id: s1-record
        content: Write docs/security/credential.md with its README row — each never, only and none it states citing the check that fails without its guard, and what no wipe reaches (string copies, buffers the runtime outgrew, the file on disk, the page cache) under open findings — plus a guide page docs/guide/using-nish/credentials.md routed in scalar.config.json, and std/README.md and standard-library.md rows — see WP77 S1
        status: pending
  - id: s2-macos-keychain
    title: WP77 S2 — the macOS Keychain backend through /usr/bin/security -i
    goal: On macOS the store keeps secrets in the login Keychain by sending security's interactive commands on stdin, so no secret reaches argv, and it tells a missing item from a locked or unreachable Keychain by exit status.
    verification: node tests/run.js std_credential && node tests/run.js spec && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 2083
    todos:
      - id: s2-base64
        content: Add panic-free, allocation-free constant-time byte-range forms to std/crypto/base64url.ts (encode into and decode into a caller's array, answering -1 on a bad range or text, as nish/base64's base64EncodeInto does), because base64StdPadEncodeInto and base64StdPadDecodedLength reach panic sites a --deny-panics caller cannot prove away and base64StdPadDecode takes a string; spec-first, rerunning vector check and mutate on contracts/rfc4648-base64.json — never nish/base64, which is not constant time — see WP77 S2
        status: pending
      - id: s2-commands
        content: Send add-generic-password with -U, find-generic-password with -w and delete-generic-password to /usr/bin/security -i through spawnPipedWithin, never by bare name — see WP77 S2
        status: pending
      - id: s2-quoting
        content: Quote for security's line parser (double quotes, backslash escapes for backslash and quote), refuse control characters in service and account, and cap the line below the 4096-byte buffer — see WP77 S2
        status: pending
      - id: s2-encoding
        content: Store the secret base64-encoded behind a prefix so find-generic-password never answers it as hex, and read exit 44 alone as not found; build the stdin command as a u8[] (never a string) inside expose, decode the answer into an exact-size array the caller wraps with secret(), and secureZero the stdin and stdout arrays — see WP77 S2
        status: pending
      - id: s2-tests
        content: Add a check in the macos-keychain CI job (WP75 S2 adds it, or this stage does if it lands first) against a throwaway keychain named by path, covering round trip, quotes and backslashes, an overlong line and a locked keychain — see WP77 S2
        status: pending
  - id: s3-secret-service
    title: WP77 S3 — the Linux Secret Service backend through secret-tool, and the auto backend
    goal: On Linux the store keeps secrets through secret-tool found on an absolute PATH entry with the secret on stdin, and the auto backend falls back to the file backend when no Secret Service answers, recording which backend holds each account.
    verification: node tests/run.js std_credential && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 2084
    todos:
      - id: s3-secret-tool
        content: Run secret-tool store, lookup and clear with the secret on stdin, base64-encoded behind the same prefix as S2 so a binary secret or a trailing newline survives, resolving secret-tool on absolute PATH entries only and finding nothing when PATH is unset — see WP77 S3
        status: pending
      - id: s3-auto
        content: Add CRED_BACKEND_AUTO that tries the OS store and falls back to the file on a failed write, and record the holding backend in the file's index so get and delete ask the right one — see WP77 S3
        status: pending
      - id: s3-tests
        content: Add tests/run.js checks with a stub secret-tool placed ahead on PATH, proving behaviour by the stub's exit status, plus a relative PATH entry ignored — see WP77 S3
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
| `readBytesSync(path)` (`Result<u8[], i32>`) | 1262 | fs.read |
| `lstatOwnerModeSync(path)`, `geteuid()` | 959, 969 | fs.read, env |
| `spawnPiped(argv, stdin, stdout, stderr)`, `spawnPipedWithin(…, timeoutMs)` (the runtime grows `stdout` and `stderr`) | 1574, 1605 | process.spawn |
| `getenv` | 1797 | env |
| `secureZero(bytes)` | 933 | none |

Each answers a `Result` with a positive errno, or a status for the spawns; none panics. The plan once named `writeFileSyncMode` and `createFileExclusiveSync` with negative codes; those are the mode form of `writeFileSync` and `createFileSync` now.

No `std/` module combines them, so every CLI that signs in writes its own store: where it lives, its modes, an atomic rewrite, a lock, and how to talk to the OS keyring without leaking the secret into a process list. A generated API CLI (`login`/`logout`) needs exactly this.

S2 and S3 need S1's API. They are independent of each other.

## Approach

- **One API, three backends.** `CredentialStore(service, backend)` with `CRED_BACKEND_FILE`, `CRED_BACKEND_KEYCHAIN` (macOS), `CRED_BACKEND_SECRET_SERVICE` (Linux) and, from S3, `CRED_BACKEND_AUTO`.
- **Secrets are `Secret` values** (`nish:secret`): `get` answers `Secret<u8[]> | null` and `set` takes one, and every buffer that held the plain value is wiped before return. What a wipe cannot reach (the child process's copy, the file on disk, the page cache, an array the runtime outgrew) is recorded under the record's open findings, not as a bound.
- **I/O happens outside `expose`.** The function `expose` or `exposeWith` runs may reach no I/O, clock, entropy or C (a probe of `exposeWith` calling `createFileSync` is refused: "the function `exposeWith` runs may reach no I/O, no clock, no entropy, no C ..."). So `set` uses `expose` only to build the bytes to write or send (a copy, or its encoding) as a plain `u8[]` sized exactly once; that return is the one declassification point, and the caller `secureZero`s it as soon as the write or spawn returns. `get` reads into a plain `u8[]` and hands it to `secret()` with no copy.
- **The plain value never passes through a string.** A string cannot be wiped, so the mode form of `writeFileSync` (string only), `readFileSync`, `std/json` and string concatenation never carry a secret or its encoding. Files are written with the bytes form after `createFileSync` sets the mode, read with `readBytesSync`, and a helper's stdin is a `u8[]`.
- **No panic on untrusted bytes.** The module compiles under the default `--deny-panics`, so a corrupt file or a helper's odd output answers `CRED_E_STORE`, never a panic; `nish/crypto/base64url`'s `base64StdPadEncodeInto` and `base64StdPadDecodedLength` reach panic sites (`std/crypto/base64url.ts:332`, `:385`) a caller cannot prove away, so S2 adds panic-free forms.
- **Secrets never go in argv.** A process's command line is readable by other processes, so every helper takes the secret on stdin. `security -i` qualifies because the secret travels inside the command it reads on stdin.
- **Helpers by absolute path.** `/usr/bin/security` on macOS (SIP keeps it there, and a user-writable PATH entry could shadow it). `secret-tool` is looked up on absolute PATH entries only, and an unset PATH finds nothing: the lookup fails closed.
- **The real operation decides fallback, not a probe.** A failed OS-store write falls back to the file under `AUTO`; a read that finds nothing is "not found". The holding backend is recorded per account so `delete` never reports success over a live secret.

## WP77 S1 — nish/credential's API and its file backend, with its security record

```ts
export const CRED_OK: i32 = 0
export const CRED_E_NOT_FOUND: i32 = -1
export const CRED_E_LOCKED: i32 = -2        // the lock is held and not stale
export const CRED_E_STORE: i32 = -3         // the store or helper failed; see detail()
export const CRED_E_LOCATION: i32 = -4      // no usable base directory
export class CredentialStore {
  constructor(service: string, backend: i32)
  get(account: string): Secret<u8[]> | null  // null with code() CRED_E_NOT_FOUND or an error
  set(account: string, secret: Secret<u8[]>): i32
  delete(account: string): i32
  accounts(): string[]                       // from the file's index
  code(): i32
  detail(): string
}
```

- **Location.** Linux: `$XDG_CONFIG_HOME/<service>/` when it is absolute, else `$HOME/.config/<service>/`. macOS: `$HOME/Library/Application Support/<service>/`. A relative or unset base is `CRED_E_LOCATION`. `service` is refused if it holds `/`, `..`, NUL or a control character.
- **Directory.** Made `0o700` with `mkdirSyncMode`. When it is already there (`Err(17)`), `lstatOwnerModeSync` must show a directory, not a link, owned by `geteuid()` with no group or other bits; anything else is `CRED_E_STORE`, never a silent use of someone else's directory.
- **File.** Per the decision below. Every write is `createFileSync(<name>.<token>.tmp, "", 0o600)`, then `writeFileSync(tmp, bytes)` (the bytes form keeps the 0600 mode; checked with a probe on the 0.73.0 seed, which read back 0o600 and the bytes 0, 200, 65), then `renameSync` over the target. The bytes are the plain copy `expose` returned, `secureZero`d after the write whether it succeeded or not.
- **Lock.** `credentials.lock` taken with `createFileSync` (`Err(17)` when held), holding a random token from `crypto.getRandomValues` and the time. Release unlinks only a lock still holding this acquisition's token. The lock is held across the helper call and the index write together. What happens to a lock left by a killed process is the decision below.
- **Tests.** `tests/link/std_credential`: round trip, modes 0600/0700 read back with `lstatOwnerModeSync`, a symlink at the store or the directory refused (`Err(40)` from the write, or the `lstat` check), a group-open directory refused, a missing account, a corrupt or truncated store answered `CRED_E_STORE`, and racing writers (several spawned copies each adding an account; every account survives). Each case is run once with its guard removed and seen to fail before it is cited. The capability report is pinned in `expected.caps.json`.
- **Record and docs.** `docs/security/credential.md`: scope `std/credential.ts`; each "never", "only" and "none" it states (the modes, the symlink and foreign-directory refusals, the secret absent from argv, the lock) cites the check that fails without its guard; what a wipe cannot reach goes under open findings. Its row goes in [`docs/security/README.md`](../../docs/security/README.md). `node scripts/security-scope.mjs` walks `std/net/**`, `std/crypto/*.ts`, `runtime/*.c` and a hand-listed set of host files, so `std/credential.ts` is added to that surface in the same PR (it reads other processes' output, which the attacker-facing rule in CLAUDE.md covers). A new guide page `docs/guide/using-nish/credentials.md` with its route in `scalar.config.json`, and rows in [`std/README.md`](../../std/README.md) and [`standard-library.md`](../../docs/guide/using-nish/standard-library.md).

### Decision needed — the file format
The plan once said `credentials.json` with a base64 secret per account. Reading that through `readFileSync` and `std/json` puts every secret in strings no wipe reaches, and the panic-free byte decoder it needs does not exist yet.

1. **One 0600 file per account holding the raw secret bytes, named by the hex of the account, plus a small index file of account names and backends with no secret in it (Recommended).** `get` is `readBytesSync` and `secret()` with no copy and no decoder; `set` writes `expose`'s copy; a corrupt index cannot reach a secret. It is the smallest code with the fewest unwipable copies.
2. One `credentials.json` read with `readBytesSync` and parsed byte by byte, each secret decoded by S2's panic-free constant-time decoder into an exact-size array. One file to back up, but a hand-written parser over untrusted bytes, and S1 then waits on S2's base64 work.

If this is skipped, the stage takes option 1.

### Decision needed — reclaiming a stale lock
A lock reclaimed by age has a race: two writers both find it stale, A unlinks it and takes a fresh one, then B unlinks A's fresh lock and takes its own, and both write. There is no `flock` or process-id builtin to make reclaim safe.

1. **No time-based reclaim: a held lock answers `CRED_E_LOCKED`, `detail()` gives its age, and an explicit `breakLock()` removes it when the caller (or its user) decides the holder is gone (Recommended).** No silent race, and the record states no lock property it cannot test.
2. Reclaim a lock older than a fixed bound, and record the double-reclaim race as an open finding in `docs/security/credential.md`.

If this is skipped, the stage takes option 1.

## WP77 S2 — the macOS Keychain backend through /usr/bin/security -i

- **Commands.** `add-generic-password -U -s <service> -a <account> -w <value>`, `find-generic-password -s … -a … -w` and `delete-generic-password -s … -a …`, sent on stdin to `/usr/bin/security -i` through `spawnPipedWithin` with a timeout. A test-only keychain path can be passed as the commands' last argument.
- **Quoting.** `security -i`'s line parser (`split_line` in Apple's `SecurityTool`) is not a shell: inside double quotes only a backslash escapes, and the closing quote ends the argument. So wrap each argument in `"`, escape `\` and `"`, and refuse CR, LF, NUL and other control characters in service and account. The parser reads each line into a 4096-byte buffer and runs whatever overflows as the next command, so cap the line well below that; under `AUTO` an oversized secret goes to the file.
- **Encoding.** `find-generic-password -w` prints a value with any non-printable byte as bare hex, so the secret is stored as a fixed prefix plus base64, and a value without the prefix is refused. The base64 is `nish/crypto/base64url`'s constant-time padded alphabet, through new byte-range forms this stage adds (encode into and decode into a caller's array, answering -1 rather than panicking), spec-first against `contracts/rfc4648-base64.json` with vector's `check` and `mutate` rerun. The whole `security -i` input line is built as a `u8[]` by `expose`, passed as `stdin`, and `secureZero`d after; the answer is decoded from `stdout` into an exact-size array handed to `secret()`, and `stdout` is `secureZero`d. The runtime grows `stdout` as the child writes, so a copy it outgrew is recorded as unreachable. Whether `security -i` echoes a command it reads is not checked yet: the `macos-keychain` test asserts the secret is absent from `stdout` and `stderr` of the add.
- **Exit status.** `security` exits with the low byte of the OSStatus. Only 44 (`errSecItemNotFound`) is "not found". Anything else (36 is a locked keychain over ssh) is `CRED_E_STORE`, so a caller never reads a locked store as empty.
- **Tests** run in the `macos-keychain` CI job WP75 S2 adds (the main `test` job is ubuntu only; whichever stage lands first adds the job, scoped by `scripts/ci-scope.mjs` with a per-command test in `node tests/run.js ci-scope`), against a throwaway keychain made with `security create-keychain`: round trip, names with quotes and backslashes, an overlong line refused, and a locked keychain answered `CRED_E_STORE`.

## WP77 S3 — the Linux Secret Service backend through secret-tool, and the auto backend

- **Commands.** `secret-tool store --label=<service> service <service> account <account>` with the secret on stdin, base64-encoded behind S2's prefix so a NUL byte or trailing newline in a binary secret survives `secret-tool`'s text handling (not yet checked against `secret-tool` itself), `secret-tool lookup service … account …` and `secret-tool clear …`. `secret-tool lookup` exits 1 both for "not found" and for some failures, so a lookup that fails is followed by a check that the service answers at all (a `secret-tool search` on a nonce attribute) before it is read as not found.
- **Lookup.** `secret-tool` is resolved on absolute PATH entries only; a relative entry (`.`, `node_modules/.bin`) is skipped, because it would run whatever the working directory holds. No PATH means no helper.
- **AUTO.** It tries the OS store for the platform and falls back to the file when the helper is missing or a write fails. It records the holding backend in the index, and `get` and `delete` ask that backend. A delete whose clear fails but whose follow-up lookup finds nothing drops the entry and warns; one whose lookup still finds the secret is refused.
- **Tests** in `tests/run.js` put a stub `secret-tool`, built by the test, ahead on PATH. Behaviour is proved by the stub's recorded calls and exit status, never by message text, because CI's runners are not this container (`.claude/testing.md` → "Checks that spawn a process"). Cases: store and lookup, the secret absent from the stub's argv, a relative PATH entry ignored, a missing service falling back to the file under `AUTO`.

## Out of scope

- Windows Credential Manager (WP79).
- OAuth flows, token refresh and revocation: a caller's job, built on this store.
- Encrypting the file backend at rest with a passphrase.
- Enumerating Keychain or Secret Service items the store did not write.

## Tests

| Stage | Cases | Mirror |
| --- | --- | --- |
| S1 | round trip, modes, symlink refused, corrupt store, racing writers, caps report | the `tests/link/std_*` programs with `expected.caps.json` |
| S2 | throwaway keychain in the `macos-keychain` job; quoting; line cap; locked keychain | the `sha256-macos` job in `.github/workflows/ci.yml` |
| S3 | stub `secret-tool` ahead on PATH; argv free of the secret; fallback | the spawn checks in `tests/run.js` |

## Verification

Per stage, its `verification:` line, plus CLAUDE.md's definition of done: `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node scripts/gen-reference.mjs --check`, `node scripts/security-scope.mjs`, the goldens regenerated with `node tests/self/goldens.js --update` for any `std/` change, and every CI test shard green on the PR head.
