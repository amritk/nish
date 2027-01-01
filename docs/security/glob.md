# Security record: `nish/glob` — compiling glob patterns and walking a tree for them

The record of `nish/glob` (WP70 S6, #2045): the two readers of a pattern
(fast-glob 3.2's dialect and minimatch 3's), the table of states both compile
to, the match over it, and the walk of `globExpand`. It says what a pattern or
a tree may cost, where each cap is set, and the test that fails without it. It
was written with the code, in the pull request that added the module, and cites
functions rather than lines.

**Result.** One match is linear in the path, whatever the pattern: no
alternative is ever tried twice. A pattern compiles in memory its caps bound,
and one past a cap is refused with an error. A walk ends on a tree whose links
form a cycle, and on any other tree at a number of directories the caller may
set. Fuzzing the compile while it was written found an endless loop (GLOB-1)
and a panic (GLOB-2), both fixed before the module first shipped. Nothing is
open. What no test reaches is under [Untested](#untested).

The walk is **not** a sandbox: a pattern may name any path the process can
read ([Paths outside the root](#paths-outside-the-root)).

## Scope

| File | Functions |
| --- | --- |
| `std/glob.ts` | the readers `GlobFast` and `GlobMini`; the table they fill, `GlobTable`; `Glob` (`matches`, `viable`); `globCompile`, `minimatchCompile`; the walk `GlobWalk`, `GlobFrame`, `GlobNegative`; `globExpand`, `globExpandWithin` |
| `std/atoms/ascii.ts` | `isDigit`: the digits of a brace range and a word character, shared with the other parsers |

Out of scope: `readdirSync`, `isDirectorySync` and `realpathSync` themselves
([runtime.md](runtime.md)), and what a caller does with the files it is given.

## Threat model

The attacker writes the pattern (a ruleset's `overrides[].files`, a
command-line argument passed on from elsewhere), the path it is matched
against, or the tree that is walked (a repository somebody else wrote). A win
is any of:

- time superlinear in the path for a fixed pattern, or a compile whose time or
  memory the caps do not bound;
- a panic;
- a walk that does not end;
- an effect other than reading: a file written, a process or a connection.

Reading a directory the pattern names is not a win: that is what the caller
asked for.

## Findings

| Id | Severity | Where | Finding | Disposition |
| --- | --- | --- | --- | --- |
| GLOB-1 | Low | `GlobFast`, a group under `*` or `+` whose body starts with a wildcard | Found by random patterns before the module shipped: the pattern `*(?` followed by an unclosed group made the compile loop without end. | Fixed: the pattern is in the corpus of `tests/glob/corpus.js`, whose fixtures `node tests/run.js glob` compiles, and a seed in `tests/fuzz/corpus/glob/` |
| GLOB-2 | Low | `GlobFast`, unclosed groups and braces inside each other | Found the same way: `*(?({+}+(` panicked in the compile. | Fixed, with the same two tests |

## Limits

Each limit was removed on its own, and every check beside it failed, but for
the one check that names two limits, which fails when both are gone. A name that
holds ⟨dialect⟩ is one check for each of `fast` and `minimatch`; the others are
quoted as they print.

| Limit | Value | What it bounds | Checks that fail without it |
| --- | --- | --- | --- |
| `GLOB_MAX_STATES`, on the pattern's length | 10,000 bytes | the compile's input | "glob: the ⟨dialect⟩ dialect refuses more characters than the cap" |
| `GLOB_MAX_STATES`, on states (`GlobTable.state`) | 10,000 | memory, and the steps of a match for each character | "glob: the fast dialect refuses more states than the cap" |
| `GLOB_MAX_STATES`, on the nodes a minimatch pattern is read into (`GlobMini.node`) | 10,000 | memory of the compile | "glob: the minimatch dialect refuses letter ranges with more nodes than the cap"; for what follows a negation, "glob: the minimatch dialect refuses a negation before a long range" |
| `GLOB_MAX_STATES`, on the nodes read to spell out the braces inside a minimatch `[...]` or group (`spellOne`) | 10,000 in one pattern, with the next row | the time of multiplying them out | "glob: the minimatch dialect refuses a group never closed whose braces spell too many words" |
| `GLOB_MAX_STATES`, on the characters copied for each word after the first (`spellOne`) | 10,000 in one pattern, with the row above | the memory of the words | "glob: a class of 4901 words of 5000 characters is refused inside 512 MB", "glob: a group of 4901 words of 5000 characters is refused inside 512 MB"; without this row and the one above, "glob: the minimatch dialect refuses a class whose few words are longer together than the cap" |
| `GLOB_MAX_DEPTH`, in `GlobFast.parse` | 32 | recursion in the compile, and the passes of a match | "glob: the fast dialect refuses braces nested past the depth", "glob: the fast dialect refuses negations nested past the depth" |
| `GLOB_MAX_DEPTH`, on minimatch's braces (`GlobMini.expand`) | 32 | recursion in the compile | "glob: the minimatch dialect refuses braces nested past the depth" |
| `GLOB_MAX_DEPTH`, on minimatch's groups (`GlobMini.parse`) | 32 | recursion in the compile, and the passes of a match | "glob: the minimatch dialect refuses negations nested past the depth" |
| Closing braces read a second time | 1,000 | the rereads of a minimatch pattern whose braces do not pair | "glob: the minimatch dialect refuses closing braces that must be read again" |
| `GLOB_LONGEST`, on the ends of a minimatch range | 10^17 - 1 | arithmetic on the ends, which would wrap | "glob: the minimatch dialect refuses a range whose number is too long to compare" |
| `GLOB_NUMBER_WIDTH`, on a padded minimatch range | 30 characters | the digits a state reads | "glob: the minimatch dialect refuses a range padded past the width" |
| `GLOB_MAX_DIRECTORIES`, or `globExpandWithin`'s argument | 1,000,000 | directories one expansion reads | "glob: an expansion reads as many directories as its cap and refuses one more" |
| `GlobFrame.holds` | | a directory is not entered again below itself | "glob: a walk over a symlink cycle ends, and still follows a link that is not one" |

## Properties verified

**One match is linear in the path, whatever the pattern.** `Glob` walks the
path once and keeps one bit for each state, so a character costs at most
`GLOB_MAX_STATES * (GLOB_MAX_DEPTH + 1)` steps, and up to 30 characters more are
read for each state that is a number. A brace set is alternatives in
the table and `{1..100000}` is one state that reads a number. Pinned by:
"glob: a path four times as long takes less than eight times as long to match,
in the ⟨dialect⟩ dialect", which fails when the match reads the path again for
each character. "glob: twenty-two braces in a row, and three patterns that
backtrack, are compiled and matched inside ten seconds, in the ⟨dialect⟩ dialect"
bounds the same patterns' cost in the pattern. Both also run for minimatch with
`matchBase`, where the name says `matchBase`.

**`matches` and `viable` allocate nothing**, for any pattern and any path. The
bit sets are made by the compile. Pinned by: "glob: a match calls no function
outside the module, so it allocates nothing", which reads the emitted IR, and
its control "glob: the same walk over globCompile finds the allocator".
Compiling and expanding do allocate.

**Compiling and matching reach nothing, and expanding reaches `fs.read`
only.** Pinned by: `tests/link/std_glob_caps`, whose `expected.caps.json` is
the compiler's own report.

**The module has no panic site.** A module of the package compiles with every
check proved unless its row in `tests/std-panics.json` says otherwise, and
`std/glob.ts` has no row. Pinned by: `node tests/run.js std-panics`.

**A directory that may not be read is an error, never an empty directory**, so
an expansion does not silently leave files out. Pinned by:

- "glob: a directory that may not be read is an error, not an empty one", for
  the directory's own listing;
- "glob: in/sub/** is an error where the mode of "in" is 0, not an empty
  answer", the same for `in/f.ts` at mode 0, and for `in/**`, `in/sub/*` and
  `in/*/g.ts` at mode 444, for what lies below it;
- "glob: a root that is a file is an error" and "glob: a root that is not there
  is an error".

**A link that leads nowhere, or round to itself, is left out and is no error**:
there is no file behind it to miss. Pinned by: "glob: a link that leads nowhere
or round to itself is left out, and is no error".

**Files are answered under the real path of `root`**, so a caller that compares
answers with a root it wrote as a link resolves that root first. Pinned by:
"glob: a root that is a link is answered under its real path".

## Paths outside the root

`root` is where relative patterns start, not a boundary. An absolute pattern,
one with `..`, and a link inside the tree each lead out of it, as they do in
fast-glob, and the walk follows them. A program that takes patterns from
somebody it does not trust refuses those that start with `/` or hold a `..`
segment, and checks `realpathSync` of each file against its own root.

## Untested

- `GlobWalk.walk` treats a directory that is gone by the time it is read as
  empty. The `ENOTDIR` half is reached by "glob: a pattern under a file, or
  under nothing, finds no files"; the `ENOENT` half needs a race, and no test
  makes one.
- `GlobWalk.failed` lets `ENOTDIR` pass, for a directory that turns into a file
  between two reads of it. That needs a race too.
- `Glob.matches` answers false for a path of 2^30 bytes or more, under a
  negated pattern too. No test makes a path that long.
- The value of `GLOB_MAX_DIRECTORIES`: the check of the cap passes its own to
  `globExpandWithin`. A few links that point at one another make a tree of far
  more paths than directories, and a walk of one that reaches a million takes
  about a minute. A program that expands in a tree it does not trust passes a
  smaller limit.

## Tests

- `node tests/run.js glob` (`tests/glob/check.js`), which compares both
  dialects with outputs `scripts/gen-glob-fixtures.mjs` recorded. What
  minimatch matches is minimatch 3.1's own answer. What fast-glob matches is the
  answer of `micromatch.makeRe`, which fast-glob 3.2.12 compiles its patterns
  with; fast-glob itself answered only for the trees. Every known difference is
  in `tests/glob/known.js` with its reason, and `tests/glob/known.json` holds
  what `nish/glob` answers there, so a known difference that moves fails too.
- `tests/link/std_glob` and `tests/link/std_glob_caps`.
- The fuzz target `glob` (`tests/fuzz/targets/glob.ts`): three compiles of one
  pattern, a second match that must agree with the first, and `viable` for each
  directory above a match that a walk can spell. Its seeds hold GLOB-1's and GLOB-2's patterns.
