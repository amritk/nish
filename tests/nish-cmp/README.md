# Declared `nish-cmp` differences

`tests/nish-cmp.js` compiles the corpus with the last release and with this
tree and fails on any byte that differs, unless a declaration says the change
meant it. **Each change declares its differences in one file here**, named
after the change (kebab-case, `.js`). Do not add to the `DECLARED` list in
`tests/nish-cmp.js`: that is one place every pull request conflicts in, and it
holds only entries written before this directory existed.

```js
const changelog = "String concatenation now calls `nish_str_concat2`"
const why = "one sentence somebody is willing to sign, in their own words"

export const declared = [
  { program: "tests/cases/str_concat.ts", file: "str_concat.ll", changelog, why },
  { program: "tests/link/words/main.ts", file: "text.ll", changelog, why },
]
```

- `program` and `file` are both required: one entry for each file that moves,
  spelled as the failing run prints it. `file` is `exit` when one compiler
  refuses the program.
- `changelog` is words of the release note, matched against `CHANGELOG.md` and
  the notes pending for the next release. For an unreleased change that is the
  pull request's subject as the generator renders it: no scope, first letter
  raised, no `(#N)`. The squash subject has to keep these words.
- `why` is printed beside every difference the entry covers.
- A change that rewrites a line across the whole corpus can give an `undo`
  instead of a `program` and `file`: a function that turns this tree's text back
  into the release's. It covers a file only when the result is equal.
- `declared` is the file's only export. A file may compute its list, but it must
  not import `tests/nish-cmp.js`, which is waiting for it to load.

The run stops before it compiles anything if something here would not be loaded
(another extension, a subdirectory, a file that throws), or if an entry is
malformed, or if two entries give the same `program`, `file` and `changelog`. A
repeated `undo` is not refused, because two functions cannot be compared; the
second one is reported as unused.

An `undo` that matches covers a difference first, wherever it is declared. After
that, these files are read before `DECLARED`, in name order, and the first entry
that names the difference covers it. Another entry here for the same place still
has its `changelog` words checked.

**When a change has been released, delete its file.** The release is then the
compiler being compared against, so its entries match nothing, and a full run
prints `note: nothing differs at …` with the file's name for each.
