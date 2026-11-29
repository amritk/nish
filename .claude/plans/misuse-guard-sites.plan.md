---
name: a misuse-guarded contract makes its callers' sites misuse
overview: A window guard, fault guard or caller contract may end its check in `misuse(...)` from `nish:panic` as well as `panic(...)` (isGuardPanic, src/caller-contract.ts). Today the spelling is lost after recognition, so every unproven caller of a misuse-guarded contract is still a counted `window`, `fault` or `contract` panic — std/compress/gzip.ts `gzipWindow` (PR #2451) adds 11 window sites in gzip.ts and 4 in std/net/http-compress.ts to tests/std-panics.json that way. This package records the spelling on the FunctionSig and makes such an unproven site a `misuse` site, allowed by the default rule and refused under --deny-misuse, while proven sites and panic-spelled guards are unchanged.
priority: 245
labels: [ready]
stages:
  - id: s1-misuse-guard
    title: "fix(checker): a misuse-guarded contract makes its callers' sites misuse"
    goal: An unproven call into a window guard, fault guard or caller contract whose guard (direct or forwarded) ends in `misuse` is a PANIC_MISUSE site — listed as `misuse`, allowed under --deny-panics, refused under --deny-misuse through denyMisuseSites — with the proven flag as before and the diagnostic still naming the window, fault or test the caller did not prove. Guards spelled with `panic` behave exactly as before.
    verification: node tests/run.js link && node tests/run.js panics && node tests/run.js std-panics && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars
    todos:
      - id: s1-record
        content: Record on FunctionSig (src/program.ts, next to window/windowGuard, fault/faultGuard, precondition) whether each contract's guard ends in `misuse`. Set it where src/window-contract.ts, src/fault-contract.ts and src/caller-contract.ts recognise the guard; a forwarding method or function inherits its guard's spelling. A caller contract counts as misuse only when every held test (and any forwarded contract) ends in `misuse`; one `panic` keeps it a counted contract — see S1
        status: pending
      - id: s1-notecall
        content: In noteCall (src/attributes.ts), an unproven PANIC_WINDOW, PANIC_FAULT or PANIC_CONTRACT site whose guard is misuse-spelled is recorded as PANIC_MISUSE. Keep the proven flag as computed and the forwarding call's own proof. Check every reader of those kinds (src/panics.ts message/diagnostic text, the forward/follow logic around src/panics.ts:826 and src/attributes.ts:4631, src/bounds.ts:3747) so the site still names the window, fault or test the caller did not prove — see S1
        status: pending
      - id: s1-tests
        content: tests/link cases, each with expected output, each failing when its guard is removed — for a window guard, a fault guard and a caller contract: (a) misuse-guarded, unproven call builds under --deny-panics and the report lists the site as `misuse`; (b) the same under --deny-misuse is refused (expected.err); (c) panic-guarded, same call, still refused under --deny-panics; (d) a proven call is a proven site in both spellings — see S1
        status: pending
      - id: s1-docs
        content: docs/LANGUAGE.md window/fault/caller-contract and `misuse` rules, the docs/guide page for `misuse` / --deny-misuse, docs/reference via node scripts/gen-reference.mjs; grep docs/wp*.md, docs/MASTER_PLAN.md and tests/** comments for the old wording — see S1
        status: pending
      - id: s1-pins
        content: node tests/self/goldens.js --update, tests/std-panics.json (--update-std-panics if counts move; drop stale `kept` entries by hand; JSON written without unicode escapes), cookbook regen check, nish-cmp default and --no-sidecars with DECLARED entries for any program whose IR or exit status moves; no raise in bench/instructions.json — see S1
        status: pending
---

# a misuse-guarded contract makes its callers' sites misuse

## S1 — s1-misuse-guard

**Owns:** `src/**`, `tests/link/**`, `tests/run.js`, `tests/std-panics.json`, `tests/nish-cmp.js`, `tests/self/goldens/**`, `tests/differential/**`, `tests/wordings/**`, `tests/**/*.js` (comments only), `docs/LANGUAGE.md`, `docs/guide/**`, `docs/reference/**`, `docs/wp*.md`, `docs/MASTER_PLAN.md`, `docs/IR_COOKBOOK.md`, `scalar.config.json`

Background (from the request):

- A window guard (src/window-contract.ts, #2296) is a function whose first
  statement is `if (off < 0 || len < 0 || off > size || len > size - off) { <guard call>(msg) }`.
  `isPanicBlock` accepts `panic(...)` or `misuse(...)` from `nish:panic` through
  `isGuardPanic` (src/caller-contract.ts:~327).
- At each call into a guard, or a method that forwards to one, `noteCall`
  (src/attributes.ts:~2253) records a `PANIC_WINDOW` site, proven where
  src/bounds.ts proves the window. `PANIC_FAULT` and `PANIC_CONTRACT` work the same way.
- `PANIC_MISUSE` sites are allowed and not counted (`isAllowed`, src/panics.ts:~266);
  `--deny-misuse` turns them into `PANIC_MISUSE_DENIED` (`denyMisuseSites`, src/panics.ts:~387).
- Do not touch `feature/wp80-std-panics-examples/*` branches or PR #2451; that
  PR's tests/std-panics.json counts drop once it rebases onto this change.

Rolling freeze: `src/` may not *use* a construct the seed lacks; this change
only reads a call's name, so it is fine, but `src/` itself must not call
`misuse`.

Design decision taken in the plan: a caller contract with several held tests
is a `misuse` contract only when every one ends in `misuse` (and a forwarded
contract is too). A mixed contract keeps counting, since one of its tests is a
real panic.
