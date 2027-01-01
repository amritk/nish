# Reviewing a plan file

A plan file (`.claude/plans/<slug>.plan.md`) is not code, so no test fails
when it is wrong. A wrong plan is a wrong PR waiting to happen: a stage that
claims a form already compiles, adds a second spelling of something nish
already has, or makes a common program allocate on every call, and every
agent that picks the stage up builds it as written. This review runs on every
PR that adds or changes a plan file, before it merges.

The question the review asks of every stage is the one nish is built on:
**does this make nish slower, larger, or worse for memory, or does it make
bad code easier to write?** The rules should be strict enough that no one,
an LLM included, can write the bad program. Where a stage loosens a rule,
it states what the looser rule costs and who pays.

## Run the review

Read the plan, its design note, and every file and issue it cites. Then go
through the checks below for each stage, and write down every finding with
its evidence: the command you ran and what it printed, or the file and line.
A finding you did not reproduce is a question, not a finding.

The review is adversarial. Try to break each claim; do not look for reasons
it might be fine.

## The checks

### Every claim is true today

- **Probe each "compiles", "refuses", "panics" or "prints" with the seed.**
  Write the snippet, run `build/seed/bin/nish file.ts -o out.ll` (or the
  stage's command), and read the result. A plan that says a form is refused
  when it compiles, or the reverse, rewrites that line.
- **Probe each "runs unchanged under Node" with Node 22**, the version CI
  pins, and with `node --experimental-strip-types` where the stage relies on
  erasure: a form that needs a transform (an `enum`, a parameter property, a
  `namespace`) is not erasable.
- **Check every path against the tree.** `src/` moved; a plan
  written before a move names files that are gone. `git ls-files <path>`.
- **Check every cited issue, PR, diagnostic code and test name exists**
  and says what the plan says it does.

### Nothing gets slower, larger or hungrier

- **Hidden allocation.** A class or object returned by value calls
  `nish_alloc_struct` on every call; there is no struct return. A stage that
  returns a pair, a tuple, an iterator object or a record from a hot function
  names that cost, or uses `nish/pair` or out-parameters. Copies (a spread, a
  `slice` taken to read one element, a string built to compare) count too.
- **Hidden quadratic forms.** `shift`, `unshift`, `splice` and head-tail
  recursion (`[x, ...rest]`) are O(n) per call, so the loop around them is
  O(n²). A stage that adds one says how the common loop avoids it, or keeps
  it refused and names the linear rewrite (a head index, `filter`,
  `toSpliced`).
- **Size.** A stage that adds runtime code, a `std/` module or a per-type
  instantiation says what it adds to `.text` and which budget
  (`tests/runtime-budgets.js`, `bench/instructions.json`) moves.
- **The bench gate reaches the code.** A stage claiming a speed or size
  outcome names a bench that calls the changed function, with its callers'
  argument shapes.

### One spelling per concept

- **No second spelling.** nish already has `private`, annotations,
  `satisfies`, `nish/pair`, string enums and `readonly` fields. A stage that
  accepts `#x`, a parameter property, `as T`, a tuple or `as const` adds a
  second way to write the same program, and a second way is a second thing
  every reader, reviewer and LLM must know. The default answer is to keep the
  form refused with a diagnostic that names the one spelling.
- **A refusal names its rewrite.** Every form a stage keeps refused gets a
  diagnostic that says what to write instead, and a row in the plan's
  kept-refusals table (as WP107 S10 has) with that rewrite.

### The types say what the bytes do

- **Strings are UTF-8 bytes, not UTF-16 code units.** Any stage touching
  `at`, `charAt`, `charCodeAt`, `codePointAt`, `length`, `padStart`,
  `padEnd`, `split("")`, `trim` (and its whitespace set) or an index into a
  string states which unit it counts and where nish and Node disagree.
- **`T | null` exists only for pointer types.** A stage that makes a
  primitive nullable, or relies on truthiness, contradicts the language.
- **Panics are refused by default.** A stage that adds a panic site says
  whether `bounds.ts` proves it, and a new `std/` panic site is guarded where
  a `--deny-panics` caller can reach it.

### Untrusted input and spec order

- **A decoder of untrusted input** (hex, base64, a parser, a codec over
  secret bytes) has a constant-time core where the bytes may be secret, and a
  `Result`, never a panic, on bad input.
- **Spec-defined order is kept.** `Set` and `Map` iterate in insertion
  order; a stage that implements a spec'd method follows the spec's order and
  edge cases, and says where it does not.

### The pins it will move

- A stage that moves panic sites says how twins keep their `file:line:col`
  (blank the old form in place rather than deleting lines).
- A stage that edits `std/` lists the line-move pins, the nish-cmp `DECLARED`
  entries (`tests/nish-cmp/`) and `bench/instructions.json` rows it will move
  ([`selfhost.md`](./selfhost.md#the-goldens) → "The goldens",
  [`evidence.md`](./evidence.md#instruction-counts) → "Instruction counts").
- A stage that retires a negative test confirms the test is really retired
  (the form now compiles) and not just renamed.
- **A stage that adds diagnostics reserves their codes**, so that another stage
  built at the same time does not take them. The body of the plan has one line
  for each such stage, unwrapped and in exactly this form, with the stage's id:

  ```markdown
  **Reserves codes:** NL2956, NL2957 (stage id)
  ```

  Take the codes from the last line `node scripts/gen-diagnostic-codes.mjs`
  prints: the next in each band that neither `src/diagnostics/codes.ts` nor a
  plan holds. The line stays when the stage is done.

### Decisions

- **Each open question is a decision block** with options, a recommendation
  and a default if it is skipped, and the stage issue carries
  `needs-decision`.
- **The recommendation is the strict option** unless the plan shows the
  looser one costs nothing a user pays for. "TypeScript accepts it" is not a
  reason on its own.
- **A decided block records who decided and when**, and the stage's todos,
  goal and verification agree with the answer.

## Check the file itself

```bash
node -e 'const y=require("yaml");const s=require("fs").readFileSync(process.argv[1],"utf8");y.parse(s.split(/^---$/m)[1])' .claude/plans/<slug>.plan.md
node docs/check-links.mjs
node scripts/gen-diagnostic-codes.mjs --check
```

All exit 0. The last fails when two lines reserve one code, or when a
`Reserves codes` line is not in the form above.

## Record the result

The PR body has a **Plan review** section that lists each finding and what
the PR did about it (fixed in the plan, turned into a decision block, or
left with a reason), or says "no findings" and lists the checks run.
A finding the owner must answer becomes a decision block in the plan and a
`needs-decision` label on the stage issue; the PR can merge with the
decision open, because the default-if-skipped answer is the strict one.
