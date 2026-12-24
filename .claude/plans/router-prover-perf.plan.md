---
name: Router prover performance — win back std-router's 4.3% by proving its guards
overview: The panic-free sweep (04495bf8) raised the std-router instruction count from 155,580,314 to 162,304,316 (+4.32%), because std/net/router.ts gained about 22 hand-written guards whose comment says they are never true — the range prover cannot carry a bound around a while loop, out of a call, or out of a private field. This plan teaches src/analysis/bounds.ts those three facts, deletes the guards it then proves, and gates std-router at or below 155,580,314 with the std-panics ratchet unchanged or lower. No library helpers; the prover does the work.
priority: 250
issue: 2220
stages:
  - id: rp-s1-attribute
    title: Router perf S1 — attribute the +6.7M instructions
    goal: Know which router guards cost what on the std-router hot path before any compiler work, so later stages target the expensive ones first.
    verification: npm run lint && node docs/check-links.mjs && node -e 'const t=require("fs").readFileSync(".claude/plans/router-prover-perf.plan.md","utf8").split(/^## Router perf S1 /m)[1].split(/^## /m)[0];let s=0,n=0;for(const l of t.split("\n")){const c=l.split("|").map(x=>x.trim()).filter(Boolean);if(c.length<2||/^(function|-+|total)$/i.test(c[0]))continue;const v=Number(c[c.length-1].replace(/[,+]/g,""));if(Number.isFinite(v)){s+=v;n++}}console.log("sum",s,"rows",n);if(n<10||Math.abs(s-6724002)>336200)process.exit(1)'
    issue: 2221
    todos:
      - id: rp-s1-cachegrind
        content: Run cachegrind with --dump-instr=yes on bench/std-router.ts built at 04495bf8^ and at main, and table the per-function and per-line instruction deltas for match, enter, staticRoute, descend, span, answer, walk, pushPair, endpointFor and routerDecode — see Router perf S1
        status: completed
      - id: rp-s1-classify
        content: Tag each guard in the table with its family (loop-carried, cross-call, field invariant, parallel array, power-of-two mask) and record which stage removes it — see Router perf S1
        status: completed
  - id: rp-s2-loops
    title: Router perf S2 — loop-carried bounds in while loops and conjunctive conditions
    goal: The prover keeps a loop counter's bound across a while loop whose condition is a conjunction, and bounds a counter that rises at most once per pass by the loop variable's range, so the router's segments, end and length guards are proved.
    verification: node tests/run.js performance && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/nish-cmp.js && bash scripts/bootstrap.sh --verify
    issue: 2222
    todos:
      - id: rp-s2-passbound
        content: Extend passBound in src/analysis/bounds.ts to read a bound from any conjunct of a && condition, and accumulatorFacts to while loops whose step is the last statement of the body — see Router perf S2
        status: completed
      - id: rp-s2-counter
        content: Add the at-most-once-per-pass counter fact in src/analysis/bounds.ts (a local incremented by one on some paths of each pass, never written otherwise, is bounded by its entry value plus the trip bound) — see Router perf S2
        status: completed
      - id: rp-s2-tests
        content: Add tests/cases/arr_bounds_while_conj and arr_bounds_counter_per_pass goldens (.ll, llvm-as, native round trip), a negative where the counter rises twice per pass and keeps its check, and perf_bounds checks in tests/run.js performance — see Tests
        status: completed
      - id: rp-s2-router
        content: Delete the router guards S2 now proves (the segments cap in descend and staticRoute, the end floor, the routerDecode length check), regenerate pins and goldens, and lower tests/std-panics.json and bench/instructions.json to CI's figures — see Router perf S2
        status: completed
  - id: rp-s3-exit-facts
    title: Router perf S3 — facts that cross a call (callee exit facts)
    goal: A private method or module-local function whose every return leaves a fact on a field or out-parameter it writes lets the caller assume that fact after the call, so match, descend and staticRoute stop re-checking what enter() just established.
    verification: node tests/run.js performance && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/nish-cmp.js && bash scripts/bootstrap.sh --verify
    issue: 2223
    todos:
      - id: rp-s3-design
        content: Write the exit-fact rule into docs/wp15-performance.md §2 (which callees qualify, which facts, how a throw or an early return is joined, why a public method never qualifies) before the code — see Router perf S3
        status: completed
      - id: rp-s3-impl
        content: Compute exit facts in src/analysis/ranges.ts as the meet over every normal return of a qualifying callee, and apply them at the call site in src/analysis/bounds.ts, invalidated by any later write the prover cannot see — see Router perf S3
        status: completed
      - id: rp-s3-tests
        content: Add tests/cases/arr_bounds_exit_fact (positive) and negatives where one return path breaks the fact and where the callee is public, plus a tests/link case across modules that must not take the fact — see Tests
        status: completed
      - id: rp-s3-router
        content: Delete the tStart and tEnd re-checks in match, descend and staticRoute that enter() establishes, regenerate pins and goldens, and lower the ratchet and std-router count — see Router perf S3
        status: completed
  - id: rp-s4-fields
    title: Router perf S4 — private field invariants through ranged integers
    goal: The router's private counters (deepest, foundCount, the segment counts) carry their constructor-capped range as an integer<Lo,Hi> type, so reading them into a ranged local proves the caps the guards restate, with no new prover fact.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/nish-cmp.js
    issue: 2224
    todos:
      - id: rp-s4-types
        content: Type the router's capped private fields as integer<0, N> with N from the constructor limits, read each into a ranged local on the hot path, and check with cachegrind that the entry checks the ranged writes add cost less than the guards they replace — see Router perf S4
        status: cancelled
      - id: rp-s4-router
        content: Delete the deepest and pushPair top guards the types now prove, and lower the ratchet and std-router count — see Router perf S4
        status: cancelled
  - id: rp-s5-parallel
    title: Router perf S5 — parallel arrays and stored indices
    goal: Pack each parallel-array group the router indexes in walk, span, endpointFor and staticRoute into one array of records or one strided flat i32 array, so one stored index is checked against one length, and delete the guards that restated the other lengths.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2225
    todos:
      - id: rp-s5-decide
        content: Settle the parallel-array question with the owner — decided 2026-11-25, option 1 (restructure the layout) — see Router perf S5, Decision
        status: completed
      - id: rp-s5-do
        content: Pack the parallel arrays in std/net/router.ts (records or one strided i32 array per group), delete the guards that restated the other lengths, record the outcome in docs/wp15-performance.md §2.4 (which stands), and lower the ratchet and std-router count — see Router perf S5
        status: completed
  - id: rp-s6-close
    title: Router perf S6 — gate and close out
    goal: std-router is back at or below its pre-sweep count, every guard the prover covers is gone, the exception recorded in WP80 is closed, and the docs describe the new facts.
    verification: node -e 'const r=require("./bench/instructions.json");const x=JSON.stringify(r).match(/"std-router":\{[^}]*"instructions":(\d+)/);if(!x||Number(x[1])>155580314||(r.raises||[]).some(e=>e.row==="std-router")){console.error(x&&x[1]);process.exit(1)}' && node tests/run.js std-panics && node tests/run.js panics && node tests/run.js guide && ! grep -nE "4\.3% accepted|One exception to rule 6" .claude/plans/wp80-std-panics-examples.plan.md && grep -q arr_bounds_while_conj docs/LANGUAGE.md && grep -q arr_bounds_counter_per_pass docs/LANGUAGE.md && grep -q arr_bounds_exit_fact docs/LANGUAGE.md && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2226
    todos:
      - id: rp-s6-gate
        content: Keep the std-router baseline in bench/instructions.json at CI's figure (148,631,405 on main, changed only if CI prints a different one on this head) and remove the +4.3% exception from .claude/plans/wp80-std-panics-examples.plan.md (todo s6-router) — see Router perf S6
        status: completed
      - id: rp-s6-docs
        content: Update docs/LANGUAGE.md Panic sites and the docs/guide/ page on panic checks to list what the prover now proves across while loops and calls to private methods (S2, S3; S4 was dropped on #2224, so nothing about ranged fields), and grep std/ for the remaining never-true comments the new facts cover — see Router perf S6
        status: completed
---

## Context

The panic-free sweep (04495bf8, WP80 S6 fixup, issue 2209) made [std/net/router.ts](../../std/net/router.ts) clear `--deny-panics` by adding hand-written guards in front of every index and add the prover could not discharge. Most carry a comment saying the guard is never true. They cost instructions on every lookup: [bench/instructions.json](../../bench/instructions.json) moved std-router from 155,580,314 to 162,304,316 (+4.32%, tolerance 0.001), and [.claude/plans/wp80-std-panics-examples.plan.md](../../.claude/plans/wp80-std-panics-examples.plan.md) records that as an accepted exception (todo `s6-router`). Every other program in the instruction table held or fell.

A library helper (a "safe get" or a checked add) would not help. Nish already bounds-checks every index and overflow-checks every signed add by default, so a helper is the same check behind a call. The cost is the guard the prover cannot see through. Removing it means the prover has to know what the guard restates.

The router's guards fall into five families. These are taken from reading the hot path; S1 measures their cost.

| Family | Where (std/net/router.ts) | Why the prover misses it today |
| --- | --- | --- |
| Loop-carried | `segments` cap in `descend` / `staticRoute` ("a proof does not follow a loop"), `end` floor, `routerDecode` `length >= n` | `forgetAcross` (src/analysis/bounds.ts) drops a loop-written local's upper bound; `passBound` takes only a plain `<`/`<=` on a local stepped by one, so a `&&` condition gives -1; `accumulatorFacts` handles `for` only |
| Cross-call | `tStart < 0 \|\| tEnd < 0` after `enter()` in `match`; the same range re-checked at the top of `descend` / `staticRoute` | entry facts flow from caller to a private callee (src/analysis/ranges.ts) but nothing flows back; there is no callee postcondition |
| Field invariant | `deepest > 1073741822`, `pushPair` `top` cap | a field's value is unknown at every read; the constructor caps (maxSegments ≤ 256, maxParams ≤ 256) are not facts |
| Parallel array | `walk`, `span`, `endpointFor`: one index checked against `segStart`, `segEnd`, `firstChild`, `labelStart`, ... | no equal-length relation between arrays; rejected on purpose in docs/wp15-performance.md §2.4 |
| Mask | `staticRoute` slot vs `staticSlots.length` (power-of-two table) | no fact for `x & (len - 1)` |

The same loop and call comments appear in std/compress/zlib.ts, gzip.ts and checksum.ts (4 sites), and "never true" guards appear in 12 other std files. Those are not in scope, but S6 greps them so the facts' reach is recorded.

## Approach

- **Prover first, guards second.** Each compiler stage lands the fact, its golden and negative tests, and deletes only the router guards it proves in the same PR. The deletion proves the fact reaches real code: with the guard gone, `--deny-panics` must still pass (std-panics ratchet) and the instruction count must fall.
- **Order by cost and risk.** Loop facts (S2) are local to one function and extend existing machinery (`passBound`, `accumulatorFacts`). Exit facts (S3) are a new interprocedural fact and need a written rule first. Field ranges (S4) need no compiler change. They come after S2 and S3 because their entry checks on writes may cancel the gain, which S1's numbers decide. The parallel-array family (S5) contradicts an earlier decision, so it waits for the owner.
- **Exit facts stay narrow.** Only callees that already qualify for entry facts (private methods, module-local functions with every caller visible) get exit facts. Only facts on locals passed out or on `this` fields the callee writes count, and a later write the prover cannot see clears them. Public and exported functions never qualify, so a fact never crosses a module boundary or an API a user can call.
- **S1 may reorder the stages.** If the cachegrind table shows one family holds most of the 6.7M, that family's stage goes first; the plan's todos do not change.

## Router perf S1 — attribute the +6.7M instructions

Measured with `valgrind --tool=callgrind --dump-instr=yes` (callgrind, not cachegrind: `--dump-instr` is a callgrind option) on `bench/std-router.ts` (40 routes, 150,000 lookups), built at `04495bf8^` and at `main` (`0b152d82`). The speed build inlines the whole router into `nish_main` with line 0 locations, so it cannot be attributed. The per-function figures therefore come from a second build of the same `.ll` with `noinline` added to every router function; the last two rows reconcile that build to the speed build's real totals (154,149,747 and 160,810,800, within 1% of the plan's 155,580,314 and 162,304,316).

| function | at 04495bf8^ | at main | delta |
| --- | --- | --- | --- |
| match | 4,487,500 | 2,875,000 | -1,612,500 |
| enter | 12,737,500 | 12,712,500 | -25,000 |
| staticRoute | 13,100,000 | 13,550,000 | +450,000 |
| descend | 29,600,000 | 31,387,500 | +1,787,500 |
| span | 0 | 8,050,000 | +8,050,000 |
| answer | 6,512,500 | 8,337,500 | +1,825,000 |
| walk | 67,900,000 | 66,075,000 | -1,825,000 |
| pushPair | 0 | 3,800,000 | +3,800,000 |
| endpointFor | 3,000,000 | 2,875,000 | -125,000 |
| routerDecode | 16,237,500 | 17,587,500 | +1,350,000 |
| lookup (new at main; match calls it) | 0 | 4,337,500 | +4,337,500 |
| other router.ts functions (paramCount, childFor, splitPattern, ...) | 2,710,954 | 2,833,078 | +122,124 |
| rest of the program (bench main, runtime, libc, loader) | 13,730,442 | 13,731,506 | +1,064 |
| LTO inlining and call overhead (a residual: speed build total less noinline build total) | -15,866,649 | -27,341,284 | -11,474,635 |

The rows sum to the speed build's delta, +6,661,053 (`bench/instructions.json` counts the same build); the plan's +6,724,002 is within 1%. The noinline build alone is +18,135,688, because each router function pays a call and the new `span`, `pushPair` and `lookup` calls cost more than the guards they hold; inlining recovers 11.5M of it. So the per-function deltas show where the new code sits, not what each guard costs, and the guard table below reads per-line costs instead.

Per guard: the instructions callgrind attributes to the guard's source lines over the 150,000 lookups, in the `noinline` build, at `04495bf8^` and at `main`. Old and new sites are matched by code, not by line number: where the old code had a test at the same place (an old loop header, an entry check, an implicit-check read), its lines are the base column; where it had none (a guard the sweep added), the base is 0. A row's lines include the other tests and the work on the same lines, so a row is an upper bound on its guard. This table comes from the `noinline` build, which charges every guard in full; in the speed build the optimiser may fold, hoist or merge some, so the real per-guard cost there can be lower. The delta column sums to +18,237,500 against the `noinline` build's +18,135,688 (a difference, not a measurement: `enter`'s entry checks, left out of the table, alone add +1.8M, so the other untabled lines net about -1.9M); the speed build's +6.7M is that figure less what inlining recovers (the residual row of table 1, which is a residual by construction: its job is to reconcile, not to be measured). Read the delta as a ranking, not as Ir saved by deleting the guard.

| function | guard lines | at 04495bf8^ | at main | delta | family | stage |
| --- | --- | --- | --- | --- | --- | --- |
| walk | 1146-1153 | 0 | 7,125,000 | +7,125,000 | parallel array (`depth` against `segStart.length`, `segEnd.length`; `node` against `firstChild.length`, `paramChild.length`, `wildChild.length`) | S5 |
| span | 1006 | 975,000 | 4,600,000 | +3,625,000 | parallel array (`k` against `segStart.length`, `segEnd.length`; old base is the inline `segments < keep` tests) | S5 |
| answer | 1023, 1027, 1030 | 2,087,500 | 4,837,500 | +2,750,000 | parallel array (`k` against `found.length`; the `foundCount` cap is a field invariant) | S5 |
| walk | 1159 | 0 | 1,900,000 | +1,900,000 | field invariant (`segStart[depth]`, `segEnd[depth]` never negative) | S4 |
| pushPair | 1217, 1222 | 0 | 1,400,000 | +1,400,000 | parallel array (`first`, `second` against `found.length`) | S5 |
| routerDecode | 1286 | 0 | 1,075,000 | +1,075,000 | loop-carried (`length` stays below `n` across the while loop) | S2 |
| descend | 982, 990 | 0 | 975,000 | +975,000 | loop-carried (`segments` counter) | S2 |
| staticRoute | 1054 | 100,000 | 550,000 | +450,000 | cross-call (`enter` already refused the range) | S3 |
| endpointFor | 1233, 1237 | 1,150,000 | 1,550,000 | +400,000 | parallel array (`node`, `e` against `firstEndpoint.length`, `endpointNext.length`, `routeMethod.length`) | S5 |
| staticRoute | 1107-1111 | 0 | 325,000 | +325,000 | parallel array (`route` against `routePathStart.length`, `routePathEnd.length`, `routeMethod.length`) | S5 |
| staticRoute | 1079, 1088, 1095 | 0 | 325,000 | +325,000 | loop-carried (`segments`, `end` counters) | S2 |
| staticRoute | 1103 | 0 | 250,000 | +250,000 | power-of-two mask (`slot` against `staticSlots.length`) | none: out of scope, 0.25M |
| descend | 966 | 0 | 200,000 | +200,000 | field invariant (`deepest` capped by the constructor) | S4 |
| descend | 958 | 200,000 | 300,000 | +100,000 | cross-call (`enter` already refused the range) | S3 |
| staticRoute | 1063 | 0 | 100,000 | +100,000 | field invariant (`deepest` capped by the constructor) | S4 |
| routerDecode | 1274-1277 | 87,500 | 62,500 | -25,000 | loop-carried (`i` against `n - 2`) | S2 |
| routerDecode | 1297 | 3,312,500 | 3,225,000 | -87,500 | loop-carried (cursor tests in the while condition) | S2 |
| routerDecode | 1263 | 525,000 | 350,000 | -175,000 | cross-call (`match` passes a range `enter` checked) | S3 |
| walk | 1164-1168 | 7,087,500 | 6,600,000 | -487,500 | parallel array (`c` against `nextSibling.length`, `labelStart.length`, `labelEnd.length`; base is the old `for` header) | S5 |
| walk | 1172-1174 | 6,237,500 | 4,250,000 | -1,987,500 | field invariant (`labelStart[c]`, `labelEnd[c]` never negative; base is the old label test, which held the compare itself) | S4 |

Left out: build-time guards (lines 497, 636-640, 700, 1459, under 700 Ir each); `enter`'s entry checks (lines 904-913), which refuse a real caller's range and so are not guards that never hold (900,000 at `04495bf8^`, 2,700,000 at `main`, +1,800,000); `match`/`lookup` line 859 (0 Ir).

By family, the net delta in the `noinline` build is: parallel array +15,137,500, loop-carried +2,262,500, cross-call +375,000, power-of-two mask +250,000, field invariant +212,500 (S4's two big rows are the walk tests whose old-side line also held the label compare, so they net negative; S4 still removes +2.2M of added guard lines it can delete).

Commands (`$S` is a scratch directory, `$OLD` a worktree of `04495bf8^` made with `git worktree add -f $OLD 04495bf8^`; each tree built with `npm run build`):

```sh
(cd $OLD && build/nish --link $S/old/r --profile speed -g --allow-panics bench/std-router.ts)
build/nish --link $S/new/r --profile speed -g --allow-panics bench/std-router.ts
for v in old new; do (cd $S/$v && valgrind --tool=callgrind --dump-instr=yes --callgrind-out-file=cg.out ./r); done   # speed totals: "refs" line
# noinline copy of each build's modules (the .ll files `--link` leaves in r.modules/)
for v in old new; do mkdir -p $S/$v/ni && cp $S/$v/r.modules/*.ll $S/$v/ni/
  sed -i -E '/^define /{/@nish\.(Router\.|routerDecode)/s/\) (#[0-9]+)/) noinline \1/}' $S/$v/ni/router.ll; done
(cd $OLD && bash scripts/build.sh $S/old/ni/std-router.ll $S/old/ni/router.ll $S/old/ni/http-fields.ll runtime/runtime.c -o $S/old/ni/r --profile speed -g)
bash scripts/build.sh $S/new/ni/std-router.ll $S/new/ni/router.ll $S/new/ni/http-fields.ll runtime/runtime.c -o $S/new/ni/r --profile speed -g
for v in old new; do (cd $S/$v/ni && valgrind --tool=callgrind --dump-instr=yes --callgrind-out-file=cg.out ./r
  callgrind_annotate --inclusive=no --threshold=100 cg.out); done   # self cost per function and per source line
```

Table 1's function rows are `callgrind_annotate`'s self cost per `nish.Router.<name>` and `nish.routerDecode`, summed by name; "rest of the program" is every other symbol. Table 2 is the self cost of each guard's lines in `std/net/router.ts` at `04495bf8^` and at `main`, matched by code, with the delta between them.

The parallel-array family dominates: +15.1M of the +18.2M guard delta (83%), spread over `walk`, `span`, `answer`, `pushPair`, `endpointFor` and `staticRoute`, so S5 holds most of the cost and S2 (loop-carried, +2.3M) comes next; S3 nets +0.4M. S4's gross added guard cost is +2.2M, about equal to S2's +2.3M, so the S2/S4 order can be read either way; S4's net (+0.2M) is lower only because walk 1172-1174 (-1,987,500) also held the old label compare, so that negative delta is not the guard's cost.

- **Owns:** `.claude/plans/router-prover-perf.plan.md` (this S1 section only).
- **Model:** sonnet.
- **Depends on:** nothing; runs beside S2.

## Router perf S2 — loop-carried bounds in while loops and conjunctive conditions

**passBound.** Today ([src/analysis/bounds.ts](../../src/analysis/bounds.ts), `passBound`):

```ts
const cond = unwrapBoundsParens(loop.children[1])
if (cond.kind !== NodeKind.Binary || (cond.text !== "<" && cond.text !== "<=")) { return toI64(-1) }
```

Walk a `&&` chain and take the bound from any conjunct of the form `i < e` / `i <= e` on the stepped local. Every conjunct holds inside the body, so this is sound. `accumulatorFacts` gains the `while` shape: the step is the body's last statement and no `continue` skips it.

**Per-pass counter.** A local `c` that is written only as `c = c + 1` (or `c += 1`), at most once on any path through one pass, and not written outside the loop after entry, satisfies `c ≤ c₀ + trips` where `trips` is the loop variable's range (`tEnd - end₀` for the router). With `tEnd ≤ target.length ≤ 2³¹-1` this bounds `segments + 1` and removes the overflow check. The fact replaces `forgetAcross`'s "unknown" for such a counter only. Any other write keeps today's behaviour.

**Router.** Delete the `segments < 0 || segments > 1073741821` guards in `descend` and `staticRoute`, the `end` floor, and the `routerDecode` length re-check once the goldens show the checks gone.

- **Owns:** `src/analysis/bounds.ts`, `std/net/router.ts`, `tests/cases/arr_bounds_while_*`, `tests/cases/arr_bounds_counter_*`, `tests/run.js`, `tests/std-panics.json`, `bench/instructions.json`, `tests/nish-cmp.js`, `tests/link/**`, `tests/wordings/**`, `docs/wp15-performance.md`, the docs that pin router line numbers (`docs/wp48-layout-survey.txt`, `docs/wp51-function-references.md`, `docs/wp68-shared-libraries.md`), and the generated files (`tests/self/goldens/checked/**`, `tests/differential/**`, `docs/reference/**`, `docs/IR_COOKBOOK.md`). Not this plan file.
- **Model:** default.
- **Depends on:** nothing; runs beside S1.

## Router perf S3 — facts that cross a call (callee exit facts)

Write the rule into docs/wp15-performance.md §2 first. The draft:

- A callee qualifies if it already takes entry facts (private method, or a module-local function whose every call site is visible).
- Its exit facts are the meet (intersection) of the facts holding on each `this.f` it writes and each value it returns, at every `return` and at the fall-through end. A path that throws contributes nothing, because the caller does not continue on it.
- At the call site, the caller takes the exit facts for fields the callee wrote. They hold until the next write to that field, or a call the prover cannot see into, which might write it.
- Recursion: a callee in a cycle gets no exit facts (no fixpoint in this stage).

Implement the meet in [src/analysis/ranges.ts](../../src/analysis/ranges.ts) next to the entry-fact join, and apply it in `src/analysis/bounds.ts` where a call's result is bound. The router's `enter()` writes the target start and end. After S3, `match`, `descend` and `staticRoute` drop their `tStart < 0 || tStart >= tEnd || tEnd > target.length` re-checks.

- **Owns:** `src/analysis/ranges.ts`, `src/analysis/bounds.ts`, `std/net/router.ts`, `tests/cases/arr_bounds_exit_fact*`, `tests/run.js`, `tests/std-panics.json`, `bench/instructions.json`, `tests/nish-cmp.js`, `tests/link/**`, `tests/wordings/**`, `docs/wp15-performance.md`, the router line-pin docs named in S2, and the generated files named in S2.
- **Model:** default.
- **Depends on:** S2 (both edit `src/analysis/bounds.ts` and `std/net/router.ts`).

## Router perf S4 — private field invariants through ranged integers

**Dropped** on the owner's decision (#2224, comment 7725835980, 2026-12-15). Its first run (#3175, closed not planned) found that ranged fields raise std-router from 148.7M to 153.5M instructions and add router.ts's first panic sites, and both fixes are `src/` changes. S6 runs without it. The text below is kept as the record of what was planned.

The constructor caps `maxSegments` at 1..256 and `maxParams` at 0..256, and `deepest` and `foundCount` never exceed them. Type those private fields `integer<0, 257>` (or the exact cap) and read them into ranged locals (`const deepest: integer<0, 257> = this.deepest`) on the hot path. The range type gives the floor and `maxIndex` with no prover change (WP31, [docs/wp31-ranged-integers.md](../../docs/wp31-ranged-integers.md) §8). A write to a ranged field adds an entry check, so compare the cachegrind count before and after. Keep the change only where the hot path reads more than it writes. Delete the `deepest > 1073741822` and `pushPair` `top` guards the types prove.

- **Owns:** `std/net/router.ts`, `tests/run.js`, `tests/std-panics.json`, `bench/instructions.json`, `tests/nish-cmp.js`, `tests/link/**`, `tests/wordings/**`, the router line-pin docs named in S2, and the generated files named in S2. No `src/` change.
- **Model:** default.
- **Depends on:** S3 (both edit `std/net/router.ts`).

## Router perf S5 — parallel arrays and stored indices

`walk`, `span`, `endpointFor` and `staticRoute` check one stored index against several arrays the router always grows together (`segStart`/`segEnd`; `firstChild`/`paramChild`/`wildChild`/`nextSibling`/`labelStart`/`labelEnd`; `endpointNext`/`routeMethod`). S1 says how much of the delta this is.

### Decision

The owner decided on 2026-11-25 (on issue 2225): **restructure the layout.** Pack each parallel-array group in std/net/router.ts (walk, span, endpointFor, staticRoute) into one array of records or one strided flat `i32` array, so one stored index checks one length. This is a std-only change with no new prover fact, so docs/wp15-performance.md §2.4 stands; record the outcome there in one paragraph. Choose records or a stride per group by the cachegrind count, and keep the one that costs less. S6's gate stays at or below 155,580,314.

The options not taken were a narrow equal-length prover fact (it reverses §2.4) and accepting the cost.

- **Owns:** `std/net/router.ts`, `tests/run.js`, `tests/std-panics.json`, `bench/instructions.json`, `tests/nish-cmp.js`, `tests/link/**`, `tests/wordings/**`, `docs/wp15-performance.md`, the router line-pin docs named in S2, and the generated files named in S2. No `src/` change.
- **Model:** default.
- **Depends on:** S4 (both edit `std/net/router.ts`). S4 was dropped, so S5 ran without it.

## Router perf S6 — gate and close out

Set std-router's baseline in [bench/instructions.json](../../bench/instructions.json) to CI's figure, which must be at or below 155,580,314. Remove the +4.3% exception from [.claude/plans/wp80-std-panics-examples.plan.md](../../.claude/plans/wp80-std-panics-examples.plan.md). Update [docs/LANGUAGE.md](../../docs/LANGUAGE.md) "Panic sites" and the guide page on panic checks to say what is now proved across `while` loops, calls to private methods and ranged fields (as run: loops and calls only, see below). Grep std/ for the remaining "does not follow a loop", "does not cross a call" and "never true" comments, and list which ones the new facts would cover as follow-up candidates (zlib, gzip, checksum, dns-resolver, ...). Do not edit them here; the list goes in the PR body.

If CI's std-router figure after S5 is above 155,580,314, do not raise the gate: stop and say so in the PR body, so the lead escalates it.

**As run without S4** (owner's decision on #2226, comment 7725885160, 2026-12-15). S2, S3 and S5 have merged and S4 was dropped, so:

- The gate already holds on main: `bench/instructions.json` has std-router at 148,631,405 (CI's figure, commit `b25fb1ef`) and no `raises` entry for it. Change the row only if CI's instructions table on this stage's head prints a different std-router figure below the tolerance band; otherwise leave the file alone and say so in the PR body with the figure CI printed.
- In the WP80 plan, close the exception: the `s6-router` todo's "+4.3% accepted on #2204" and the paragraph "One exception to rule 6, accepted on #2204" both say it is closed, with the figure main now holds and the stages that won it back (S2, S3, S5 of this plan). Leave every other WP80 stage's text alone: its router line pins (`routerOutside`, `routerNoRoute`) name functions later WP80 stages removed and are history.
- The docs describe only what merged: S2's facts (a bound read from any conjunct of a `while` condition's `&&` chain; a counter that rises at most once per pass, bounded by the trip count) and S3's callee exit facts (which callees qualify, which facts, and that a public or exported function never gives one). Each sentence cites the `tests/cases/` or `tests/link/` case that pins it, found in the tree, not taken from this plan. S5 changed the router's layout, not the prover, so it is not a prover fact; its outcome is in docs/wp15-performance.md §2.4 already. Say nothing about field invariants or ranged fields.
- The guide's panic-check page is the one a user reads for bounds proofs and `--deny-panics` (start from `docs/guide/language/arrays-and-strings.md` → "Bounds"); find it, and update that one page.
- Tick this plan's frontmatter todos for S6 `completed` when the work is done.
- Done-signals the verification line checks: the WP80 plan no longer contains `4.3% accepted` or `One exception to rule 6`; `docs/LANGUAGE.md` cites `arr_bounds_while_conj`, `arr_bounds_counter_per_pass` and `arr_bounds_exit_fact`; and `node tests/run.js guide` compiles every example the guide page gains. The follow-up list of `std/` comment sites goes in the PR body, one line per site (`file:line`, the phrase, the fact that would cover it or `none`).
- Rename no heading in `docs/LANGUAGE.md` or the guide, and keep the `--emit-panics` kinds table and the `map-seed` entry as they are: other files link to those anchors, and `node tests/run.js panics` reads that table and that entry.

- **Owns:** `bench/instructions.json`, `.claude/plans/wp80-std-panics-examples.plan.md`, `.claude/plans/router-prover-perf.plan.md`, `docs/LANGUAGE.md`, `docs/guide/**`, `docs/reference/**` (generated), `scalar.config.json` (generated routes only), and the generated files named in S2.
- **Model:** default. The docs must state the prover's rules exactly as `src/analysis/bounds.ts` and `src/analysis/ranges.ts` implement them, which is judgement, not a mechanical edit.
- **Depends on:** S2, S3 and S5, all merged. Not S4 (dropped).

## Out of scope

- Removing the same guards outside std/net/router.ts. S6 only lists them.
- A general interprocedural fixpoint, exit facts for public or exported functions, or facts that cross a module boundary.
- A `x & (len - 1)` mask fact for the `staticSlots` table, unless S1 shows it is a large share of the cost. If it is, it becomes a new stage.
- Library helpers (a checked-get or checked-add API). They would add a call around the same check.
- Changing the default checks, `--deny-panics`, or the NL9007 rule.

## Tests

- Golden IR cases under `tests/cases/`, mirroring the `arr_bounds_*` family: `arr_bounds_while_conj`, `arr_bounds_counter_per_pass` (S2) and `arr_bounds_exit_fact` (S3). Each has a `.ll`, an `llvm-as` pass and a native round trip. Each gets a negative that keeps its check: a counter rising twice per pass, a return path that breaks the exit fact, a public callee. Register them with `node tests/differential/goldens.js --update`.
- `tests/run.js` `performance` section: `perf_bounds_*` checks that the new facts remove the in-loop check, so NL9007 does not fire.
- `tests/link`: a cross-module case where an exported function's postcondition must not be taken, next to `tests/link/range_export*` and `tests/link/net_router_negative_range`.
- `tests/run.js` `std-panics`: the ratchet in `tests/std-panics.json` drops by the guards each stage deletes and never rises.
- `bench/instructions.json`: std-router falls in each stage that deletes a hot-path guard. Every count comes from CI's table, never a local run.

## Acceptance criteria

1. CI's instructions table shows std-router at or below 155,580,314 on main after S6, with no `raises` entry for it in `bench/instructions.json`.
2. `tests/std-panics.json` never rises across the run, and `std/net/router.ts` still compiles under `--deny-panics` (`node tests/run.js std-panics`).
3. The loop-carried, cross-call and parallel-array guards named in S2, S3 and S5 are gone from `std/net/router.ts` (the field-invariant guards stay: S4 was dropped on #2224).
4. Each new prover fact (S2's conjunct bound and per-pass counter, S3's exit facts) has a golden `tests/cases/` case with a `.ll`, and a negative that keeps its check.
5. No exit fact crosses a public or exported function or a module boundary (a `tests/link` case pins it), and docs/wp15-performance.md §2.4 stands with S5's outcome recorded.
6. The WP80 `s6-router` exception is removed, and docs/LANGUAGE.md "Panic sites" and the guide's panic-check page describe the new facts.
7. No other row of `bench/instructions.json` rises, and `src/` gains no NL9007 warning (`node tests/run.js selfhost`).
8. S1's per-function table sums to within 5% of 6,724,002.

## Verification

For each `src/` stage, before pushing:

```bash
npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
node tests/run.js performance
node tests/run.js selfhost
WASI_SYSROOT=/usr node tests/run.js wasi
node tests/run.js std-panics
node tests/run.js instructions
node tests/run.js link
node tests/self/goldens.js --update
NISH=build/nish bash docs/cookbook/regen.sh --check
node scripts/gen-reference.mjs --check
node tests/nish-cmp.js
bash scripts/bootstrap.sh --verify
```

Before merging, check that CI is green on every shard and that CI's std-router row is at or below the stage's target.
