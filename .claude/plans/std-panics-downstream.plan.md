---
name: std panic-free for a downstream program's report
overview: A program that imports std/cli-args, std/json, std/text, std/bytes, std/array and std/crypto/sha256 compiles under the default no-panic rule, yet its --emit-panics report lists 48 std sites that are neither proven nor allowed (nish 0.50.0, amritk/vector's src/main.ts). A program that calls the HKDF, checksum, base64 or deflate exports directly is refused with NL2458. This package clears every one of those sites (a proof, a Result, or a declaration error a parse reports) and lands a regression check that builds one program using all of these modules and fails on any unproven non-oom std site in its report.
priority: 240
labels: [ready]
stages:
  - id: s0-misuse-panic
    title: std panics downstream S0 — an intentional panic the default rule allows
    goal: A panic written as `misuse(message)` from a new `nish:panic` module is a `misuse` site that the default no-panic rule allows, as it allows `oom` and `unchecked`. It is listed in --emit-panics with allowed true, never refused (no NL2457 or NL2458), and refused again under --deny-misuse.
    verification: node tests/run.js std-panics && node tests/run.js link && node tests/run.js panics && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check && bash scripts/bootstrap.sh --verify
    todos:
      - id: s0-kind
        content: Add PANIC_MISUSE ("misuse") to src/panics.ts, map `misuse` in builtinPanicKind, and allow it in isAllowed unless --deny-misuse is set. Lower it exactly like `panic` (same message, same exit). src/ itself does not call it (rolling freeze) — see S0
        status: pending
      - id: s0-module
        content: Add the `nish:panic` module (its `misuse(message: string): never` declaration in runtime/nish.d.ts with doc comment, the import check in src/builtins.ts, and the --deny-misuse flag in --help) — see S0
        status: pending
      - id: s0-tests
        content: Add a golden .ll, an llvm-as pass, a native round trip that exits like `panic` with the message, a tests/link case whose report lists the site allowed and exits 0 under the default rule, and a negative where --deny-misuse refuses the same call (NL2458) — see S0
        status: pending
      - id: s0-docs
        content: Write the docs/LANGUAGE.md rule (when a misuse panic is right, and when a proof or a Result is), the cookbook entry, the guide page and route, and the reference page — see S0
        status: pending
  - id: s1-array-text-bytes
    title: std panics downstream S1 — array, text and bytes
    goal: std/array slice and sliceFrom, std/text toFixed, shiftTextAsciiRange, asciiUpper and asciiLower, and std/bytes copyBytes leave no unproven site in a caller's report.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js link && WASI_SYSROOT=/usr node tests/run.js text && WASI_SYSROOT=/usr node tests/run.js bytes && WASI_SYSROOT=/usr node tests/run.js array && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    todos:
      - id: s1-fix
        content: Prove or remove array.ts slice 274:5 and sliceFrom 291:71, text.ts toFixed 483:5, shiftTextAsciiRange 908:12 and the asciiUpper 947 and asciiLower 961 calls it reaches, and bytes.ts copyBytes 634:5. Use a proof where the site cannot be reached and a Result where the failure is real. Record the approach per site in the PR body — see S1
        status: pending
      - id: s1-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference. Add the nish-cmp DECLARED and file exit entries that the PR's IR moves need. Update the guide page for any signature that changes — see S1
        status: pending
      - id: s1-ratchet
        content: Lower tests/std-panics.json to the new exact counts. Lower each instruction count that fell to CI's figure. Put the before and after table in the PR body — see S1
        status: pending
  - id: s2-cli-args
    title: std panics downstream S2 — cli-args declarations and reads
    goal: Every Cli declaration panic and every bad-handle panic in checkFlag and checkArgument is a `misuse` site, so no Cli call or ParseResult read leaves an unproven site in a caller's report, and vector's src/cli/*.ts compiles unchanged.
    depends: [s0-misuse-panic]
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js link && WASI_SYSROOT=/usr node tests/run.js cli-args && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    todos:
      - id: s2-declare
        content: Turn the `panic` in Cli.group, command, alias, globalFlag, flag, defaultValue, required, repeatable, negatable, argument, epilog and helpText into `misuse`, with the same message. A tests/link case pins a malformed spec still exiting with its message, and one pins the report listing the site allowed — see S2
        status: pending
      - id: s2-reads
        content: Turn checkFlag and checkArgument into `misuse`, so the ParseResult flag, value, values, source, positional and positionals reads reach only an allowed site. A foreign handle still exits with its message — see S2
        status: pending
      - id: s2-pins
        content: Regenerate the pins, goldens and reference. Add the nish-cmp entries. Update docs/guide's cli-args page and docs/LANGUAGE.md wherever it states the panic — see S2
        status: pending
      - id: s2-ratchet
        content: Lower tests/std-panics.json and any instruction count that fell. Put the before and after table in the PR body — see S2
        status: pending
  - id: s3-json
    title: std panics downstream S3 — json, json-tokenizer and json-value
    goal: jsonHex4, jsonUnescape, jsonKeyEquals, jsonValueText, jsonField, jsonFields, JsonTokenizer.isIntegral, jsonTokDigitsExceed and JsonDocument.isIntegral leave no unproven site in a caller's report.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js link && WASI_SYSROOT=/usr node tests/run.js json && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    todos:
      - id: s3-fix
        content: Clear json.ts 419-422, 554, 635, 797, 827, 828, 886 and 888, json-tokenizer.ts 295:72, 1713 and 1716, and json-value.ts 1480:46. Use no made-up-value guards, as #2453 records. Record the approach per site — see S3
        status: pending
      - id: s3-pins
        content: Regenerate the pins, goldens and reference, and add the nish-cmp entries — see S3
        status: pending
      - id: s3-ratchet
        content: Lower tests/std-panics.json and any instruction count that fell. Put the before and after table in the PR body. If this stage clears #2453, close it with a Fixes line — see S3
        status: pending
  - id: s4-compress
    title: std panics downstream S4 — checksum and deflate
    goal: A program that calls adler32, adler32Range, crc32, deflateCompress or deflateDecompress directly compiles under the default rule, and its report shows no unproven site in checksum.ts or deflate.ts.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js link && WASI_SYSROOT=/usr node tests/run.js checksum && WASI_SYSROOT=/usr node tests/run.js deflate && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    todos:
      - id: s4-fix
        content: Clear checksum.ts checksumWindow 91:5, which adler32, adler32Range and crc32 reach, and the deflate.ts sites deflateCompress reaches (985:7) and deflateDecompress reaches (235:5). A window outside its array becomes a Result or a refused length, never a panic. Do not touch std/compress/gzip.ts or std/net/http-compress.ts, which #2176 S11 owns — see S4
        status: pending
      - id: s4-pins
        content: Regenerate the pins, goldens and reference. Add the nish-cmp entries, including file exit entries for any program that flips from refused to compiled — see S4
        status: pending
      - id: s4-ratchet
        content: Lower tests/std-panics.json and any instruction count that fell. Put the before and after table in the PR body — see S4
        status: pending
  - id: s5-crypto-base64
    title: std panics downstream S5 — sha256, HKDF and base64
    goal: After #2385 s7b-crypto-tls merges, a direct caller of Sha256.update and updateAll, hkdfExtractSha256, hkdfExpandSha256 and base64Encode compiles under the default rule with no unproven site in sha256.ts, hkdf.ts or base64.ts.
    depends: [external:#2385/s7b-crypto-tls]
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js link && WASI_SYSROOT=/usr node tests/run.js sha256 && WASI_SYSROOT=/usr node tests/run.js hkdf && WASI_SYSROOT=/usr node tests/run.js base64 && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    todos:
      - id: s5-verify
        content: On main after s7b, confirm that the sha256 528:7, 531:7 and 550:7 sites and the HKDF refusals are gone. Clear any that remain — see S5
        status: pending
      - id: s5-base64
        content: Clear base64.ts 60:5, which base64Encode reaches through base64EncodedLength (an input that does not fit is a Result or a refused length) — see S5
        status: pending
      - id: s5-pins
        content: Regenerate the pins, goldens and reference, add the nish-cmp entries, and lower the ratchets — see S5
        status: pending
  - id: s6-regression
    title: std panics downstream S6 — the downstream report check
    goal: A tests/run.js check builds one program that uses every module above (vector's usage plus the direct exports) under the default rule with --emit-panics, and fails on any unproven non-oom std site in its report or a nonzero exit.
    depends: [s1-array-text-bytes, s2-cli-args, s3-json, s4-compress, s5-crypto-base64]
    verification: node tests/run.js downstream-report && node tests/run.js std-panics && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    todos:
      - id: s6-check
        content: Add the program under tests/ and a tests/run.js check "std: a downstream program's --emit-panics report holds no unproven non-oom std site". It filters functions[].panics[] for kind != oom, proven != true and allowed != true. Show that it fails on 0.50.0's std by building with the seed or by reverting one fix locally, and say which in the PR body — see S6
        status: pending
      - id: s6-release
        content: Name the release that ships this package in the PR body (0.51.0 if release-please's Release PR has not yet merged, otherwise the next version). Do not merge the Release PR — see S6
        status: pending
---

# std panic-free for a downstream program's report

## Context

amritk/vector builds `src/main.ts` with nish 0.50.0 under the default no-panic rule, and the build exits 0. The `--emit-panics` report it writes still lists 48 std sites that are not proven and not allowed. vector's `no-panic` CI job counts every such site, std included, so the job stays red. `src/panics.ts` marks only `oom` and `unchecked` sites `allowed`, so the only way to clear a contract panic is to prove it or remove it. A documented panicking API cannot appear as allowed.

There is a second problem. A program that calls a std export directly is refused with NL2458 when that export reaches one of these sites. Measured on main:

| Export | Refused for |
| --- | --- |
| adler32, crc32 | checksum.ts:91:5 |
| hkdfExtractSha256, hkdfExpandSha256 | sha256.ts:528:7 |
| base64Encode | base64.ts:60:5 |
| deflateCompress | deflate.ts:985:7 |
| deflateDecompress | deflate.ts:235:5 |

Out of scope: vector's own generated tests that fail with NL2117 (expected `Secret<u8[]>`) or NL2376 (no exported sha256Pair). Those failures are on vector's side.

## Work already in flight

| Run | Owns | Overlap |
| --- | --- | --- |
| #2385 examples-strict, s7b-crypto-tls (running, no PR yet) | crypto/{aes,hkdf,sha512,sha256,hmac,pki-roots}, base64, net/tls/*, fetch | Fixes Sha256.update and updateAll (they return boolean), and so the HKDF sites. Does not fix base64Encode 60:5. S5 waits for it. |
| #2176 S11 gzip-window (#2451 draft) | compress/gzip.ts, net/http-compress.ts | Disjoint from S4. |
| #2453 json-* guards (backlog) | json-* made-up values | S3 may close it. |

Nothing in flight owns array, bytes, text, cli-args, json, checksum or deflate.

## Rules every stage follows

1. Prove or remove each site the way #2103 did. Use no `nish:unsafe`, except `wrappingAdd`, `wrappingSub` and `wrappingMul` where wrapping is the algorithm. Add no made-up-value guards. Return a Result where the failure is real, and give a proof where the site cannot be reached. A wrap is spelled, never cast.
2. Each PR lowers `tests/std-panics.json` to the new exact counts, and states in its body which approach it took for each site.
3. Regenerate the pinned `std/<file>.ts:LINE:COL` lines, the checked goldens and `docs/reference`.
4. Declare nish-cmp moves. The squash subject contains every `changelog:` string, verbatim.
5. No count in `bench/instructions.json` may rise unless `raises` records it, with a measured reason. Take counts from CI's table.
6. Every new error path lands with a check that fails when its guard is removed. A public signature that changes updates its doc comment and its `docs/guide/` page.
7. Never merge the Release PR.

## Stages

Stages S0, S1, S3 and S4 run at once. S2 starts when S0 merges, and S5 starts when #2385's s7b merges. Their source `Owns` sets are disjoint. Every stage edits the same ratchet and registry files: `tests/std-panics.json`, `bench/instructions.json`, `tests/nish-cmp.js` `DECLARED`, the generated globs, and the module's section of `tests/run.js`. They merge in order S0, S1, S3, S4, S2, S5, S6. Each later PR takes in `main` with `npm run sync-main`, regenerates those files and rewrites its counts, and never resolves a conflict in one of them by hand. A new negative goes in its own `tests/link/<case>/` directory where it can, so the `tests/run.js` edits stay small.

### S0 — the misuse panic

Owns: `src/panics.ts`, `src/builtins.ts`, `src/cli-style.ts` (the flag's help row), the code that reads the flag, `runtime/nish.d.ts`, `tests/link/misuse_*/**`, `tests/cases/misuse_*`, the `docs/LANGUAGE.md` rule, the cookbook entry, `docs/guide/` page and route, `examples/break-web/help.ts` and `docs/site/break/` (regenerated), plus the shared files above.

### S1 — array, text and bytes

Owns: `std/array.ts`, `std/text.ts`, `std/bytes.ts`, `tests/link/std_array_*/**`, `tests/link/std_text_*/**`, `tests/link/std_bytes_*/**`, `docs/guide/` pages for these modules, plus the shared files above.

### S2 — cli-args

Owns: `std/cli-args.ts`, `tests/link/cli_args_*/**`, `tests/cases/cli_args_*`, `docs/guide/` cli-args page, the `docs/LANGUAGE.md` lines on cli-args, `examples/**` callers of cli-args if a signature changes, plus the shared files above.

### S3 — json

Owns: `std/json.ts`, `std/json-tokenizer.ts`, `std/json-value.ts`, `tests/link/json_*/**`, plus the shared files above.

### S4 — checksum and deflate

Owns: `std/compress/checksum.ts`, `std/compress/deflate.ts`, `tests/link/compress_*/**`, `docs/guide/` compress page, plus the shared files above. Not `std/compress/gzip.ts` or `std/net/http-compress.ts`, which #2176 S11 owns.

### S5 — sha256, HKDF and base64

Owns: `std/base64.ts`, and `std/crypto/sha256.ts` and `std/crypto/hkdf.ts` only for what s7b leaves, plus their `tests/link` cases and the shared files above. Starts only after s7b merges.

### S6 — the regression check

Owns: `tests/downstream-report/**`, the check in `tests/run.js`.

## Acceptance criteria

1. On `main`, a program that imports std/cli-args, std/json, std/text, std/bytes, std/array and std/crypto/sha256 the way vector's `src/main.ts` does builds with `--emit-panics report.json --json` under the default rule and exits 0. Its report holds no entry with kind != "oom", proven != true and allowed != true in any std module.
2. Each program that directly calls adler32, adler32Range, crc32, hkdfExtractSha256, hkdfExpandSha256, base64Encode, deflateCompress or deflateDecompress builds under the default rule, with no NL2458, and its report holds no such entry either.
3. vector's `src/cli/*.ts`, `src/index.ts` and `src/spec/pr/cli.ts`, compiled against the new std unchanged, still type-check and build, with no edit.
4. A malformed Cli declaration and a read of a handle the Cli never issued still exit with their message, and the report lists each as a `misuse` site with allowed true. A program that calls `misuse` builds under the default rule and is refused under --deny-misuse. Each has a test.
5. `node tests/run.js` holds a check that builds the criterion 1 and 2 programs and fails on any such report entry. Its PR shows the check failing against 0.50.0's std.
6. No row in `bench/instructions.json` rose without a `raises` entry, and `tests/std-panics.json` shows lower counts for every touched module.
7. The final PR names the nish version that ships all of this.

## S0 — the misuse panic

Decided at sign-off: some panics are intentional. A function may stop the program on a mistake in the calling program's own code, where the fix is to change that code and no input data can cause it. Rust's clap panics on a malformed `Arg`, and Go's `flag` panics on a redefined flag. Such a panic is spelled `misuse(message)`, imported from `nish:panic`. The import at the top of the module is the opt-in, as `nish:unsafe`'s is for `unchecked`. The default rule allows a `misuse` site the way it allows `oom`: the site is listed in the report with `allowed: true`, and no caller is refused. `--deny-misuse` refuses them again, for a program that wants no intentional panic either.

The rule for using it: a panic that input data (a file, the network, argv, a parsed document) can reach is still proven or returns a Result. `misuse` is only for a panic that a fixed program can never reach. Reviewers check each use against that rule. A `std/` use cites it in a comment. Stages S1, S3, S4 and S5 use no `misuse`: their sites are reachable from data.

## S2 — the cli-args design

Every `panic` in the Cli declarations and in `checkFlag` and `checkArgument` becomes `misuse`, with its message unchanged. A malformed spec still stops the program on its first run, a caller's call no longer reaches an unproven site, and no signature changes, so vector compiles unchanged. S2 merges after S0.

## S6 — release

The release is the owner's merge of release-please's PR (#2458 `chore(release): 0.51.0` while it is open). S6's PR names the version vector should bump to.
