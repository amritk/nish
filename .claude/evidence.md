# Evidence: figures, baselines and security records

Read this before you quote a measurement or open a performance PR, before you
raise or lock in an instruction baseline, and before you write or change a
security record. The commands and formats live elsewhere:
[`bench/README.md`](../bench/README.md) for the benches and the instruction
counts, [`docs/security/README.md`](../docs/security/README.md#writing-a-record)
for the shape of a record. "A record states only what its code or its recorded
run does", under "Security records", binds `docs/BENCHMARKS.md` as well.

## Instruction counts

**Removing a panic site raises no instruction count.** A change that removes
or proves a `std/` panic site may not raise any count in
`bench/instructions.json`. Where the proof needs a slower form, teach the
prover instead, as #2303 did for `new Array` lengths and slice ranges; only
where that cannot be done, record the raise in the file's `raises` with a
measured reason (`node bench/run.mjs --instructions --update --raise <row>
--why "..."`; `bench/README.md` → "Raising a baseline"). CI's `lint` job runs
`scripts/instruction-raises.mjs` against the merge-base's file and fails on a
raise `raises` does not record.

**Only a rise fails the instructions check.** `node bench/run.mjs
--instructions --check` fails a row that rises past `bench/instructions.json`'s
tolerance; a fall only prints a note, and `--instructions --update` locks the
gain in. `--update` refuses a rise unless `--raise <row> --why <text>` names
it, which records a `raises` entry; `scripts/instruction-raises.mjs` fails a
raise with no entry.

In a cloud session, `node bench/run.mjs --instructions --check` is read
against the same check run at the base commit in the same container, never
against `bench/instructions.json` alone: the container's counts drift from the
committed baseline with no source change.

**A before/after is measured against the change's merge-base.** Instruction
counts, `.text` bytes, dhat heap and `raises` entries are compared with the
`main` the change branched from, never a fixed older commit, so a rise another
merge made is not charged to it.

A `std/` change that makes a counted bench program reach a module listed in
`bench/instructions-exempt.txt` takes that line out and lowers `EXEMPT_LINES`
in `tests/run.js` in the same PR: the `instruction-coverage` check fails on an
exemption a counted program reaches.

## Measurements

A `bench/*/README.md` that records a measurement follows the same rules as
`docs/BENCHMARKS.md`: each table names a commit `main` can reach, each "inside
the band" is checked against the band the run printed, and a mean over unlike
events (a checkpoint and a plain commit) is not quoted as a typical cost.

**A bench side is the code it names.** A side called an existing copy calls
the shipped function itself, with its callers' argument types and input
shapes, and the native kernel where one replaces it; a loop the bench wrote
says so. A claimed gain names its callers, found with `git grep` through
every wrapper, and a stage's gate names a bench that reaches the changed
function.

**A claimed gain can be rerun from `main`.** A bench a PR cites for a before/after figure takes `--base <compiler>` (as `bench/json-fields/run.mjs` does). The PR body names the CPU model and both sides by commits `main` can reach. A claim made for each change separately needs a switch for each change, because a squash merge drops the commits that separated them.

**A perf PR's body carries its own numbers.** For each claim, kept or
rejected, the body gives the interleaved table itself: the rounds (5 or
more), each side's median and spread, the A-vs-A band and the CPU target. A
one-round run is never the evidence, and a pointer to `docs/BENCHMARKS.md`
does not replace the table. The body also says "No API change" or links the
migration note.

**A gate is judged by the command it names.** When a plan or WP note gates a stage on a named script (`bench/techempower/run.sh`), the stage is met or missed by that script's unchanged output on `main`. A new harness, more rounds or a recounted metric may explain a miss, or propose a new gate for sign-off. It never turns the named gate into a pass.

**A measurement table states its own evidence.** A table a PR adds to
`docs/BENCHMARKS.md`, a `bench/*/README.md` or a WP note gives, in or under
the table, its rounds (5 or more, interleaved), each side's median and
spread, the A-vs-A band and the CPU model string, and the bench's default
`--rounds` is 5 or more: one cachegrind run is one round, not a table.

**A slower row past its band names its measured cause.** A perf PR whose
interleaved table leaves any workload slower than its A-vs-A band gives that
row's cachegrind per-call figure on both sides (or a layout check that moves
it back), never only "layout" or "noise", and names the `taskset` CPU it ran on.

**A settled follow-up links its answer.** A PR that settles a
`docs/BENCHMARKS.md` follow-up bullet edits that bullet to link the new
section.

## Security records

**A record states only what its code or its recorded run does.** In
`docs/security/*.md` and `docs/BENCHMARKS.md`, check each "only", "cannot"
and "never" against the code's real match (a seccomp row matches syscall
numbers, not descriptors), and each route, figure and command against what
was run. Every `docs/BENCHMARKS.md` table names the commit whose bench code
produced it, a commit `main` can reach (its own, or the PR's squash commit),
never a PR branch commit that a squash merge drops, and claims only the
fields that version prints. A per-second
maximum is quoted as a maximum, never as a typical cost. Each "up to",
"every" or "lower than" is checked against the table it summarises. A PR that
adds to those files or to a WP design note greps every `check(...)` string it
cites in `tests/run.js`, recomputes every figure from its source (the budget
constant, the script's printed output, the recorded run), and states in its
body how many it checked.

**A bound a record lists names the check that fails without it.** A new
row in `docs/security/*.md` that states a limit (a cap, a freed buffer, a
growth bound) cites the `tests/run.js` check or `tests/link` case that fails
when the limit is removed; a bound read only from the code goes under the
record's open findings as untested, not in its bounds table.

**Every property a security row states has its own failing check.** A
`Holds`, `Fixed` or `Decided` row in `docs/security/*.md` cites, for each
"never", "only", "none" or "as before" it states, the `tests/run.js` check
or `tests/link` case that fails when that property's guard is removed. A
claim that no other route reaches a resource lists the exported functions it
checked, and how many.

The citation rules above bind rows of `docs/security/*.md`. A limit a
`docs/guide/` page states needs no failing check of its own, and a row that
names a `tests/link` case and the `expected.out` line holding the value
already names its check.

**A record's claims and citations move together.** A PR that changes a
figure, a `file:line` or a claim in a `docs/security/*.md` record greps the
same record, its `docs/security/README.md` row and the `tests/run.js`
comments that cite it for the old text, and rereads the sentences on
either side of each edit for one the edit now contradicts. The index holds
no count of findings to update: `node scripts/security-counts.mjs` counts
them from the records.
