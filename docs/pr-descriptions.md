# Pull request descriptions

Every pull request's description carries a block that a script writes from the
commits: what is proven about the change, what is only tested, and every
changed line that nothing covers. CI builds the block again and fails when one
byte of it differs, so what it says is not the author's opinion of their own
work.

Only the block is checked. Everything else in a description is the author's
text, and so is the intent the block repeats.

## Reading the block

Every section is always there, and says `none` when it is empty. Each changed
line is in exactly one section. A number with a minus sign is a deleted line,
counted in the file as it was before the change.

| Section | What it says | What it does not say |
| --- | --- | --- |
| INTENT | What the author says the change is for. | That the change does it. Nothing checks this line. |
| PROVEN | The [claims](../claims/README.md) this change touches, each proven for every input during this run. The lines listed are those where every breakage the script tried made a claim false. | That a line is right. The claim is proven; the breakages are a test of whether the claim notices that line. |
| CLAIMS CHANGED | Each claim that was added, edited or deleted, with its old and new text, and each gap in `claims/survivors.json` that somebody accepted by hand. | That the new claim is as strong as the old one. |
| OUTPUT CHANGED | Each change of compiler output the pull request declares under `tests/nish-cmp/`, with the reason given for it. | That the reason holds. `nish-cmp` in CI refuses a change that is not declared. |
| TESTED ONLY | Changed functions that a contract calls, generated files that CI compares byte for byte, and the test programs that import a changed module. | That a test checks the changed line. It calls the function or compares the file. |
| NOT COVERED | Every other changed line. | That the line is wrong. Nothing here says anything about it. |

Where to spend your time:

1. **NOT COVERED** is the list to review. Compiler and runtime code,
   documentation, tests, comments and most deleted lines are always in it.
2. **CLAIMS CHANGED** comes next. A proof is worth what its claim says, and a
   claim can be made weaker. A weaker helper shows up under each claim that
   uses it.
3. **PROVEN** rests on the wording of the claim, on vector's model of Nish, and
   on z3, the Nish compiler and LLVM. When the pull request changes the
   compiler, the runtime or the version of vector, the block says so: the proofs
   were read through the code under review.

## Writing the block

A description starts with one line that says what the change is for, then a
blank line, then the block. Everything else goes below the block:

```markdown
Intent: Refuse a QUIC packet number the receiver cannot recover.

<!-- nish-pr-block:start -->
<!-- nish-pr-block:end -->

## Summary
```

Nothing else may stand above the block, because it could hide it: a comment, a
code fence or a folded section swallows whatever follows. For the same reason the
intent is plain text, without Markdown: letters, digits, spaces and the
punctuation of a sentence.

Below the block, write each heading with `#`. An HTML tag from `<h1>` to `<h6>`
is refused there, whatever it says and even in code, because its text cannot be
checked against the names of the block's sections.

The pull request template starts that way. Write the intent, commit, push, and
let the script fill the block in:

```sh
git fetch origin
node scripts/pr-block.mjs --pr 123
```

Run it again after every push and after every merge of `main`, because both can
move lines. It replaces the block and leaves the rest of the description as it
was.

| Command | What it does |
| --- | --- |
| `node scripts/pr-block.mjs --intent "…"` | prints the block, before there is a pull request |
| `node scripts/pr-block.mjs --pr 123` | writes the block into that pull request |
| `node scripts/pr-block.mjs --check body.md` | checks the block in a file, as CI does |
| `node scripts/pr-block.mjs --needs` | says whether this change reaches a claim |

All of them compare with `origin/main` unless `--base` names something else;
`--pr` takes the branch the pull request merges into. When a claim is involved
they also need the compiler in `build/nish` and the prover that
`bash scripts/fetch-vector.sh` builds.

## When the check is red

The check is `generated description`, from
[`pr-description.yml`](../.github/workflows/pr-description.yml). It prints the
first line that differs and the command that fixes it.

| The message | What to do |
| --- | --- |
| the block is not the one this change gives | Run the script again. A push or an edit by hand came after the last time. |
| the body has no block | Run the script; it adds the block below the `Intent:` line. |
| the body needs one block, and its markers … once each | Delete every copy of the block and every marker, and run the script again. |
| the description has to start with one line "Intent: …", then one blank line, then the block | Move everything that is above the block below it, and leave one line and one blank line. The script writes nothing until the start is right. |
| the intent holds a character that is not plain | Write the line without that character: no code spans, links or tags. |
| a heading below the block carries the name of one of its sections, or may | Rename your heading, so that nobody takes it for a checked one. A heading with a `<table>` or an entity such as `&copy;` in it is refused as well. |
| a heading below the block is an HTML tag, and it has to be written with # | Write the heading with `#`. When the tag is only an example in code, say it without the angle brackets. |
| too many lines of = or - below one paragraph to check | Put a blank line above the line of `=` or `-` that it names. |
| no block for a claim that does not hold for every input | Fix the code or the claim. There is no block while one is not proven. |
| the block is … characters and the limit is 60000 | Split the pull request. The list is never cut short. |

The check lets two kinds of pull request through. Dependabot cannot run a
command, so its block goes into the summary of the run. The Release PR has its
release notes as its description.
