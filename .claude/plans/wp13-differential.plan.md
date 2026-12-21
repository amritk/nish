---
name: WP13 — differential testing against Node
overview: The native-against-Node oracle runs from frozen rewrites. Programs added after stage0 was removed, and the fuzzer's programs, are compared with Node by WP33 R4's --emit-ts differential instead (tests/differential/emit-ts.js, fuzz.js --emit-ts), so the one open item, a second rewriter driven by --emit-checked, is cancelled as superseded.
spec: docs/wp13-differential.md
priority: 80
labels: [deferred]
issue: 1864
stages:
  - id: s2-emit-checked-rewriter
    title: WP13 S2 — a rewriter driven by --emit-checked for programs added after stage0 was removed
    goal: A rewriter typed by stage1's --emit-checked dump produces the JavaScript for programs listed in tests/differential/goldens/unfrozen.txt, so they are compared with Node again and the fuzz comparison with Node is restored.
    verification: node tests/differential/goldens.js && node tests/differential/run.js --quick && npm run lint
    status: cancelled
    labels: [deferred]
    issue: 1921
    todos:
      - id: s2-scope-note
        content: Write the scope and cut line for the rewriter in docs/wp13-differential.md under "Not in this package", naming which unfrozen programs it must cover first — see WP13 S2 — a rewriter driven by --emit-checked
        status: cancelled
      - id: s2-rewriter
        content: Add a rewriter to tests/differential/ that reads the --emit-checked dump and applies the rewrite rules table, replacing the hand-frozen store for new programs — see WP13 S2 — a rewriter driven by --emit-checked
        status: cancelled
      - id: s2-unfreeze
        content: Move programs out of tests/differential/goldens/unfrozen.txt as the rewriter covers them, regenerating with tests/differential/goldens.js --update — see WP13 S2 — a rewriter driven by --emit-checked
        status: cancelled
      - id: s2-fuzz-node
        content: Restore the fuzz comparison with Node in tests/differential/fuzz.js using the new rewriter — see WP13 S2 — a rewriter driven by --emit-checked
        status: cancelled
---

# WP13 — differential testing against Node

## Context
Stage 1 landed: the native-against-Node oracle runs from frozen rewrites (`tests/differential/goldens/rewrites.txt`) and the seed-against-HEAD IR fuzzer. See [the design note](../../docs/wp13-differential.md). Its one open item, S2, is cancelled: WP33 R4 restored both comparisons it was for, so building it now would add a second Node oracle for the same programs.

## WP13 S2 — a rewriter driven by --emit-checked for programs added after stage0 was removed
**Cancelled, superseded by WP33 R4.** Spec: [design note, "Not in this package"](../../docs/wp13-differential.md#not-in-this-package).
The original rewriter (`tests/differential/rewrite.js`) was typed by stage0's checker and went with stage0 (#150). Every program added since has no frozen rewrite (`tests/differential/goldens/unfrozen.txt`, 942 programs on 2026-12-21). The stage's two goals are now met another way:

- **The corpus.** `tests/differential/emit-ts.js` builds every whole program the WP13 harness discovers natively, writes it out with `nish --emit-ts` by the same compiler, runs that under Node and compares stdout, stderr and exit status byte for byte. The unfrozen programs are in it. A program that disagrees must be listed in `tests/differential/emit-ts-known.txt` (86 programs), and the run fails on any program outside the list that disagrees and on a listed one that now agrees. `tests/run.js`'s emit-ts section runs it on every CI run (`tests/run.js`, the `corpus` spawn in `dealtHere("emitTs")`).
- **The fuzzer.** `node tests/differential/fuzz.js --emit-ts` compares 200 generated programs natively and under Node in CI's `nish-cmp` job (`.github/workflows/ci.yml`, "HEAD's native build and its --emit-ts output agree on random programs"), and every verdict but an agreement fails.

A rewriter driven by `--emit-checked` would be typed by the same checker that `--emit-ts` reads, so it would not be a more independent oracle; it would be a second tool for the same comparison. Reopen only with a disagreement class `--emit-ts` cannot reach, named with a program.
Out of scope (roadmap "Not planned"): fuzzing `f64`/`i64` programs.
