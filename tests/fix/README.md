# Machine-applicable fixes

One case per fix a diagnostic carries, and one per shape that is refused a
fix, run by the "Machine-applicable fixes" block of `tests/run.js`
(`node tests/run.js fix`). The `fix` field and `nish --fix` are described in
[`AGENTS.md`](../../AGENTS.md#machine-readable-surfaces).

| Files | What the runner asserts |
| --- | --- |
| `<name>.ts` and `<name>.fixed.ts` | `--json` on the input reports at least one diagnostic with a `fix`; `nish --fix` on a copy of it exits 0 and leaves exactly the bytes of `<name>.fixed.ts`; and `<name>.fixed.ts` compiles with `--json`, exit 0 and no error object |
| `<name>.rounds` (optional) | how many rounds `--fix` takes: one `fixed <file>` line on stderr per round that rewrote the file |
| `<name>.ts` and `<name>.reviewed.ts` | a `port-` case of WP33 R5's review tier: `--json` on the input reports a diagnostic with a `review` and none with a `fix`; the `review` edits, applied the way `fix`'s are, leave exactly the bytes of `<name>.reviewed.ts`; `nish --fix` leaves the input byte-identical, since it applies `fix` alone; and `<name>.reviewed.ts` compiles with no `review`, `fix` or error left, no `<name>.code`, and an `.ll` byte for byte the input's. With `<name>.stdout`, the input prints it natively (skipped without clang) and `<name>.reviewed.ts` prints it under Node |
| `<name>.nofix.ts` | `--json` reports at least one diagnostic and none of them has a `fix` or a `review` key; `nish --fix` on a copy exits as the plain compile does and leaves the file byte-identical |
| `<name>.reviewed-keeps` (optional) | beside a `.reviewed.ts`: the `line:column` sites, one per line, of the `<name>.code` diagnostics whose own edit was declined (`port-div-assign-nested`'s `/=` around a reviewed `/`). Every other site of that code must carry a `review`, these none, and the reviewed file reports the code at exactly these sites; without the file, at none |
| `<name>.ll-lacks` (optional) | beside a `.reviewed.ts`: one `<function> <text>` per line, a check the input's IR must not hold in that function (`port-div-range` lists every function whose check its input skips: `addI32`'s overflow, `atI32`'s bounds and `sumU8`'s overflow; the unsigned `add` functions have no check to skip, and the others keep theirs), so a case about the edit keeping a proof fails when the proof is lost |
| `<name>.plain-exit` (optional) | the plain `--json` run's exit status, for either form above, default 1 (0 for a `port-` case, whose diagnostics are warnings); a program whose only diagnostics are warnings exits 0 |
| `<name>.code` | a code the plain `--json` run must report, so a case whose diagnostic stopped firing, or that another diagnostic now stops first, fails rather than passing with nothing to fix; beside a `.fixed.ts`, the fixed program must no longer report it. Required beside a `.nofix.ts`, optional beside a `.fixed.ts` |
| `<name>.stdout` (optional) | beside a `.fixed.ts`: the input and the fixed program are each linked and run, and both must print exactly this and exit with `<name>.run-exit` (default 0). Skipped without clang |
| `<name>/` | a case of several files, for what the command line decides: which files are named and which may be rewritten. `argv` lists the files `--fix` is given; every `x.ts` comes out as its `x.fixed.ts`, or byte-identical when there is none; `exit` (default 0) is `--fix`'s status; `rewrites` (optional) counts the `fixed <file>` lines on stderr. A case that exits 0 must then compile clean, and one that does not must still report the fix it was not allowed to apply. With `same-as-plain`, the report instead has to be byte for byte what a plain run (human and `--json`) prints about the files `--fix` leaves. `plain-exit` and `code` are the sidecars above, checked on the plain run (on the run after `--fix` under `same-as-plain`), and `code` is checked absent from the fixed program when `--fix` exits 0. `node-modules/` is copied as `node_modules/`, which git would ignore here |

A case is named in kebab-case for the family of rule it fixes — `eq-` for
loose equality, `expr-` for the expression checker's fixes, `decl-` for the
declaration and module passes, `port-` for the portability warnings, compiled
with `--warn-portability` — and a refused shape has `nofix` in its name.
Every fix and every shape that is refused one has a case here: there is no
line coverage for Nish, so this directory is the coverage gate.

The directory cases pin the driver in `src/diagnostics/fix.ts`: `eq-two-roots` (every
named root is loaded each round, even after one is refused), `eq-named-twice`
(a file named twice is rewritten once), `eq-import-not-named` (a fixable
module that is imported but not named is left alone) and `eq-package-named`
(a dependency is left alone even when it is named), `eq-unfixable-first`
(a root after a refused one is still fixed, but the report stops where a plain
run's stops) and `eq-missing-roots` (with two missing roots, the report names
the first, as a plain run does). Each was checked by
reverting the behaviour it pins and watching it fail.

Two cases pin how the driver drops a fix that overlaps. `guard-two-receivers`
has two NL9007s in one statement whose guards insert at the same offset: the
first is applied and the second dropped as overlapping it, and the next round
applies the other, so it takes two rounds. `decl-export-list-twice` is a fix
whose own edits overlap — `export { f, f }` asks for `export ` before `f` twice
— so it is dropped whole every round and the file is left as it was. Each fails
when its half of `acceptedEdits`'s overlap test is taken out. An edit
identical to one already accepted is not an overlap but the same change, made
once (`sameAsAny`); no fix makes such a pair since the `--unchecked-indexing`
migration was removed, so no case pins it.
`decl-fs-two-names` pinned the first half until #434: two names from a
missing `fs` are one NL3015 now, not two carrying the same edit.

The `guard-` cases are NL9007's, whose fix is a guard
before the statement that ends in `panic`, which the bounds analysis credits.
A fixed program compiles with no diagnostic left that carries a fix, which is
what keeps a guard the analysis did not credit from being inserted again every
round, and each fixed case's `code` is NL9007, which the fixed program must no
longer report. `guard-array` and `guard-out-of-range` run the program before and after
the fix: the same output in range, and status 1 out of range, from the
runtime's index error before and from the guard's panic after. A `u8`, `u16`
or `u32` index gets the upper end alone, `toU32(i) < toU32(xs.length)`, whose
type is its lower end (`guard-u8`, `guard-u16`, which runs out of range, and
`guard-u32`). Each refused shape — an `i64` or `u64` index (`toU32` would keep
a `u64`'s low bits), an access in a loop's condition or behind `? :`, `&&` or
`??`, a call before it in the statement, a statement that declares the index,
a `panic`, `toI32` or `toU32` the module declares, as a function, a parameter
or a local — has a case, and each fails when its refusal in `boundsGuardEdits`
(`src/checker/checker.ts`) is taken out. `guard-nofix-deny-panics` pins the last
refused shape: under `--deny-panics` the index is an error (NL2457), so the
program does not check and no warning's fix is applied.

Before `plain-exit`, a warning's fix could not have a case of the plain forms:
both needed a plain run that exits 1, which a program whose only diagnostics
are warnings never does, and `same-as-plain` compares the human report, where
a plain run that compiles prints `wrote <file>` and `--fix` does not. So a
warning's case was written as a directory with a second root, `seed.ts`,
whose loose equality is an error with a fix of its own. The plain run exits 1
on it; `--fix` fixes it in the first round, and a warning's fix is
applied only once the program checks, so the rounds after that apply the
warnings' fixes to `main.ts`, and the result must compile clean. A refused
shape is a `main.ts` with no `main.fixed.ts`, which `--fix` must leave
byte-identical. The runner cannot tell that it was reported at all — the
seed's fix satisfies its first check alone — so each refused shape's warning
is pinned, reason and all, by a `tests/wordings` case of its own: a build
that stops reporting the warning fails every one of those pins.

The `expr-truthy-` cases are the truthiness fixes: a condition (NL2188) takes
`!== 0`, `!== null` or `.length !== 0`, `!x` (NL2263) the same comparison
turned round, and a non-boolean operand of `&&` or `||` (NL2099) the
condition's comparison, but only where the whole is read for its truthiness —
a condition, or `!`'s operand — because elsewhere `tsc` hands on the operand
itself (`expr-nofix-logical-value`, `-argument`). A float, a `string | null`
and a class that cannot be `null` have no comparison, and an `&&` with one such
operand has no fix for the other either (`expr-nofix-logical-float`).

The `thread-` cases are the `nish/threads` fixes, each a refusal whose
replacement the source decides. `thread-using-scope` (NL2388) and
`thread-using-lock` (NL2465) turn a `const` bound to `scope()` or `m.lock()`
into `using`; a `let` is left alone (`thread-nofix-using-let-scope`, `-lock`),
since a binding that is assigned again is not one `using` can take.
`thread-destination` (NL2511) gives a `spawn` whose task answers a number or a
`boolean` the destination it lacks, `const answer = new Array<T>(1)` above the
scope's `using` and `, answer, 0` after the arguments; a `spawn` in a loop,
where one slot would be written by every task (`thread-nofix-destination-loop`),
and an answer that is not a number (`thread-nofix-destination-string`) get
none. Two such `spawn`s in one scope each get a slot of their own, `answer` and
`answer2`, over two rounds, since both write the line above the `using`
(`thread-destination-two`). `thread-capture-task` (NL2506) and `thread-capture-map` (NL2500) read a
`let` the arrow captures through a `const kNow = k` written just before the
statement, which is the value the arrow would have read when it ran; a `let`
another argument also names (`thread-nofix-capture-other-argument`) or one a
`for` header declares (`thread-nofix-capture-for`), where no statement before
the call is in the loop, keeps the refusal, and so does an arrow that assigns
the `let` itself (`thread-nofix-capture-assigned`, `-assigned-map`), whose write
would land on the `const`. Two statements in one block that capture the same
`let` are rewritten in one round from the same text, so each takes a name of
its own, `kNow` and `kNow2`, counted by the capturing arrows before it:
two `parallelMap`s (`thread-capture-two`), two `spawn`s in one scope
(`thread-capture-two-spawn`) and two in a loop's body
(`thread-capture-two-loop`). An arrow given to an ordinary function's
parameter gets the same fix (`fnarg-capture-let`, NL2585), and keeps the
refusal when it assigns the `let` (`fnarg-nofix-capture-assigned`).
`thread-hoist-channel` (NL2484)
moves an arrow that uses a `Channel` to a `const` of its own above the
top-level statement it is written in, named for the function and `Task`; an
arrow that captures (`thread-nofix-hoist-capturing`) or leaves a type out
(`thread-nofix-hoist-unannotated`) would not check at the top level, and one
in a method (`thread-nofix-hoist-method`) has no name to give the `const`,
since `Runner.run` is not an identifier, so it stays; a `parallelMap` body in
a method (`thread-nofix-hoist-method-map`) stays for the same reason. A
hoisted arrow is dedented to the top level line by line, except a line that
starts inside a template literal, whose spaces are part of its string
(`thread-hoist-template`, which prints 11, not the 7 of `one\ntwo`). Each input is an error, so none runs before its fix and none has a
`.stdout`; the fixed programs print 25, 42, `joined`, `joined`, 24, 66, 86, 31, 27, 3 and 11. The fixed
program imports `nish/threads`, which is why the runner compiles it with
`-o fixed/`: one `.ll` per module.

The `port-` cases are the review tier (WP33 R5): edits that make a
portability warning's site mean the same under Node, kept out of `fix`
because they change what the source says, though not what it compiles to.
NL8006, an integer `/` or `/=`, is wrapped in the conversion to its own type:
`toI32(a / b)`, `toU8`, `toU16` or `toU32`, which emits no instruction here
and truncates the double quotient under Node. `port-div-precedence` places
the call where precedence would otherwise move it (`a / b * c`, `-(a / b)`, a
call argument), `port-div-unsigned` covers the unsigned widths and
`port-div-assign` turns `q /= d + 1` into `q = toI32(q / (d + 1))`.
`port-div-assign-nested` keeps the `/=` as it is when its divisor holds a
`/`, at any depth (`q /= a / b`, `(a / b)`, `twice(a / b) + 2`), wrapping
only the inner `/`: a `/=` edit spanning the divisor would overlap that
one's. A comment before the `/=` declines it too, since the rewrite would
drop it. `port-div-range` puts a literal-divisor quotient under a checked
`+`, as an index and as a loop bound, for each conversion: the conversion
keeps the quotient's range, so each check the input skips stays skipped.
`port-div-ranged` divides a ranged operand, whose quotient is the base type,
and `port-div-chain` pins how edits compose: `a / b / c`'s two `toI32(` at
one offset nest. Each
prints the same natively and, reviewed, under Node. Declined, each with a
`port-nofix-` case: a division in a generic body (`-div-generic`), whose one
rewrite would serve every instantiation; `/=` on an element
(`-div-element`) or a field (`-div-field`), which the rewrite would evaluate
twice; `/=` on a ranged target (`-div-ranged`), whose type is the range; an
`i64` or `u64` division (`-div-i64`, `-div-u64`), which has no conversion
that is the identity here and a truncation under Node; a `/=` with a comment
before it (`-div-comment`), which the rewrite would drop; any division in a
module that binds the conversion's name as anything but the builtin
(`-div-shadow-local`, `-param`, `-function`, `-loop`, `-import`, `-scoped`,
`-member`), where the edit would call that binding; and every NL8007
(`-wrap`) and NL8008 (`-shift`) site, whose spellings either add an instruction here or saturate under Node
where the native value wraps. The reasons are `docs/LANGUAGE.md`'s, row by
row.

A fix is behaviour-preserving or it is not attached. When a new fix is in
doubt about a shape, the shape gets a `.nofix.ts` case rather than a guess.
