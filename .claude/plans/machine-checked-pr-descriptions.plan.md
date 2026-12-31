---
name: Machine-checked pull request descriptions
overview: A tool writes the factual part of a pull request description from checks that ran, and lists every changed line those checks did not cover, so a reviewer can read the description instead of the diff. It pins vector 0.9.0, puts claims proven for every input into CI, generates and checks the block, and runs the judge from main.
priority: 430
issue: 4562
stages:
  - id: prd-s1-vector-090
    title: PRDESC S1 — pin vector 0.9.0
    goal: .vector-version names 0.9.0, every contract extracts byte-identical under it, and vector prove answers PROVEN on this tree for vector's own four claims about nish.
    verification: "bash scripts/fetch-vector.sh && for x in specs/*.xml; do build/vector/dist/vector spec extract $x -o contracts/$(basename $x .xml).json --check || exit 1; done && for c in packet-number round-trip; do build/vector/dist/vector prove build/vector/tests/fixtures/prove/$c.ts --nish-root . || exit 1; done && node tests/run.js spec"
    issue: 4563
    todos:
      - id: prd-s1-bump
        content: Set .vector-version to 0.9.0 and extract every contract with --check — see PRDESC S1
        status: pending
      - id: prd-s1-tzif
        content: Regenerate contracts/rfc9636-tzif.json and test/spec/rfc9636-tzif.ts, whose one stale reason is already on main — see PRDESC S1
        status: pending
      - id: prd-s1-vspec-pointer
        content: Loosen the criterion of vector-spec-coverage.plan.md that says the pin reads 0.8.1 — see PRDESC S1
        status: pending
  - id: prd-s2-claims
    title: PRDESC S2 — claims proven for every input, in CI
    goal: Eight claim files hold 29 claims about 21 std/ functions, and CI fails when one is not PROVEN or when a broken copy of a claimed function goes unnoticed.
    verification: "node scripts/claims.mjs prove && node scripts/claims.mjs mutate --all && node scripts/claims.mjs exports origin/main && node --test 'tests/claims/*.test.mjs' && node tests/run.js ci"
    issue: 4564
    todos:
      - id: prd-s2-files
        content: Add claims/*.ts from the text in this plan and vector's two fixtures — see PRDESC S2, The claims
        status: pending
      - id: prd-s2-prove
        content: Write scripts/claims.mjs prove, which exits non-zero on any verdict but PROVEN — see PRDESC S2, The script
        status: pending
      - id: prd-s2-mutate
        content: Write scripts/claims.mjs mutate and claims/survivors.json, so every mutant of a claimed function is killed or listed with a reason — see PRDESC S2, The weak-claim check
        status: pending
      - id: prd-s2-exports
        content: Write scripts/claims.mjs exports, which runs vector spec exports over every contract whose module exists — see PRDESC S2, The script
        status: pending
      - id: prd-s2-job
        content: Add the claims job to ci.yml, its lane to scripts/ci-scope.mjs and its row to docs/wp10-ci.md — see PRDESC S2, The CI job
        status: pending
      - id: prd-s2-tests
        content: Test the script on a weak claim, a length-limited claim, a broken function and a stale survivor in tests/claims/claims.test.mjs — see PRDESC S2, Tests
        status: pending
      - id: prd-s2-docs
        content: Write claims/README.md and update contracts/README.md and .claude/orientation.md, which say which vector gates CI runs — see PRDESC S2
        status: pending
  - id: prd-s3-block
    title: PRDESC S3 — the generated description, checked by CI
    goal: One command writes the marked block into a pull request body, every changed line is in some section of it, and a workflow fails when the body's block is not what the checks give.
    verification: "node --test 'tests/claims/*.test.mjs' && node scripts/pr-block.mjs --base origin/main --intent 'try it' && npm run lint"
    issue: 4565
    todos:
      - id: prd-s3-generate
        content: Write scripts/pr-block.mjs, which prints the block for a base and a head — see PRDESC S3, The block
        status: pending
      - id: prd-s3-lines
        content: Classify every changed line, with NOT COVERED as the default — see PRDESC S3, Where a line goes
        status: pending
      - id: prd-s3-check
        content: Add pr-block.mjs --check, which reads a body file and names the first differing line — see PRDESC S3, The check
        status: pending
      - id: prd-s3-workflow
        content: Add .github/workflows/pr-description.yml on opened, edited, synchronize, reopened and ready_for_review — see PRDESC S3, The check
        status: pending
      - id: prd-s3-template
        content: Add the Intent line and the empty block to .github/PULL_REQUEST_TEMPLATE.md — see PRDESC S3
        status: pending
      - id: prd-s3-tests
        content: Test every section and the partition of changed lines on fixture repositories in tests/claims/pr-block.test.mjs — see PRDESC S3, Tests
        status: pending
  - id: prd-s4-judge
    title: PRDESC S4 — the judge is not changed by what it judges
    goal: The check runs main's copy of the generator and the vector pin, and a pull request that changes the judge, or a claim together with its function, says so at the top of its block or fails.
    verification: "node --test 'tests/claims/*.test.mjs' && node tests/fetch-seed.js && node scripts/security-scope.mjs && node docs/check-links.mjs"
    issue: 4566
    todos:
      - id: prd-s4-base-copy
        content: Run the generator, scripts/claims.mjs and the vector pin from main in pr-description.yml and in the local command — see PRDESC S4, Main's copy
        status: pending
      - id: prd-s4-top
        content: Print JUDGE CHANGED and CLAIM AND CODE CHANGED TOGETHER at the top of the block — see PRDESC S4, The top of the block
        status: pending
      - id: prd-s4-guard
        content: Add .github/workflows/pr-judge.yml and scripts/pr-judge.mjs, the small guard on pull_request_target — see PRDESC S4, The guard
        status: pending
      - id: prd-s4-exception
        content: Allow that one workflow by name in tests/fetch-seed.js and docs/security/supply-chain.md, and correct the comment in release-lock.yml — see PRDESC S4, The guard
        status: pending
      - id: prd-s4-cheats
        content: Add one test per way to cheat in tests/claims/cheats.test.mjs — see PRDESC S4, The cheats
        status: pending
      - id: prd-s4-agents
        content: Tell authors in CLAUDE.md and AGENTS.md to run the command, and make both checks a condition of merging — see PRDESC S4
        status: pending
---

# Machine-checked pull request descriptions

## Context

A reviewer of a nish pull request today reads either prose nobody checked or the whole diff. This plan adds a third thing: a block in the description, written by a tool from checks that ran, that also says which changed lines no check covered. Prose is copied under a heading that says it is not verified.

What is there now, checked on `main` at `05be4c57` (nish 0.77.0):

| | |
| --- | --- |
| [`.vector-version`](../../.vector-version) | `0.8.1`, which has no `prove` command |
| CI | never builds vector. `node tests/run.js spec` runs two gates without it: `stale` and `run` |
| `frozen`, `exports`, `mutate` | run by hand ([`contracts/README.md`](../../contracts/README.md)) |
| Required checks on `main` | `ci-gate` only. [`pr-title.yml`](../../.github/workflows/pr-title.yml) reports, but GitHub does not require it |
| Squash merges | take the commit messages, not the pull request body, so the block does not reach the release notes |

### Does `vector prove` work on today's tree?

Yes. vector 0.9.0 is built with nish 0.72.0. Run against this tree with `--nish-root .`, and again with `--nish build/nish`, it answers PROVEN for all four of vector's claims about `quicPacketNumberDecode` and `quicPacketNumberLength`, and the compiled functions agree with vector's model on 122 and 93 sampled inputs. S1 can go ahead with no change to vector.

### How many functions does it accept?

Measured by running `vector prove` on every exported function of `std/` whose signature could fit, with one throwaway claim each, `--max-length 4`, z3 held to 2 GB and 30 s:

| | functions |
| --- | --- |
| Exported, not generic, in the 257 modules of `std/` | 1,421 |
| With a signature a claim can call | 371 |
| **Accepted: z3 reached an answer** | **80** (5.6 % of 1,421) |
| UNSUPPORTED | 262 |
| Refused before the solver, or z3 ran out of memory | 28 |
| Killed | 1 (`skipJsonText` in `std/bytes.ts`) |

The 80 answers were about a throwaway claim, so they say the function can be read, not that anything about it is proven. Some of the 80 are copies of one function for several platforms, or stubs with a constant answer. The 1,421 leave out generic functions and modules such as `nish/region` and `nish/secret`.

The usual reasons for UNSUPPORTED: a write to something other than a local (60), a write to an array (57), an array or string access it does not model (35), a call to `readWord` (15). 27 of the 28 refusals have one cause: `std/array.ts` holds only generic templates, so `nish --emit-checked` leaves it out while `--emit-ast` prints it, and vector demands equal lists. Any module that reaches `nish/array` is blocked by it.

## What a proof rests on

The block prints this under PROVEN, and `claims/README.md` says it in full. A claim marked PROVEN is true for every input **if** all of these hold:

1. **The claim says what matters.** A claim proves its own wording and nothing else. The weak-claim check (S2) narrows this, and does not remove it.
2. **vector's model of nish is right.** vector turns the function into a formula. It also compiles the function and compares both on a few hundred inputs; that comparison is a sample.
3. **z3 is right** when it says no counterexample exists.
4. **nish and LLVM compile the function to what its source says.** The proof is about the source. When the pull request changes `src/`, the proof was also read through the compiler that pull request builds, and the block says so.

vector's own verdict alone decides it: only `PROVEN` counts. `BOUNDED` (true for arrays up to a length), a sampled property, a test vector and a passing test are never called proven, in the block, in the docs or in a commit message.

A claim can also hide a limit in its own words. `bytes.length > 16 ||` makes vector answer PROVEN for something shown only up to 16 bytes, and such a claim is not landed: the weak-claim check refuses it. A condition on a number, such as "the length is not negative", is part of what the claim says, and the block shows it.

## Approach

- **CI checks, it does not write.** The author runs one command that writes the block. A workflow with a read-only token regenerates it on every push and every edit of the description, as the title check does. What the author writes outside the block stays the author's, and the block's first line says so.
- **NOT COVERED informs.** Uncovered lines never fail a pull request. A missing, edited or outdated list does.
- **A line is listed under PROVEN only when breaking it breaks a claim.** What is proven is the claim, never the line. In the prototype the first claims about `httpFieldValueValid` were PROVEN and said nothing about its whitespace rule: 27 of 64 broken versions passed. So a line is listed there only when every small breakage of it that the tool tries makes a claim false, and the block says that this part is a test.
- **Results that vary stay out of the block.** No timings, no commit ids and no run links, so the same base and head always give the same text. z3 is held to a count of its own steps (`rlimit`), not to seconds, so a slow machine reaches the same verdict.
- **`exports` moves into CI now, `frozen` and `mutate` later.** `exports` over 50 contracts takes 0.6 s and refused none of 16 merged commits that changed `std/`. `frozen` refused 8 of 45, several of them pull requests that only added a spec, because it counts `scripts/rfc-specs.mjs`, `scripts/rfc-unspecified.txt`, plan files and `bench/instructions.json` as implementation. #4551 edited two of those. It waits for a change in vector. `mutate` can take hundreds of builds for one contract.
- **The four stages are a chain,** and each is a change worth having alone.

### CI time

| Stage | What it adds | Time |
| --- | --- | --- |
| S1 | nothing: CI does not build vector yet | 0 |
| S2 | the `claims` job, beside the shards | about 2 to 3 minutes of setup (measured on recent runs: checkout 5–16 s, Node 3–8 s, LLVM 7–16 s, seed 4–6 s, compiler 80–139 s), vector 88 s on a cache miss, proofs 12 s, `exports` 0.6 s, and 2 to 90 s of mutants for each claimed function that changed |
| S2, when `scripts/claims.mjs` or the vector pin changes, and outside pull requests | every mutant | 2,368 CPU-seconds measured, so about 10 minutes on four cores |
| S3 | the `pr-description` check, on each push and each edit | under a minute when no claim is involved; otherwise the S2 setup, vector, proofs and the changed functions' mutants again, about 5 to 7 minutes |
| S4 | the guard, and a second checkout in `pr-description` | about 20 s, and 5–16 s |

The proofs, `exports`, vector's build and the mutants were timed on a 4-core cloud session, and the setup steps on CI. The totals for S3 and S4 are sums of those parts: neither workflow exists to be timed. The shards take 818 to 1,434 s, so the `claims` job rarely makes a pull request wait longer. Each stage's pull request replaces its row with the time its own run took.

## PRDESC S1 — pin vector 0.9.0

**Owns:** `.vector-version`, `contracts/rfc9636-tzif.json`, `test/spec/rfc9636-tzif.ts`, `.claude/plans/vector-spec-coverage.plan.md`

Set `.vector-version` to `0.9.0`, run `bash scripts/fetch-vector.sh`, and extract every contract with `--check`.

Already run with 0.9.0 on `main` at `e52f07f4`: 51 of 52 contracts are byte-identical. The other is `rfc9636-tzif`, by one line: the reason for `std/temporal-tzif.ts` line 585. It is not caused by 0.9.0. [`contracts/rfc9636-tzif.survivors.json`](../../contracts/rfc9636-tzif.survivors.json) holds a newer reason than the contract extracted from it. It is the first half of [#4228](https://github.com/amritk/nish/issues/4228), whose other half asks CI to check for such drift. This stage does not do that, so its pull request names the issue and does not close it. Regenerate the contract, then its test, whose hash line moves with it:

```bash
build/vector/dist/vector spec extract specs/rfc9636-tzif.xml -o contracts/rfc9636-tzif.json
build/vector/dist/vector spec emit contracts/rfc9636-tzif.json -o test/spec/rfc9636-tzif.ts
```

Run the extraction from the repository's root with the vector in `build/vector`: from any other path every contract differs in its `$schema` line.

If a contract landed since then and differs, regenerate it the same way and list it in the pull request.

Then prove vector's four claims with `--nish-root .`. **If either file does not answer PROVEN, stop**: put the exact output and the change vector needs in the pull request, and do not work around it here.

`vector-spec-coverage.plan.md` says the pin reads `0.8.1` in its overview, its S0 record and its first acceptance criterion. Change the criterion to "names at least 0.8.1" and leave the record of S0 as it was. #4502 and #4551, which this plan was asked not to collide with, have both merged.

## PRDESC S2 — claims proven for every input, in CI

**Owns:** `claims/**`, `scripts/claims.mjs`, `tests/claims/claims.test.mjs`, `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`, `tests/suite/ci.js`, `docs/wp10-ci.md`, `biome.json`, `knip.json`, `contracts/README.md`, `.claude/orientation.md`

Starts after S1 merges: vector 0.8.1 has no `prove`.

### The claims

`claims/` sits beside `contracts/` and `specs/`, one file per area. All 29 below answered PROVEN on this tree with vector 0.9.0, with half the z3 budget CI gives them.

| File | Functions of `std/` | Claims | A wrong corner would |
| --- | --- | --- | --- |
| `quic-packet-number.ts` (vector's) | `quicPacketNumberDecode` | 3 | decrypt with the wrong packet number |
| `quic-packet-round-trip.ts` (vector's) | `quicPacketNumberLength`, `quicPacketNumberDecode` | 1 | send a number the receiver cannot recover |
| `quic-packet-length.ts` | `quicPacketNumberLength` | 1 | send too few bytes of the number |
| `quic-varint.ts` | `quicVarintSize`, `quicVarintLength`, `quicVarintRead` | 7 | read past the window, or misread a length |
| `http3-frame.ts` | `h3FrameHeaderSize`, `h3ReadIdPayload` | 2 | accept an id that does not fill its frame |
| `windows.ts` | `http2FrameHolds`, `tlsRecordWindowFits`, `tlsRecordLength` | 4 | accept a window outside the buffer |
| `sizes.ts` | `base64EncodedLength`, `deflateBound`, `fixedDeflateBound`, `compressBound`, `gzipFixedBound`, `zlibCheckHeader`, `websocketFrameSize`, `quicDatagramSize` | 8 | give a caller a buffer that is too small |
| `http1-bytes.ts` | `http1IsTokenByte`, `http1IsValueByte`, `http1IsOws` | 3 | let a control byte into a header |

The quic functions are the ones VSPEC S3's `rfc9000-quic-varint` contract tests on the RFC's rows. The claims add every other input and touch none of that stage's files.

Tried and left out:

| Function | Answer |
| --- | --- |
| `quicVarintPut`, `http2WriteHeader` and every other function that writes bytes | UNSUPPORTED: a write to an array |
| `quicVarintPush`, `hpackEncodeInteger` | UNSUPPORTED: a write to something other than a local |
| `hexValue`, `hexCodeValue` | UNSUPPORTED: an array or string access |
| `http2SettingError`, `tlsSuiteKeyLength`, `tls12SuiteIvLength` | UNSUPPORTED: a `switch` |
| `websocketIsUtf8` | UNSUPPORTED: a local of type `WsUtf8` |
| `quicStreamIsLocal`, `quicStreamIsUni` | refused: the module reaches `nish/array` |
| `httpFieldValueValid` | BOUNDED: it loops over the whole value, and vector shows it only up to 16 bytes |
| `skipJsonText`, `quicRecoveryCbrt` | out of memory |
| `h3` grease ids have the reserved form | UNKNOWN after 25 s |
| `deflateBound` grows with its input | UNKNOWN after 25 s, in two wordings |

vector stops z3 after 25 s a claim, which depends on the machine. `scripts/claims.mjs` therefore gives vector a z3 that also stops after 200,000,000 steps (`rlimit`, through `VECTOR_Z3`), and a claim lands only if it is PROVEN with 100,000,000. All 29 are, and the eight files take 12 s together. Claims take `u8[]`, not `readonly u8[]`, because the functions they call do.

The two vector files are `tests/fixtures/prove/packet-number.ts` and `round-trip.ts` of amritk/vector at v0.9.0, copied as they are. vector is this owner's and MIT; [`.claude/licensing.md`](../licensing.md) says whether they need a notice line. The other six, which pass `biome check`:

`claims/quic-packet-length.ts`:

```ts
import { QUIC_MAX_VARINT, quicPacketNumberLength } from "nish/net/quic-packet"

/** Whether `count` packets in flight fit a window centred on the next one, in `length` bytes. */
const spans = (count: i64, length: i32): boolean => count <= toI64(1) << toI64(length * 8 - 1)

/** It is the least of 1 to 4 bytes that spans the packets in flight, and 0 only when none does. */
export const packetLengthIsTheLeast = (full: i64, acked: i64): boolean => {
  const length = quicPacketNumberLength(full, acked)
  if (full < 0 || full > QUIC_MAX_VARINT || acked < -1 || full <= acked) {
    return length === 0
  }
  const count = full - acked
  if (length === 0) {
    return !spans(count, 4)
  }
  return length >= 1 && length <= 4 && spans(count, length) && (length === 1 || !spans(count, length - 1))
}
```

`claims/quic-varint.ts`:

```ts
import { QUIC_MAX_VARINT, quicVarintLength, quicVarintRead, quicVarintSize } from "nish/net/quic-packet"

/** Whether `value` fits a varint of `size` bytes, two bits of which are the length. */
const fits = (value: i64, size: i32): boolean => value >= 0 && value < toI64(1) << toI64(size * 8 - 2)

/** The length a varint's first byte announces (RFC 9000, Section 16). */
const announced = (first: i32): i32 => {
  if (first < 64) {
    return 1
  }
  if (first < 128) {
    return 2
  }
  return first < 192 ? 4 : 8
}

/** Four bytes of `bytes` from `at`, big-endian. */
const word = (bytes: u8[], at: i32): i64 =>
  toI64(bytes[at]) * 16777216 +
  toI64(bytes[at + 1]) * 65536 +
  toI64(bytes[at + 2]) * 256 +
  toI64(bytes[at + 3])

/** The size is the least of 1, 2, 4 and 8 bytes that holds the value, or 0 for one no varint holds. */
export const sizeIsTheLeast = (value: i64): boolean => {
  const size = quicVarintSize(value)
  if (value < 0 || value > QUIC_MAX_VARINT) {
    return size === 0
  }
  if (size !== 1 && size !== 2 && size !== 4 && size !== 8) {
    return false
  }
  return fits(value, size) && (size === 1 || !fits(value, size / 2))
}

/** The length is the one the first byte announces, or 0 outside the array. */
export const lengthIsThePrefix = (bytes: u8[], at: i32): boolean => {
  const length = quicVarintLength(bytes, at)
  if (at < 0 || at >= toI32(bytes.length)) {
    return length === 0
  }
  return length === announced(toI32(bytes[at]))
}

/** It answers -1 exactly when the varint is not whole inside the window. */
export const readRefusesOnlyWhatDoesNotFit = (bytes: u8[], at: i32, end: i32): boolean => {
  const fitsWindow =
    at >= 0 &&
    at < toI32(bytes.length) &&
    end <= toI32(bytes.length) &&
    toI64(at) + toI64(quicVarintLength(bytes, at)) <= toI64(end)
  return (quicVarintRead(bytes, at, end) === -1) === !fitsWindow
}

/** Whether a varint of `size` bytes is whole in the window, and its first byte is `low` up to `low + 63`. */
const isWhole = (bytes: u8[], at: i32, end: i32, size: i32, low: i32): boolean => {
  if (at < 0 || at > 2147483639 || end > toI32(bytes.length) || at + size > end) {
    return false
  }
  const first = toI32(bytes[at])
  return first >= low && first < low + 64
}

/** One byte reads as itself. */
export const readsOneByte = (bytes: u8[], at: i32, end: i32): boolean =>
  !isWhole(bytes, at, end, 1, 0) || quicVarintRead(bytes, at, end) === toI64(bytes[at])

/** Two bytes read in network order, less the two length bits. */
export const readsTwoBytes = (bytes: u8[], at: i32, end: i32): boolean =>
  !isWhole(bytes, at, end, 2, 64) ||
  quicVarintRead(bytes, at, end) === (toI64(bytes[at]) - 64) * 256 + toI64(bytes[at + 1])

/** Four bytes read in network order, less the two length bits. */
export const readsFourBytes = (bytes: u8[], at: i32, end: i32): boolean =>
  !isWhole(bytes, at, end, 4, 128) || quicVarintRead(bytes, at, end) === word(bytes, at) - 2147483648

/** Eight bytes read in network order, less the two length bits. */
export const readsEightBytes = (bytes: u8[], at: i32, end: i32): boolean =>
  !isWhole(bytes, at, end, 8, 192) ||
  quicVarintRead(bytes, at, end) === (word(bytes, at) - 3221225472) * 4294967296 + word(bytes, at + 4)
```

`claims/http3-frame.ts`:

```ts
import { h3FrameHeaderSize, h3ReadIdPayload } from "nish/net/http3-frame"
import { quicVarintLength, quicVarintRead, quicVarintSize } from "nish/net/quic-packet"

export const headerIsTwoVarints = (type: i64, length: i64): boolean => {
  const a = quicVarintSize(type)
  const b = quicVarintSize(length)
  return h3FrameHeaderSize(type, length) === (a === 0 || b === 0 ? 0 : a + b)
}

export const idFillsItsPayload = (buf: u8[], off: i32, len: i32): boolean => {
  const id = h3ReadIdPayload(buf, off, len)
  if (off < 0 || len < 0 || toI64(off) + toI64(len) > toI64(toI32(buf.length))) {
    return id === -1
  }
  const whole = len > 0 && quicVarintLength(buf, off) === len
  return whole ? id === quicVarintRead(buf, off, off + len) && id >= 0 : id === -1
}
```

`claims/windows.ts`:

```ts
import { http2FrameHolds } from "nish/net/http2-frame"
import { tlsRecordLength, tlsRecordWindowFits } from "nish/net/tls/record"

export const http2WindowIsInside = (buf: u8[], off: i32, len: i64): boolean => {
  const size = toI64(toI32(buf.length))
  const inside = off >= 0 && len >= 0 && len <= size && toI64(off) + len <= size
  return http2FrameHolds(buf, off, len) === inside
}

export const tlsWindowIsInside = (length: i32, off: i32, len: i32): boolean =>
  tlsRecordWindowFits(length, off, len) ===
  (length >= 0 && off >= 0 && len >= 0 && toI64(off) + toI64(len) <= toI64(length))

export const tlsLengthIsTheHeaders = (buf: u8[], off: i32, avail: i32): boolean => {
  const size = tlsRecordLength(buf, off, avail)
  if (size <= 0) {
    return true
  }
  if (off < 0 || off > 1073741823 || avail < 5 || off + 5 > toI32(buf.length)) {
    return false
  }
  const type = toI32(buf[off])
  return (
    type >= 20 && type <= 23 && size === 5 + toI32(buf[off + 3]) * 256 + toI32(buf[off + 4]) && size <= 16645
  )
}

/** It answers 0 only when more bytes are needed, and refuses only a bad header or window. */
export const tlsLengthRefusesOnlyBadInput = (buf: u8[], off: i32, avail: i32): boolean => {
  const size = tlsRecordLength(buf, off, avail)
  if (
    off < 0 ||
    off > 1073741823 ||
    avail < 5 ||
    off + 5 > toI32(buf.length) ||
    toI64(off) + toI64(avail) > toI64(toI32(buf.length))
  ) {
    return true
  }
  const type = toI32(buf[off])
  const body = toI32(buf[off + 3]) * 256 + toI32(buf[off + 4])
  if (type < 20 || type > 23 || toI32(buf[off + 1]) !== 3 || body > 16640) {
    return true
  }
  return size === 5 + body
}
```

`claims/sizes.ts`:

```ts
import { base64EncodedLength } from "nish/base64"
import { compressBound, deflateBound, fixedDeflateBound } from "nish/compress/deflate"
import { gzipFixedBound } from "nish/compress/gzip"
import { zlibCheckHeader } from "nish/compress/zlib"
import { websocketFrameSize } from "nish/net/websocket"
import { quicDatagramSize } from "nish/net/quic-frame"

export const base64LengthIsTheLeast = (n: i32): boolean => {
  const size = toI64(base64EncodedLength(n))
  if (n < 0 || n > 1610612733) {
    return size === -1
  }
  return size % 4 === 0 && size * 3 >= toI64(n) * 4 && (size - 4) * 3 < toI64(n) * 4
}

/** It holds the input in stored blocks, and answers -1 only when its bound passes 2^31 - 1. */
export const deflateBoundHoldsStored = (n: i32): boolean => {
  const bound = toI64(deflateBound(n))
  if (n < 0) {
    return bound === 0
  }
  const size = toI64(n)
  if (bound === -1) {
    return size + (size / 65536 + size / 16384 + 2) * 5 + 8 > 2147483647
  }
  return bound >= size + (size / 65535 + 1) * 5 + 8
}

/** It holds a 3-bit header, nine bits a byte, the 7-bit end code and the writer's eight bytes of slack. */
export const fixedBoundHoldsEveryCode = (n: i32): boolean => {
  const bound = toI64(fixedDeflateBound(n))
  if (n < 0) {
    return bound === toI64(fixedDeflateBound(0))
  }
  const size = toI64(n)
  if (bound === -1) {
    return size + size / 8 + 16 > 2147483647
  }
  return bound >= (size * 9 + 17) / 8 + 8
}

export const compressBoundAddsTheWrapper = (n: i32): boolean => {
  const inner = toI64(deflateBound(n))
  const bound = toI64(compressBound(n))
  return inner === -1 || inner + 18 > 2147483647 ? bound === -1 : bound === inner + 18
}

export const gzipBoundAddsTheWrapper = (n: i32): boolean => {
  const inner = toI64(fixedDeflateBound(n))
  const bound = toI64(gzipFixedBound(n))
  return inner === -1 || inner + 18 > 2147483647 ? bound === -1 : bound === inner + 18
}

export const zlibHeaderIsRfc1950 = (cmf: integer<0, 255>, flg: integer<0, 255>): boolean => {
  const answer = zlibCheckHeader(cmf, flg)
  const good = cmf % 16 === 8 && cmf / 16 <= 7 && (cmf * 256 + flg) % 31 === 0
  return good ? (answer === 0) === ((flg / 32) % 2 === 0) : answer < 0
}

/** The header RFC 6455, Section 5.2 gives a payload of `len` bytes. */
const websocketHeader = (len: i32, masked: boolean): i64 => {
  const key: i64 = masked ? 4 : 0
  if (len < 126) {
    return key + 2
  }
  return len < 65536 ? key + 4 : key + 10
}

/** It is the header and the payload, and refuses only a length that is negative or past 2^31 - 15. */
export const websocketFrameIsRfc6455 = (len: i32, masked: boolean): boolean => {
  const size = toI64(websocketFrameSize(len, masked))
  if (len < 0 || len > 2147483633) {
    return size === -2
  }
  return size === toI64(len) + websocketHeader(len, masked)
}

/** The size of a varint that holds `value`, 0 or more. */
const varintSize = (value: i64): i64 => {
  if (value < 64) {
    return 1
  }
  if (value < 16384) {
    return 2
  }
  return value < 1073741824 ? 4 : 8
}

/** It is the type, the length and the payload, held at 2^31 - 1. */
export const datagramHoldsItsPayload = (length: i32): boolean => {
  if (length < 0) {
    return true
  }
  const want = 1 + varintSize(toI64(length)) + toI64(length)
  return toI64(quicDatagramSize(length)) === (want > 2147483647 ? 2147483647 : want)
}
```

`claims/http1-bytes.ts`:

```ts
import { http1IsOws, http1IsTokenByte, http1IsValueByte } from "nish/net/http1-codec"

const isAlnum = (c: i32): boolean => (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122)

/** RFC 9110 §5.6.2: "!" / "#" / "$" / "%" / "&" / "'" / "*" / "+" / "-" / "." / "^" / "_" / "`" / "|" / "~" / DIGIT / ALPHA. */
export const tokenBytesAreRfc9110 = (c: i32): boolean =>
  http1IsTokenByte(c) ===
  (isAlnum(c) ||
    c === 33 ||
    (c >= 35 && c <= 39) ||
    c === 42 ||
    c === 43 ||
    c === 45 ||
    c === 46 ||
    c === 94 ||
    c === 95 ||
    c === 96 ||
    c === 124 ||
    c === 126)

export const valueBytesHoldNoControl = (c: integer<0, 255>): boolean =>
  http1IsValueByte(c) === (c === 9 || (c >= 32 && c <= 126) || c >= 128)

export const owsIsSpaceOrTab = (c: i32): boolean => http1IsOws(c) === (c === 9 || c === 32)
```

### The script

`scripts/claims.mjs`, Node only, with `typescript` (already a dev dependency) to find declarations. It exports its functions, because S3 imports them. Every command takes `--root <tree>`, the tree whose `claims/`, `std/` and `build/nish` it reads, `.` by default: S4 runs one tree's script on another.

| Command | Does | Exit |
| --- | --- | --- |
| `prove [file…]` | runs `vector prove <file> --nish build/nish` on each file, as many at once as there are cores | 0 when every exported claim has a `PROVEN` line, 1 for any other verdict, 2 when a tool failed |
| `mutate --all`, `mutate --base <ref>`, `mutate --function <name>` | the weak-claim check | 0, 1 or 2 as above |
| `exports <ref>` | `vector spec exports <contracts> --base <ref> --nish-root .` over every contract whose module is in `std/`; `contracts/hex.json` is skipped by that rule, and printed as skipped | vector's own |

It reads the verdict lines and vector's exit status, and fails when they disagree. It compares the claims it saw with the exported functions of the file, so a claim vector dropped fails. A claim file may import only `nish/` modules, so everything a claim says is in one file. `build/nish` is this tree's compiler, which reads this tree's `std/`.

### The weak-claim check

A **covered function** is one a claim file imports by name. `mutate` makes one small change at a time inside a covered function, in a copy of the tree, and runs every claim file that imports the function:

- `<` and `<=`, `>` and `>=`, `===` and `!==`, `&&` and `||`, `+` and `-`, `<<` and `>>`, `&` and `|` swapped; `*` to `+`, `/` to `*`, `%` to `/`, `^` to `|`;
- each integer literal raised by one, and `true` and `false` swapped;
- each `!` and `~` dropped, each `if` condition negated, and the two arms of each `?:` swapped;
- for each `u8[]` parameter, a function that is right until the array is longer than 4,096 bytes and wrong after that.

The last one refuses a claim with a hidden length limit. It must cost some claim its PROVEN, and it can never be listed as a survivor. Tried on both kinds: for each of the five functions above that take bytes, claims that were PROVEN become BOUNDED, and the length-limited claims about `httpFieldValueValid` stay PROVEN and so fail.

| Result | Meaning |
| --- | --- |
| killed | some claim is REFUTED |
| survived | every claim is still PROVEN |
| undecided | no claim is REFUTED and one is BOUNDED, UNKNOWN or UNSUPPORTED. This is not evidence, except for the long-array mutant |
| does not compile | not counted |

It passes when every claim kills at least one mutant and every mutant that survived or was undecided is in `claims/survivors.json` with a reason. So what cannot land is a function whose claims, taken together, miss a breakage nobody has explained. A weak claim beside strong ones can: the check then prints that it catches nothing the others miss. That is reported and not refused, because the four `reads…Bytes` claims and two of vector's own are in that position and are worth reading. An entry names the function, the line's text, the change, which occurrence on the line, `survived` or `undecided`, and the reason, not a line number, so an edit elsewhere in the module does not break it. An entry that matches no mutant, or one that is now killed, fails. The script cannot judge whether a reason is right, so S3 shows every added or changed entry in the block.

`--base <ref>` runs the functions whose own text, claim file or survivor entries changed since `ref`, and `--all` runs every one. `--all` is what runs when `scripts/claims.mjs` or `.vector-version` changed.

Measured with a prototype on the claims above, without the long-array mutant, which every function that takes bytes passes:

| Function | Mutants | Survived | Undecided |
| --- | --- | --- | --- |
| `quicPacketNumberDecode` | 46 | 4 | 0 |
| `quicPacketNumberLength` | 25 | 0 | 0 |
| `quicVarintSize`, `quicVarintLength`, `quicVarintRead` | 57 | 1 | 0 |
| `h3FrameHeaderSize`, `h3ReadIdPayload` | 30 | 8 | 1 |
| `http2FrameHolds`, `tlsRecordWindowFits` | 19 | 0 | 0 |
| `tlsRecordLength` | 33 | 2 | 4 |
| the eight functions of `sizes.ts` | 96, 2 of which do not compile | 5 | 0 |
| `http1IsTokenByte`, `http1IsValueByte`, `http1IsOws` | 34 | 6 | 0 |

That leaves 26 survivors and 5 undecided to write reasons for. Those looked at change a guard that nish's own bounds prover needs and no input reaches, such as `off + 4 >= buf.length` after the window was checked, or a limit where both sides give the same answer. S2 checks each one. Strengthen a claim first, and list a survivor only when no claim can tell it apart.

### The CI job

A job of its own, `claims`, in `ci.yml`: `quick` already takes 372 to 457 s of its 8 minutes. It needs only `scope`, and copies the setup steps of the `runner` job. Then:

1. `bash scripts/fetch-vector.sh`, with `build/vector` cached under `.vector-version` and `scripts/fetch-vector.sh`;
2. `node --test 'tests/claims/*.test.mjs'`;
3. `node scripts/claims.mjs prove`;
4. on a pull request, `node scripts/claims.mjs exports <merge base>`;
5. on a pull request, `node scripts/claims.mjs mutate --base <merge base>`, or `--all` under the rule above.

`ci.yml` also runs for the merge queue, the Release PR and a release tag, where there is no merge base. There the job runs `prove` and `mutate --all`, and skips `exports`, which judges a change.

The checkout needs enough history for the merge base; `nish-cmp` in the same file shows how that job gets it. Timeout: 25 minutes. Add the job to `ci-gate`'s `needs`, so a failure blocks a merge.

In `scripts/ci-scope.mjs`:

- a `claims` lane that reads the compiler's paths, `claims/**`, `tests/claims/**`, `contracts/**` and `.vector-version`. `INERT` lists the last two, so this lane filters them out of its own `inert`. Its `control` names `.github/workflows/ci.yml` and `.github/workflows/pr-*.yml`: without that, a change to only those workflows turns no lane on, and S4's test of them would not run;
- `claims/**` in `INERT` for every other lane, `tests/claims/**` in `RUN_JS_UNREAD` (the lanes that read `tests/**` read it otherwise), and a rule that neither starts a test shard. Without it a file no section names runs the whole suite. A row in `node tests/run.js ci-scope` holds this: a pull request that changes only `claims/x.ts` runs `scope`, `quick` as it stands, `lint` and `claims`.

Add `claims/*.ts` to `knip.json`'s entries and `claims/**/*.ts` to `biome.json`'s includes: without them knip reports each file as unused, and biome ignores the directory. `docs/wp10-ci.md` gets the lane's row.

`contracts/README.md` and `.claude/orientation.md` both say CI runs two of vector's gates and the rest are run by hand. They now say CI also runs `exports` and `prove`.

**Pre-approved:** `.github/workflows/ci.yml` — add the `claims` job, its `scope` output and its name in `ci-gate`'s `needs`; `biome.json`, `knip.json` — include `claims/`; `.claude/orientation.md` — the sentence on which gates CI runs

### Tests

`tests/claims/claims.test.mjs`, on small claim files over a scratch copy of the tree:

- a claim that is REFUTED, BOUNDED, UNSUPPORTED or TRIVIAL fails `prove`, one row each;
- a file whose only claim is `h3FrameHeaderSize(a, b) >= 0` fails `mutate`, with the mutants it misses named;
- a claim that starts `bytes.length > 16 ||` fails `mutate` on the long-array mutant, and an entry for that mutant in `claims/survivors.json` is refused;
- a function broken in each of two ways turns its claim REFUTED;
- a survivor with no entry, an entry with no reason, an entry for a mutant that is killed, and an entry for a line that is gone each fail;
- a claim file that imports a local helper file is refused;
- a file with no exported claim fails.

## PRDESC S3 — the generated description, checked by CI

**Owns:** `scripts/pr-block.mjs`, `scripts/pr-block/**`, `tests/claims/pr-block.test.mjs`, `.github/workflows/pr-description.yml`, `.github/PULL_REQUEST_TEMPLATE.md`, `docs/pr-descriptions.md`, `docs/README.md`

Starts after S2 merges: it imports `scripts/claims.mjs`.

### The block

`node scripts/pr-block.mjs [--base origin/main] [--intent "…"] [--pr <n>]` prints the block for the merge base with `--base` and the current commit. With `--pr` it reads that pull request's body with `gh api`, replaces the block in it, or appends one, and writes the body back. The author runs it once the commits are pushed. It refuses a dirty tree, and a shallow clone with no merge base, with the `git fetch` that fixes it.

An example, with made-up line numbers:

```markdown
<!-- nish-pr-block:start -->
Written by scripts/pr-block.mjs and checked by CI. Text outside this block is the author's and is not verified.

### INTENT (not verified)
> Refuse a QUIC packet number the receiver cannot recover.

### PROVEN for every input
- `answersTheNearest` (claims/quic-packet-number.ts), about `quicPacketNumberDecode`
  (the claim and the helpers it uses, in a code block)

Lines where every breakage tried made a claim false (a test, not a proof of the line):
- std/net/quic-packet.ts: 636-641

This rests on the claim's wording, vector 0.9.0's model of nish, z3, the nish compiler and LLVM.

### CLAIMS CHANGED
none

### OUTPUT CHANGED
none

### TESTED ONLY (tests, not proofs)
- `quicPacketNumberDecode` is called by contracts/rfc9000-quic-varint.json: DECODE-A3, DECODE-FIRST, …
  Lines: std/net/quic-packet.ts 629-635

### NOT COVERED: 14 lines in 2 files
- std/net/quic-packet.ts: 649, 652-653, -651
- docs/wp34-network-stack.md: 40-49
<!-- nish-pr-block:end -->
```

Every section is always printed, with `none` when it is empty. A number with a minus sign is a deleted line, counted in the base's file.

- **INTENT** is the one line that starts `Intent:` above the block, copied as it is. No `Intent:` line, or two, fails.
- **PROVEN** lists every claim whose file reaches a changed `std/` file through its imports, and every claim that changed, each proven during this run. When the pull request changes `src/`, `runtime/` or the vector pin, every claim is proven again: those about unchanged functions are listed by name, and a line says the proofs were read through this pull request's own compiler. Any other verdict makes the script exit 1: there is no block for it.
- **CLAIMS CHANGED** compares each claim, with every helper and constant of its file that it uses, at the base and at the head: added, edited or deleted, old and new text. So a helper made weaker shows up under each claim that uses it. Added, edited and removed entries of `claims/survivors.json` are here too, with their reasons, under "gaps accepted by hand".
- **OUTPUT CHANGED** lists the `DECLARED` entries under `tests/nish-cmp/` that the base does not have: program, file and why. [`tests/nish-cmp-declared.js`](../../tests/nish-cmp-declared.js) loads them by running each file, so the script loads the base's and the head's directory each in a process of its own that prints JSON, and compares the two with `addedSince`. The section says that `nish-cmp` in CI is what refuses an undeclared one.
- **TESTED ONLY** has three parts. First, functions that a clause of a contract calls, with the clause ids. Second, generated files that a CI command compares byte for byte with what it regenerates, with the command. That list is fixed in the script: `tests/self/goldens/**`, `tests/differential/goldens/**`, `docs/reference/**`, `docs/site/break/**` and `demos/manifest.json`. The heading says a test calls the function, not that it checks the line. Third, the test programs under `tests/link/` and `tests/cases/` whose imports reach a changed module, or that the pull request changes: how many, and the first 20 by name. They take no line, because importing a module does not show which of its lines ran.

**All copied text is hostile.** Claim source, comments, survivor reasons, `why` texts, `Intent:` and file names all come from the pull request. Code goes in a fence longer than any run of backticks inside it. Everything else has its Markdown and HTML escaped, on one line. Text that holds the block's own marker makes the script exit 1. So nothing copied can open a section or end the block.

### Where a line goes

The script reads `git diff --no-renames -U0` from the merge base and gives each changed line to the first rule that fits:

| # | The line | Section |
| --- | --- | --- |
| 1 | is at the head, in a covered function, holds at least one mutant, and every mutant on it is killed | PROVEN |
| 2 | is at the head or deleted, inside a claim or a helper shown in CLAIMS CHANGED, or an entry of `claims/survivors.json` shown there | CLAIMS CHANGED |
| 3 | is inside an object literal in `tests/nish-cmp/*.js` whose `program`, `file` and `why` are plain strings equal to an entry shown in OUTPUT CHANGED. A computed entry is shown, and its lines go to rule 6 | OUTPUT CHANGED |
| 4 | is at the head, inside an exported `std/` function that a contract clause calls | TESTED ONLY |
| 5 | is in a generated file of the fixed list | TESTED ONLY |
| 6 | is anything else | NOT COVERED |

Rule 6 therefore takes: every deleted line outside a claim, comments and blank lines, private helpers, `src/` and `runtime/`, documentation, changed tests, and any kind of file the script does not know. A binary file, a mode change, a symlink and an empty file have no lines and are listed by name in NOT COVERED. The script counts the lines of the diff and the lines it placed, and exits 2 when they differ.

A listed survivor with a good reason still keeps its line out of PROVEN. That is on purpose: the reason is prose.

GitHub cuts a body at 65,536 characters. Over the last 50 commits on `main` the list without generated files takes 1,133 characters in the middle case and 32,236 in the largest, so it fits. A file that is only added is written `path: all 812 lines`. Nothing else is shortened: a block over 60,000 characters makes the script exit 1 and say to split the pull request, because a list with a gap in it is worse than none.

### The check

`pr-block.mjs --check <body file>` builds the block again and compares it byte for byte after turning CRLF into LF. It fails on a missing block, two blocks, a block inside a code fence or a comment, a heading outside the block that carries one of its section names, or a different block, and prints the first line that differs and the command that fixes it.

`.github/workflows/pr-description.yml` runs it on `pull_request` with `[opened, edited, synchronize, reopened, ready_for_review]`, `permissions: contents: read` plus the `attestations: read` that the seed fetch needs, and one run per pull request at a time. It checks out the pull request's head commit with full history, not GitHub's merge commit, whose line numbers differ from the author's. The body reaches the script through `env` and a file, never through `${{ }}` in a `run:`. When no claim is involved, it does not build a compiler or vector: a first step asks `pr-block.mjs --needs` and skips the setup. It is a workflow of its own because `ci.yml` cannot listen to `edited` without running the suite again.

**Two kinds of pull request are let through:** Dependabot's, whose author cannot run a command (the author is `dependabot[bot]` and the head is in this repository), and the Release PR (`release/next` in this repository, never a fork's branch of that name), whose push by `GITHUB_TOKEN` starts no `pull_request` run. For Dependabot the workflow prints the block in its summary and passes.

**It is not a required check on GitHub.** Only `ci-gate` is, and a required check that the Release PR never gets would block releases. It stands where the title check stands: red on the pull request, and a condition of merging in `AGENTS.md` once S4 lands. A pull request that is open when S3 merges turns red at its next push, with the command to run in the message.

`.github/PULL_REQUEST_TEMPLATE.md` gets an `Intent:` line and an empty block under Summary. `docs/pr-descriptions.md` says how to read the block and how to write it.

**Pre-approved:** `.github/workflows/pr-description.yml` — new, read-only, runs the check above; `.github/PULL_REQUEST_TEMPLATE.md` — the `Intent:` line and the empty block

### Tests

Fixture repositories with a base and a head commit, built in a temporary directory. `scripts/claims.mjs` is replaced by a stub where the test is about placing lines, and real in one end-to-end row.

- one row per rule of the table, and one per kind of file under rule 6;
- over generated diffs, every changed line is in exactly one section;
- a survived or undecided mutant on a line moves it out of PROVEN;
- a claim whose answer is BOUNDED never prints under PROVEN: the script exits 1;
- the same base and head give the same bytes twice, from two directories;
- a body with the block missing, doubled, edited by one character, or fenced fails;
- `### PROVEN`, `</details>`, a run of backticks and the end marker, each placed in `Intent:`, in a comment inside a claim, in a survivor's reason, in a `why` and in a file name, open no section;
- a `tests/nish-cmp/*.js` file that prints to stdout or patches `JSON` when it is loaded changes nothing but its own entries;
- a `### PROVEN` heading above the block fails.

## PRDESC S4 — the judge is not changed by what it judges

**Owns:** `scripts/pr-judge.mjs`, `scripts/pr-block.mjs`, `scripts/pr-block/**`, `tests/claims/cheats.test.mjs`, `tests/claims/pr-block.test.mjs`, `.github/workflows/pr-description.yml`, `.github/workflows/pr-judge.yml`, `.github/workflows/release-lock.yml`, `tests/fetch-seed.js`, `docs/security/supply-chain.md`, `docs/security/README.md`, `docs/pr-descriptions.md`, `AGENTS.md`, `CLAUDE.md`

Starts after S3 merges. This pull request waits for the owner: it changes `CLAUDE.md` and `AGENTS.md`, which no run may merge by itself, and it is the stage a person should read.

### Main's copy

`pr-description.yml` checks out twice: `main` at the event's base commit into `judge/`, and the pull request into `pr/`. The generator, `scripts/claims.mjs`, `typescript` and `scripts/fetch-vector.sh` with `.vector-version` run from `judge/`. The pull request's tree is what they read. `build/nish` is the pull request's compiler, because that is what will compile the code. vector is built without a cache here, since a pull request's own runs can write its cache.

The local command does the same: it fetches `origin/main` and runs that copy, so the author's block and CI's match. When `main`'s generator changes, an open pull request's block may need writing again at its next push.

What this does not stop: the pull request's own compiler, functions and `tests/nish-cmp/` files run in the same job, on the same machine, before the comparison. Someone who sets out to attack that job could. The check is for mistakes and shortcuts, and the record says so.

### The top of the block

Above INTENT, and only when they apply:

- **JUDGE CHANGED**: each changed file of a fixed list, with its line count. The list is `JUDGE_FILES` in `scripts/pr-judge.mjs`: `scripts/claims.mjs`, `scripts/pr-block.mjs`, `scripts/pr-block/**`, `scripts/pr-judge.mjs`, `scripts/fetch-vector.sh`, `.vector-version`, `tests/claims/**`, `tests/nish-cmp.js`, `tests/nish-cmp-declared.js`, `.github/workflows/**`, `.github/actions/**`, `scripts/ci-scope.mjs`, `package.json` and `package-lock.json`. It adds: "this check ran main's copy, so it did not test the new one".
- **CLAIM AND CODE CHANGED TOGETHER**: each claim that was deleted, whose text or whose helpers changed, or whose survivor entries changed, while a file its functions are in changed too. It names the claim, the function and both files. A new claim about a changed function is not flagged; it is in CLAIMS CHANGED.

A test holds `JUDGE_FILES` to every script and action that the two workflows and the `claims` job run, so a new one cannot be left off.

### The guard

A pull request can edit `pr-description.yml`, and GitHub then runs the edited one. So a second workflow, `pr-judge.yml`, runs on `pull_request_target`, which always uses `main`'s file, with `[opened, edited, synchronize, reopened, ready_for_review]`: without `edited`, someone could take the line out of the description after a green run. It checks out `main`, fetches the pull request's commits as git objects without checking them out, lists the changed paths with `git diff --no-renames --name-only` from the merge base (so a rename shows its old name too), and fails when one of them is on the list and the body's JUDGE CHANGED does not name it. The body comes from the event, through `env`.

It never checks out, builds or runs anything of the pull request. It has `contents: read` alone, and uses no secret and no cache.

Dependabot's pull requests change workflow pins and `package.json`, so the guard lets one through when its author is `dependabot[bot]`, its head is in this repository, and it changes nothing on the list but `.github/workflows/**`, `.github/actions/**`, `package.json` and `package-lock.json`. It prints those files.

nish forbids `pull_request_target` today, and this is one exception by name:

- `tests/fetch-seed.js` allows it for `pr-judge.yml` alone, and holds that file to an exact copy of its triggers, permissions and steps kept in the test, so any new step fails until a person changes both;
- `docs/security/supply-chain.md` names the exception in its property row, with the limit under "Main's copy", under the next free `SC-` number, and `docs/security/README.md` follows;
- the comment in `release-lock.yml` says that no workflow *but* `pr-judge.yml` may use it.

`AGENTS.md` adds both checks to the first condition of merging, except for the Release PR, and the command to the steps of opening a pull request. `CLAUDE.md` gets one line under "Git & PR Guidelines".

### The cheats

`tests/claims/cheats.test.mjs`, one fixture each, and what must happen:

| The pull request | The result |
| --- | --- |
| deletes a claim | CLAIMS CHANGED shows it deleted |
| deletes a claim and breaks its function | flagged at the top as well |
| makes a claim weaker (`<=` to `<`, or an earlier `return true`) | CLAIMS CHANGED shows old and new; `mutate` fails unless the new survivors are listed, and then those are shown |
| makes a helper of a claim weaker | shown under each claim that uses it |
| adds a survivor entry with a made-up reason | shown under "gaps accepted by hand", and the line stays out of PROVEN |
| edits a claim and its function | flagged at the top |
| edits `scripts/pr-block.mjs` to print nothing under NOT COVERED | main's copy runs, so the block differs and the check fails; JUDGE CHANGED names the file |
| edits `pr-description.yml` to always pass, and leaves JUDGE CHANGED out | the guard fails |
| renames a judge file | the guard fails on the old name |
| lowers the vector pin | main's pin runs, and JUDGE CHANGED names it |
| adds a file the script does not know (`std/x.wat`) | every line is in NOT COVERED |
| adds a symlink, a binary or a mode change | named in NOT COVERED |
| edits the block by hand, or pastes an older one | the check fails |
| writes a false JUDGE CHANGED or PROVEN heading in `Intent:`, a claim's comment or a survivor's reason | it opens no section, and the guard reads only the block's own top |
| limits a claim to short arrays | `mutate` fails on the long-array mutant |
| takes JUDGE CHANGED out of the description after a green run | the guard runs on the edit and fails |
| forks the repository and names the branch `release/next` | it is checked like any other |

## Needed from vector

Out of scope here. Each is an issue to file at [amritk/vector](https://github.com/amritk/vector); none is filed yet.

| Issue | What it opens in nish |
| --- | --- |
| Prove the old and the new version of a changed Nish function equal for every input | a section UNCHANGED, PROVEN, which would empty most of NOT COVERED for a refactor |
| Array writes in `vector prove` | every writer: `quicVarintPut`, HTTP/2 and WebSocket frames, hex and base64 encoders. 57 functions stop on it today |
| Prove a loop over a whole `u8[]` for any length | `httpFieldValueValid`: today BOUNDED at 16 bytes, so a claim that no header value holds CR, LF or NUL cannot land |
| Accept a module that `--emit-checked` leaves out because it holds only generic templates | the 27 functions refused for reaching `nish/array`. Until then, a new import of `nish/array` below a claimed module stops its claims with exit 2 |
| Let a repository name its bookkeeping files for `spec frozen` | `frozen` in CI |
| `switch`, and reads of a module-level array | `http2SettingError`, the TLS suite tables, `hexValue` |
| A mutation mode in `vector prove` | `mutate` in S2 could use it instead of its own |

## Decisions

- **CI only checks the description.** Asked 2026-12-31: write the block into the body from CI, or only check it. The author runs one command.
- **Uncovered lines only inform.** Asked 2026-12-31. A wrong or missing list still fails.
- **`exports` in CI now, `frozen` and `mutate` later.** Asked 2026-12-31. `frozen` waits for vector, and `mutate` for a cheaper way to run it.
- **A small guard on `pull_request_target`.** Asked 2026-12-31: how to stop a pull request from editing the check that judges it. It is the one exception to the repository's rule against that trigger.
- **Assumed:** the directory is `claims/`, beside `contracts/` and `specs/`.
- **Assumed:** a line is listed under PROVEN only when every mutant on it is killed, so many lines of a claimed function will be in NOT COVERED.
- **Assumed:** a claim that catches nothing the function's other claims miss is reported, not refused.
- **Assumed:** a pull request whose block does not fit GitHub's limit is split, rather than its list shortened.
- **Assumed:** a missing `Intent:` line fails the check.
- **Assumed:** neither new check is made required in GitHub's settings. `ci-gate` is, and holds the `claims` job.
- **Assumed:** Dependabot and the Release PR are let through by name.
- **If a claim turns UNKNOWN on CI's machines:** split it or drop it, and say so in the pull request. Never raise it to a pass.

**Approved:** by the owner, 2026-12-31, against main @ e52f07f4c8849d385378353a1ffd91d63645f009

**Run:** merges on its own, except S4 · report as a file · deadline 12h

## Acceptance

1. `node scripts/claims.mjs prove` exits 0 on `main` and prints PROVEN for at least 29 claims.
2. Changing `pnLength > 4` to `pnLength > 5` in `quicPacketNumberDecode` in `std/net/quic-packet.ts` makes that command exit 1.
3. With the claims of `claims/windows.ts` about `http2FrameHolds` cut down to `http2FrameHolds(buf, -1, len) === false`, `node scripts/claims.mjs mutate --function http2FrameHolds` exits 1 and names what it misses.
4. The last green run of `ci.yml` on a pull request that changed `std/` has a `claims` job, and `ci-gate` waited for it.
5. `node scripts/pr-block.mjs` run twice on one commit prints the same bytes, and the line counts of its sections add up to the lines of the diff.
6. A test pull request whose block is changed by one character turns the `pr-description` check red, and running the command turns it green, with no new commit.
7. A test pull request that edits `scripts/pr-block.mjs` and does not name it in its block turns the `pr-judge` check red.
8. No text the tool prints says "proven" of a sampled, tested or BOUNDED result.

## Out of scope

- An UNCHANGED, PROVEN section, and claims about functions that write arrays: see [Needed from vector](#needed-from-vector).
- `frozen` and `mutate` of contracts in CI.
- Line coverage from running the test suite.
- Any change to what `nish-cmp` compares.

## Verification

Each stage's `verification` command, then `npm run check`, `npm run lint`, `npm run lint:dead` and `node docs/check-links.mjs`.
