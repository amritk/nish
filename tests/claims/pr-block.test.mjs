// Exercises scripts/pr-block.mjs on small repositories with a base and a head
// commit, built here because CI checks this one out without its history.
//
//   node --test 'tests/claims/*.test.mjs'
//
// Where a test is about which section a line goes to, the prover is a stub that
// answers what the test says. The last tests run the real one, and need
// `bash scripts/fetch-vector.sh` and `npm run build`.
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { after, test } from "node:test"
import { copyTree, mutantsOf, readClaimFile } from "../../scripts/claims.mjs"
import { readBody, replaceBlock } from "../../scripts/pr-block/body.mjs"
import { buildBlock, needsClaims } from "../../scripts/pr-block/build.mjs"
import { countDiff, readDiff } from "../../scripts/pr-block/git.mjs"
import { END, fence, inline, Refusal, START } from "../../scripts/pr-block/text.mjs"

const ROOT = path.resolve(import.meta.dirname, "..", "..")
const SCRIPT = path.join(ROOT, "scripts/pr-block.mjs")
// What the machine's own git settings say must not decide a test.
process.env.GIT_CONFIG_GLOBAL = os.devNull
process.env.GIT_CONFIG_NOSYSTEM = "1"
const TEMP = fs.mkdtempSync(path.join(os.tmpdir(), "nish-pr-block-test-"))
after(() => fs.rmSync(TEMP, { recursive: true, force: true }))

const git = (root, ...args) => {
  const identity = ["user.name=t", "user.email=t@example.com", "commit.gpgsign=false"]
  const { status, stdout, stderr } = spawnSync(
    "git",
    [...identity.flatMap((setting) => ["-c", setting]), ...args],
    { cwd: root, encoding: "utf8" }
  )
  assert.equal(status, 0, `git ${args.join(" ")}: ${stderr}`)
  return stdout.trim()
}

/** Writes `files` under `root`: a text, a buffer, undefined to delete, or a function given the path. */
const write = (root, files) => {
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(root, name)
    if (typeof content === "function") {
      content(file)
    } else if (content === undefined) {
      fs.rmSync(file)
    } else {
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(file, content)
    }
  }
}

const commit = (root, files) => {
  write(root, files)
  git(root, "add", "-A")
  git(root, "commit", "-q", "--allow-empty", "-m", "a commit")
}

/** A repository whose branch `base` holds `before`, and whose current commit lays `after` on it. */
const makeRepo = (before, later) => {
  const root = fs.mkdtempSync(path.join(TEMP, "repo-"))
  git(root, "init", "-q", "-b", "main")
  commit(root, { "package.json": `{ "type": "module" }\n`, ...before })
  git(root, "branch", "base")
  commit(root, later)
  return root
}

/** A prover that proves everything and kills every mutant, unless `verdict` or `result` says otherwise. */
const stub = ({ verdict = () => "PROVEN", result = () => "killed" } = {}) => ({
  prove: async (root, files) =>
    files.map((file) => {
      const { claims } = readClaimFile(file, fs.readFileSync(path.join(root, file), "utf8"))
      return { file, problems: [], verdicts: claims.map((name) => ({ name, verdict: verdict(name) })) }
    }),
  mutate: async (root, { name }) => {
    const mutants = mutantsOf(MATH, fs.readFileSync(path.join(root, MATH), "utf8"), name)
    return { mutants: mutants.map((mutant) => ({ ...mutant, result: result(mutant) })), problems: [] }
  },
})

const build = (root, { intent = "Say what it is for.", tools = stub() } = {}) =>
  buildBlock({ root, base: "base", intent, tools })

const NAMES = ["INTENT", "PROVEN", "CLAIMS CHANGED", "OUTPUT CHANGED", "TESTED ONLY", "NOT COVERED"]

/** The text under each heading of a block, by the heading's name. */
const sectionsOf = (block) => {
  const parts = block.split(/^### /m).slice(1)
  return Object.fromEntries(parts.map((part) => [NAMES.find((name) => part.startsWith(name)), part]))
}

const assertIn = (block, section, ...texts) => {
  for (const text of texts) {
    const holders = Object.entries(sectionsOf(block)).filter(([, part]) => part.includes(text))
    assert.deepEqual(
      holders.map(([name]) => name),
      [section],
      `${text} in\n${block}`
    )
  }
}

const refusal = (pattern) => (error) => {
  assert.ok(error instanceof Refusal, error.stack)
  assert.match(error.message, pattern)
  return true
}

const MATH = "std/math.ts"
const MATH_TEXT = `/** Whether a byte is a space or a tab. */
export const isBlank = (c: i32): boolean => {
  const isSpace = c === 32
  return isSpace || c === 9
}

// Half, rounded down.
const half = (n: i32): i32 => n >> 1

/** A quarter. */
export const quarter = (n: i32): i32 => {
  // Twice the half.
  return half(half(n))
}
`
const CLAIM = "claims/math.ts"
const CLAIM_TEXT = `import { isBlank } from "nish/math"

// Which bytes count.
const isByte = (c: i32): boolean => c >= 0 && c < 256

export const blankIsSpaceOrTab = (c: i32): boolean => !isByte(c) || isBlank(c) === (c === 9 || c === 32)
`
const CONTRACT = JSON.stringify({
  target: { module: "nish/math" },
  functions: [{ name: "quarter", module: "nish/math" }],
  clauses: [
    { id: "Q-1", check: { equal: [{ call: "quarter", args: [8] }, 2] } },
    { id: "Q-2", check: { call: "quarter" } },
  ],
})
const TREE = { [MATH]: MATH_TEXT, [CLAIM]: CLAIM_TEXT, "contracts/quarter.json": CONTRACT }

const swap = (text, from, to) => {
  assert.equal(text.split(from).length, 2, `the text holds ${from} once`)
  return text.replace(from, () => to)
}

/** The fixture with one edit to its module, as a repository. */
const mathRepo = (from, to) => makeRepo(TREE, { [MATH]: swap(MATH_TEXT, from, to) })

const SPACE_LINE = ["const isSpace = c === 32", "const isSpace = 32 === c"]

// ---------------------------------------------------------------- the table

test("rule 1: a line whose every mutant is killed is under PROVEN, and its old text is not", async () => {
  const block = await build(mathRepo(...SPACE_LINE))
  assertIn(block, "PROVEN", "- std/math.ts: 3\n", "`blankIsSpaceOrTab` (claims/math.ts), about `isBlank`")
  assertIn(block, "NOT COVERED", "- std/math.ts: -3\n", "NOT COVERED: 1 line in 1 file")
})

test("a line both proven and called by a contract is under PROVEN", async () => {
  const contract = JSON.parse(CONTRACT)
  contract.clauses.push({ id: "B-1", check: { call: "isBlank", args: [32] } })
  const tree = { ...TREE, "contracts/blank.json": JSON.stringify({ ...contract, functions: [] }) }
  const block = await build(makeRepo(tree, { [MATH]: swap(MATH_TEXT, ...SPACE_LINE) }))
  assertIn(block, "PROVEN", "- std/math.ts: 3\n")
  assertIn(block, "TESTED ONLY", "`isBlank` is called by contracts/blank.json: B-1")
})

for (const result of ["survived", "undecided"]) {
  test(`a mutant that is ${result} moves its line out of PROVEN`, async () => {
    let isFirst = true
    const answer = (mutant) => {
      const isOdd = isFirst && mutant.where === "std/math.ts:3"
      isFirst &&= !isOdd
      return isOdd ? result : "killed"
    }
    const block = await build(mathRepo(...SPACE_LINE), { tools: stub({ result: answer }) })
    assertIn(block, "NOT COVERED", "- std/math.ts: 3, -3\n")
  })
}

test("rule 1 takes no line of a covered function that holds no mutant", async () => {
  const block = await build(mathRepo("  return isSpace", "  // A tab as well.\n  return isSpace"))
  assertIn(block, "NOT COVERED", "- std/math.ts: 4\n")
})

test("rule 2: the lines of a changed claim, added, edited and deleted", async () => {
  const added = "export const tabIsBlank = (c: i32): boolean => c !== 9 || isBlank(c)\n"
  const more = await build(makeRepo(TREE, { [CLAIM]: `${CLAIM_TEXT}\n${added}` }))
  assertIn(more, "CLAIMS CHANGED", "`tabIsBlank` (claims/math.ts), added", "- claims/math.ts: 8\n")
  assertIn(more, "NOT COVERED", "- claims/math.ts: 7\n")

  const edited = await build(makeRepo(TREE, { [CLAIM]: swap(CLAIM_TEXT, "c === 9 || c === 32", "true") }))
  assertIn(edited, "CLAIMS CHANGED", "(claims/math.ts), edited", "- claims/math.ts: 6, -6\n")

  const fewer = makeRepo({ ...TREE, [CLAIM]: `${CLAIM_TEXT}${added}` }, { [CLAIM]: CLAIM_TEXT })
  assertIn(await build(fewer), "CLAIMS CHANGED", "`tabIsBlank` (claims/math.ts), deleted", "claims/math.ts: -7\n")
})

test("rule 2: a helper made weaker shows up under the claim that uses it", async () => {
  const weaker = makeRepo(TREE, { [CLAIM]: swap(CLAIM_TEXT, "c < 256", "c < 1") })
  const { "CLAIMS CHANGED": section } = sectionsOf(await build(weaker))
  assert.match(section, /`blankIsSpaceOrTab` \(claims\/math\.ts\), edited/)
  assert.match(section, /Old:[\s\S]*c < 256[\s\S]*New:[\s\S]*c < 1\n/)
  assert.match(section, /- claims\/math\.ts: 4, -4/)
})

test("rule 2: an import renamed to another function changes the claim", async () => {
  const other = makeRepo(TREE, { [CLAIM]: swap(CLAIM_TEXT, "{ isBlank }", "{ quarter as isBlank }") })
  const { "CLAIMS CHANGED": section } = sectionsOf(await build(other))
  assert.match(section, /Old:[\s\S]*import { isBlank }[\s\S]*New:[\s\S]*import { quarter as isBlank }/)
})

const gap = (over) => ({
  function: "isBlank",
  line: "const isSpace = c === 32",
  change: "`===` to `<=`",
  occurrence: 1,
  result: "survived",
  reason: "Nobody minds.",
  ...over,
})
const gaps = (...entries) => `${JSON.stringify(entries, null, 2)}\n`

test("rule 2: an accepted gap, added, edited and deleted, with its reasons", async () => {
  const file = "claims/survivors.json"
  const one = gaps(gap({}))
  const add = await build(makeRepo(TREE, { [file]: one }))
  assertIn(add, "CLAIMS CHANGED", "Gaps accepted by hand:", "- added: isBlank", "survived, because: Nobody minds.")
  assertIn(add, "CLAIMS CHANGED", "- claims/survivors.json: 2-9\n")
  assertIn(add, "NOT COVERED", "- claims/survivors.json: 1, 10\n")
  const edit = await build(makeRepo({ ...TREE, [file]: one }, { [file]: gaps(gap({ reason: "It is fine." })) }))
  assertIn(edit, "CLAIMS CHANGED", "old: survived, because: Nobody minds.", "new: survived, because: It is fine.")
  const gone = await build(makeRepo({ ...TREE, [file]: one }, { [file]: gaps() }))
  assertIn(gone, "CLAIMS CHANGED", "- deleted: isBlank")
})

const declaredFile = (...entries) => `// Why.\nexport const declared = [\n${entries.join("\n")}\n]\n`
const entryLine = (why, program = "tests/cases/a.ts", file = "a.ll") =>
  `  { program: "${program}", file: "${file}", changelog: "a note", why: "${why}" },`

test("rule 3: a declaration spelled out is under OUTPUT CHANGED", async () => {
  const root = makeRepo(TREE, { "tests/nish-cmp/new.js": declaredFile(entryLine("It is shorter.")) })
  const block = await build(root)
  const entry = "- It is shorter. (tests/nish-cmp/new.js)\n  - programs: tests/cases/a.ts; files: a.ll\n"
  assertIn(block, "OUTPUT CHANGED", entry, "- tests/nish-cmp/new.js: 3\n")
  assertIn(block, "NOT COVERED", "- tests/nish-cmp/new.js: 1-2, 4\n")
})

test("rule 3: a computed declaration is shown, and its lines are not covered", async () => {
  const text = `const changelog = "a note"
const why = ["It", "is"].join(" ")
export const declared = ["a", "b"].map((name) => ({ program: name, file: "a.ll", changelog, why }))
`
  const block = await build(makeRepo(TREE, { "tests/nish-cmp/new.js": text }))
  assertIn(block, "OUTPUT CHANGED", "  - programs: a, b; files: a.ll\n")
  assertIn(block, "NOT COVERED", "- tests/nish-cmp/new.js: all 3 lines\n")
})

const HIDING_ENTRIES = [
  ["code in its changelog", 'changelog: (globalThis.hidden = 1, "a note"), why: "It is."'],
  ["code in its arch", 'changelog: "a note", arch: String(globalThis.hidden = "x64"), why: "It is."'],
  ["a list in its arch", 'changelog: "a note", arch: [globalThis.hidden = "x64"].join(), why: "It is."'],
  ["a call in its changelog", 'changelog: changelog.trim(), why: "It is."'],
  ["a function in its arch", 'changelog, arch: () => "x64", why: "It is."'],
  ["a template in its changelog", 'changelog: `${changelog}`, why: "It is."'],
  ["a name for its reason", 'changelog, why: changelog'],
  ["a field written twice", 'changelog: String(globalThis.hidden = 1), changelog: "a note", why: "It is."'],
  ["a name for a field the block does not list", 'changelog, why: "It is.", note: changelog'],
]

for (const [what, fields] of HIDING_ENTRIES) {
  test(`rule 3 leaves the line of a declaration with ${what}, as the block does not show it`, async () => {
    const entry = `  { program: "a", file: "a.ll", ${fields} },`
    const text = `const changelog = "a note"\n${declaredFile(entry)}`
    const block = await build(makeRepo(TREE, { "tests/nish-cmp/new.js": text }))
    assertIn(block, "OUTPUT CHANGED", "  - programs: a; files: a.ll\n")
    assertIn(block, "NOT COVERED", "- tests/nish-cmp/new.js: all 5 lines\n")
  })
}

test("rule 3 takes a declaration whose note or machine is the name of a constant", async () => {
  const entry = (program, fields) => `  { program: "${program}", file: "a.ll", ${fields}, why: "It is." },`
  const entries = [entry("a", "changelog"), entry("b", "changelog: changelog"), entry("c", "changelog, arch")]
  const text = `const changelog = "a note"\nconst arch = "x64"\n${declaredFile(...entries)}`
  const block = await build(makeRepo(TREE, { "tests/nish-cmp/new.js": text }))
  assertIn(block, "OUTPUT CHANGED", "- tests/nish-cmp/new.js: 5-7\n")
  assertIn(block, "NOT COVERED", "- tests/nish-cmp/new.js: 1-4, 8\n")
})

test("rule 3 leaves a computed program beside a rule that undoes the change", async () => {
  const undo = '  { undo: (text) => text, changelog: "a note", why: "Renamed." },'
  const spare = 'export const spare = { program: String(globalThis.hidden = 1), changelog: "a note", why: "Renamed." }\n'
  const block = await build(makeRepo(TREE, { "tests/nish-cmp/new.js": declaredFile(undo) + spare }))
  assertIn(block, "NOT COVERED", "- tests/nish-cmp/new.js: all 5 lines\n")
})

test("declarations with the same reason print it once, and every program and file of them", async () => {
  const entries = [
    entryLine("Shared.", "one", "a.ll"),
    entryLine("Shared.", "one", "b.ll"),
    entryLine("Shared.", "two", "a.ll"),
    entryLine("Its own.", "two", "b.ll"),
    entryLine("Shared.", "three", "a.ll"),
    entryLine("Shared.", "three", "b.ll"),
  ]
  const block = await build(makeRepo(TREE, { "tests/nish-cmp/new.js": declaredFile(...entries) }))
  const shared = `- Shared. (tests/nish-cmp/new.js)
  - programs: one, three; files: a.ll, b.ll
  - programs: two; files: a.ll
`
  assertIn(block, "OUTPUT CHANGED", shared, "- Its own. (tests/nish-cmp/new.js)\n  - programs: two; files: b.ll\n")
  assert.equal(block.split("Shared.").length, 2)
})

test("a declaration that undoes the change is shown with its rule, as code", async () => {
  const entry = '{ undo: (text) => text.replace("a", "### b"), changelog: "a note", why: "Renamed." }'
  const block = await build(makeRepo(TREE, { "tests/nish-cmp/new.js": declaredFile(entry) }))
  const shown = `- any program, by a rule that undoes the change: Renamed. (tests/nish-cmp/new.js)
  \`\`\`js
  (text) => text.replace("a", "### b")
  \`\`\`
`
  assertIn(block, "OUTPUT CHANGED", shown)
  assertIn(block, "NOT COVERED", "- tests/nish-cmp/new.js: all 4 lines\n")
})

test("a declaration the base already has is not shown again", async () => {
  const before = { ...TREE, "tests/nish-cmp/old.js": declaredFile(entryLine("An old one.")) }
  const moved = { "tests/nish-cmp/old.js": undefined, "tests/nish-cmp/new.js": before["tests/nish-cmp/old.js"] }
  const { "OUTPUT CHANGED": section } = sectionsOf(await build(makeRepo(before, moved)))
  assert.match(section, /^OUTPUT CHANGED\nnone\n/)
})

test("rule 4: a line of an exported function a contract calls is under TESTED ONLY, and a comment is not", async () => {
  const block = await build(mathRepo("  // Twice the half.\n  return half(half(n))", "  // Two bits.\n  return n >> 2"))
  assertIn(block, "TESTED ONLY", "`quarter` is called by contracts/quarter.json: Q-1, Q-2", "std/math.ts 13\n")
  assertIn(block, "NOT COVERED", "- std/math.ts: 12, -12 to -13\n")
})

test("rule 5: a generated file is under TESTED ONLY, with the command that compares it", async () => {
  const before = { ...TREE, "docs/reference/a.md": "one\ntwo\n" }
  const later = { "docs/reference/a.md": "one\n2\nthree\n", "demos/manifest.json": "{}\n" }
  const block = await build(makeRepo(before, later))
  assertIn(block, "TESTED ONLY", "`node scripts/gen-reference.mjs --check`", "a.md: 2 lines added, 1 deleted")
  assertIn(block, "TESTED ONLY", "- demos/manifest.json: 1 line added, 0 deleted")
  assertIn(block, "NOT COVERED", "NOT COVERED: 0 lines in 0 files")
})

test("rule 5 takes only a generated file that a command compares whole", async () => {
  const names = ["self/goldens/checked/a.ll", "differential/goldens/a.ts"].map((name) => `tests/${name}`)
  const files = [...names, "docs/site/break/manifest.json"]
  const block = await build(makeRepo(TREE, Object.fromEntries(files.map((file) => [file, "a\n"]))))
  assertIn(block, "TESTED ONLY", `- ${files[0]}: 1 line added, 0 deleted`)
  assertIn(block, "NOT COVERED", ...files.slice(1).map((file) => `- ${file}: all 1 line\n`))
})

test("a module a contract names that is gone or became a link is not covered", async () => {
  const gone = await build(makeRepo(TREE, { [MATH]: undefined, [CLAIM]: undefined }))
  assertIn(gone, "NOT COVERED", "- std/math.ts: ")
  const linked = await build(makeRepo({ ...TREE, [CLAIM]: "" }, { [MATH]: link("../package.json") }))
  assertIn(linked, "NOT COVERED", "- std/math.ts: 1, ")
})

// ------------------------------------------------- what rule 6 takes

const chmod = (mode) => (file) => fs.chmodSync(file, mode)
const link = (to) => (file) => {
  fs.rmSync(file, { force: true })
  fs.symlinkSync(to, file)
}

const UNCOVERED = [
  ["a deleted line outside a claim", { [MATH]: swap(MATH_TEXT, "// Half, rounded down.\n", "") }, "std/math.ts: -7"],
  ["a comment", { [MATH]: swap(MATH_TEXT, "// Half,", "// The half,") }, "std/math.ts: 7, -7"],
  ["a blank line", { [MATH]: swap(MATH_TEXT, "}\n\n//", "}\n\n\n//") }, "std/math.ts: 7"],
  ["a private helper", { [MATH]: swap(MATH_TEXT, "n >> 1", "n / 2") }, "std/math.ts: 8, -8"],
  ["the compiler", { "src/main.ts": "export const a = 1\n" }, "src/main.ts: all 1 line"],
  ["the runtime", { "runtime/nish.c": "int a;\nint b;\n" }, "runtime/nish.c: all 2 lines"],
  ["documentation", { "docs/a.md": "# PROVEN\n" }, "docs/a.md: all 1 line"],
  ["a changed test", { "tests/suite/a.js": "check()\n" }, "tests/suite/a.js: all 1 line"],
  ["a file of a kind nobody knows", { "what.xyz": "a\n" }, "what.xyz: all 1 line"],
  ["a file without a last newline", { "a.txt": "a\nb" }, "a.txt: all 2 lines"],
  ["a binary file", { "a.bin": Buffer.from([0, 1, 2]) }, "a.bin (binary)"],
  ["a mode change", { [MATH]: chmod(0o755) }, "std/math.ts (mode changed from 100644 to 100755)"],
  ["a symlink", { "a-link": link("package.json") }, "a-link: all 1 line (symlink)"],
  ["an empty file", { "empty.txt": "" }, "empty.txt (empty file)"],
  [
    "a file that became a symlink",
    { [CLAIM]: undefined, "contracts/quarter.json": link("../package.json") },
    "contracts/quarter.json: 1, -1 (symlink, mode changed from 100644 to 120000)",
  ],
  [
    "a file that attributes call binary",
    { ".gitattributes": "*.txt binary\n", "a.txt": "hidden\n" },
    "a.txt: all 1 line",
  ],
]

for (const [what, later, row] of UNCOVERED) {
  test(`rule 6 takes ${what}`, async () => {
    const block = await build(makeRepo(TREE, later))
    assert.ok(sectionsOf(block)["NOT COVERED"].split("\n").includes(`- ${row}`), block)
  })
}

test("a submodule is listed although the tree tells git to ignore it", async () => {
  const modules = '[submodule "sub"]\n\tpath = sub\n\turl = ./sub\n\tignore = all\n'
  const root = makeRepo({ ".gitmodules": modules }, {})
  // Nothing is checked out at `sub`, as in a clone without its submodules.
  fs.mkdirSync(path.join(root, "sub"))
  for (const [message, digit] of [["old", "1"], ["new", "2"]]) {
    git(root, "update-index", "--add", "--cacheinfo", `160000,${digit.repeat(40)},sub`)
    git(root, "commit", "-q", "-m", message)
    if (message === "old") {
      git(root, "branch", "-f", "base")
    }
  }
  assert.equal(countDiff(root, "base", "HEAD"), 2)
  assertIn(await build(root), "NOT COVERED", "- sub: 1, -1 (submodule)\n")
})

test("lines that git counts and the block does not list exit 2", () => {
  const root = makeRepo({}, { "a.txt": "a\n" })
  const bin = fs.mkdtempSync(path.join(TEMP, "bin-"))
  const real = spawnSync("which", ["git"], { encoding: "utf8" }).stdout.trim()
  const script = `#!/bin/sh
case " $* " in *" --numstat "*) printf '2\\t0\\ta.txt\\0' ;; *) exec ${real} "$@" ;; esac
`
  fs.writeFileSync(path.join(bin, "git"), script, { mode: 0o755 })
  const env = { PATH: `${bin}${path.delimiter}${process.env.PATH}` }
  const { status, stderr } = runScript(root, ["--base", "base", "--intent", "a"], env)
  assert.equal(status, 2)
  assert.match(stderr, /has 2 changed lines and the block places 1/)
})

test("a tree without a claim or a contract gives a block", async () => {
  const block = await build(makeRepo({}, { "a.txt": "a\n" }))
  for (const name of ["PROVEN", "CLAIMS CHANGED", "OUTPUT CHANGED", "TESTED ONLY"]) {
    assert.match(sectionsOf(block)[name], /\nnone\n/)
  }
  assertIn(block, "NOT COVERED", "- a.txt: all 1 line\n")
})

test("test programs that changed or reach a changed module are counted and take no line", async () => {
  const use = `import { quarter } from "nish/math"\nconsole.log(quarter(8))\n`
  const before = { ...TREE, "tests/cases/use.ts": use, "tests/link/words/main.ts": `import "./use"\n` }
  const many = Array.from({ length: 25 }, (_, i) => [`tests/cases/many${i}.ts`, use])
  const tree = { ...before, "tests/link/words/use.ts": use, ...Object.fromEntries(many) }
  const block = await build(
    makeRepo(tree, { [MATH]: swap(MATH_TEXT, "// Half,", "// The half,"), "tests/cases/use.out": "2\n" })
  )
  assertIn(block, "TESTED ONLY", "- 27: tests/cases/many0.ts,", ", and 7 more")
  assertIn(block, "NOT COVERED", "- std/math.ts: 7, -7\n", "- tests/cases/use.out: all 1 line\n")
})

// ------------------------------------------------- what is proven again

test("a claim that is not PROVEN gives no block", async () => {
  for (const verdict of ["BOUNDED", "REFUTED", "TRIVIAL", "UNKNOWN"]) {
    const tools = stub({ verdict: () => verdict })
    await assert.rejects(
      build(mathRepo(...SPACE_LINE), { tools }),
      refusal(new RegExp(`blankIsSpaceOrTab is ${verdict}`))
    )
  }
})

test("a claim the prover says nothing of gives no block", async () => {
  const tools = { ...stub(), prove: async () => [] }
  await assert.rejects(build(mathRepo(...SPACE_LINE), { tools }), refusal(/got no verdict/))
})

test("a problem the prover names gives no block", async () => {
  const tools = stub()
  const prove = async (...args) =>
    (await tools.prove(...args)).map((result) => ({ ...result, problems: ["holds of nothing"] }))
  await assert.rejects(
    build(mathRepo(...SPACE_LINE), { tools: { ...tools, prove } }),
    refusal(/claims\/math\.ts: holds of nothing/)
  )
})

test("a change to the compiler proves every claim again and names them", async () => {
  assert.equal(needsClaims(makeRepo(TREE, { "runtime/nish.c": "int a;\n" }), "base"), true)
  const root = makeRepo(TREE, { "src/main.ts": "export const a = 1\n" })
  const block = await build(root)
  assertIn(block, "PROVEN", "does not change, proven again:\n- `blankIsSpaceOrTab` (claims/math.ts)")
  assertIn(block, "PROVEN", "through this pull request's own compiler")
  assert.equal(needsClaims(root, "base"), true)
})

test("the compiler is needed only when a claim is in question", () => {
  assert.equal(needsClaims(makeRepo(TREE, { "docs/a.md": "a\n" }), "base"), false)
  assert.equal(needsClaims(mathRepo("// Half,", "// The half,"), "base"), true)
  assert.equal(needsClaims(makeRepo(TREE, { ".vector-version": "1\n" }), "base"), true)
})

// ------------------------------------------------- every line, once

/** Numbers that look random and are the same on every run. */
const makeRandom = (seed) => {
  let state = seed
  return (below) => {
    state = (Math.imul(state, 1103515245) + 12345) & 0x7fffffff
    return (state >> 8) % below
  }
}

/** Files as lists of slots, each with the texts it can hold; "" leaves the slot out. */
const SLOTS = {
  [MATH]: [
    ["", "/** A comment. */\n"],
    ["export const isBlank = (c: i32): boolean => {\n"],
    ["", "\n", "  // Inside.\n"],
    ["  const isSpace = c === 32\n", "  const isSpace = 32 === c\n", "  const isSpace = c > 31 && c < 33\n"],
    ["  return isSpace || c === 9\n", "  return c === 9 || isSpace\n"],
    ["}\n"],
    ["", "\n", "const unused = 1\n"],
    ["export const quarter = (n: i32): i32 =>\n"],
    ["  n >> 2\n", "  (n >> 1) >> 1\n", "  // Two bits.\n  n >> 2\n"],
  ],
  [CLAIM]: [
    [`import { isBlank } from "nish/math"\n`],
    ["", "\n", "// A note.\n"],
    ["const nine = 9\n", "const nine = 3 * 3\n"],
    ["export const tab = (): boolean => isBlank(nine)\n", "export const tab = (): boolean => isBlank(9)\n"],
    ["", "\n", "export const space = (): boolean => isBlank(32)\n"],
  ],
  "tests/nish-cmp/one.js": [
    [`const note = "a note"\n`],
    ["", "// Why.\n"],
    ["export const declared = [\n"],
    [`${entryLine("One.")}\n`, `${entryLine("Uno.")}\n`],
    ["", `${entryLine("Two.", "tests/cases/b.ts")}\n`, `${entryLine("Three.", "c")} // Odd.\n`],
    ["]\n"],
  ],
  "claims/survivors.json": [
    ["[\n"],
    [`  ${JSON.stringify(gap({}))}`, `  ${JSON.stringify(gap({ reason: "So." }))}`],
    ["", `,\n  ${JSON.stringify(gap({ occurrence: 2 }))}`, ","],
    ["\n]\n"],
  ],
  "docs/reference/a.md": [["a\n"], ["", "b\n"], ["c\n", "d\n"]],
  "docs/a.md": [["", "a\n"], ["", "-- a/b\n"], ["", "++ b/c\n", "@@ -1 +1 @@\n"], ["", "last"]],
}

const pick = (random) =>
  Object.fromEntries(
    Object.entries(SLOTS).map(([file, slots]) => [
      file,
      slots.map((texts) => texts[random(texts.length)]).join(""),
    ])
  )

const expand = (text) =>
  text.split(", ").flatMap((part) => {
    const [, sign, from, to = from] = /^(-?)(\d+)(?:(?:-| to -)(\d+))?$/.exec(part)
    const numbers = Array.from({ length: to - from + 1 }, (_, i) => Number(from) + i)
    return numbers.map((number) => `${sign}${number}`)
  })

/** The `file:line` of everything the block lists, read from what it prints. */
const printedLines = (block) =>
  block.split("\n").flatMap((row) => {
    const whole = /^- (\S+): all (\d+) lines?$/.exec(row)
    if (whole !== null) {
      return expand(`1-${whole[2]}`).map((line) => `${whole[1]}:${line}`)
    }
    const some = /^(?:- (\S+):| {2}Lines: (\S+)) (-?\d+(?:(?:-| to -)\d+)?(?:, -?\d.*)?)$/.exec(row)
    return some === null ? [] : expand(some[3]).map((line) => `${some[1] ?? some[2]}:${line}`)
  })

/** What a plain walk over the two texts finds: the lines git's own hunk headers name. */
const changedLines = (root, file) => {
  const patch = git(root, "diff", "--no-renames", "-U0", "base", "HEAD", "--", file)
  const headers = [...patch.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)]
  return headers.flatMap(([, oldFrom, oldCount = 1, newFrom, newCount = 1]) => [
    ...Array.from({ length: Number(oldCount) }, (_, i) => `${file}:-${Number(oldFrom) + i}`),
    ...Array.from({ length: Number(newCount) }, (_, i) => `${file}:${Number(newFrom) + i}`),
  ])
}

test("over generated diffs, every changed line is in exactly one section", async () => {
  const random = makeRandom(4565)
  const contract = { "contracts/quarter.json": CONTRACT }
  const seen = new Set()
  for (let round = 0; round < 24; round++) {
    const root = makeRepo({ ...contract, ...pick(random) }, pick(random))
    const block = await build(root, {
      tools: stub({ result: () => ["killed", "killed", "killed", "survived", "undecided"][random(5)] }),
    })
    const listed = Object.keys(SLOTS).filter((file) => !file.startsWith("docs/reference/"))
    const expected = listed.flatMap((file) => changedLines(root, file))
    assert.deepEqual(printedLines(block).sort(), expected.sort(), block)
    for (const [name, text] of Object.entries(sectionsOf(block))) {
      if (printedLines(text).length > 0) {
        seen.add(name)
      }
    }
  }
  assert.deepEqual([...seen].sort(), NAMES.slice(1).sort(), "the generated diffs reach every section")
})

test("git's list, its patch and its counts agree on every kind of change", () => {
  const before = { "a.txt": "a\n", "b.txt": "b\n", "c.bin": Buffer.from([0]), "d.txt": "d" }
  const root = makeRepo(before, {
    "a.txt": link("b.txt"),
    "b.txt": undefined,
    "c.bin": "now text\n",
    "d.txt": "d\n",
    "a name \"quoted\"\tä.txt": "x\n",
  })
  const files = readDiff(root, "base", "HEAD")
  const count = files.reduce((sum, { lines }) => sum + lines.length, 0)
  assert.equal(count, countDiff(root, "base", "HEAD"))
  assert.deepEqual(
    files.map(({ file, status }) => [file, status]),
    [
      ['a name "quoted"\tä.txt', "A"],
      ["a.txt", "T"],
      ["b.txt", "D"],
      ["c.bin", "M"],
      ["d.txt", "M"],
    ]
  )
})

test("the lines are counted the way they are listed, where git's answer depends on the context", () => {
  // git trims a long common tail only when it shows no context, and then pairs
  // these lines differently: 12 changed lines, where its default says 10.
  const text = (letters) => [...letters].map((letter) => `${letter.repeat(200)}\n`).join("")
  const root = makeRepo({ a: text("abcdefghijklbmnopqrs") }, { a: text("bbbbijklbmnopqrs") })
  const shown = git(root, "diff", "--numstat", "base", "HEAD")
  assert.equal(shown, "3\t7\ta", "git no longer answers differently, so this case tests nothing")
  const [{ lines }] = readDiff(root, "base", "HEAD")
  assert.equal(lines.length, 12)
  assert.equal(countDiff(root, "base", "HEAD"), 12)
})

test("the same commits give the same bytes twice, from two directories and under other git settings", async () => {
  const root = makeRepo(
    { ...TREE, ...pick(makeRandom(1)), [CLAIM]: CLAIM_TEXT },
    { ...pick(makeRandom(2)), [CLAIM]: CLAIM_TEXT }
  )
  const copy = fs.mkdtempSync(path.join(TEMP, "clone-"))
  git(copy, "clone", "-q", root, ".")
  git(copy, "branch", "base", "origin/base")
  for (const setting of ["diff.noprefix=true", "diff.algorithm=patience", "diff.renames=copies", "color.ui=always"]) {
    git(copy, "config", ...setting.split("="))
  }
  const [once, twice, elsewhere] = [await build(root), await build(root), await build(copy)]
  assert.equal(once, twice)
  assert.equal(once, elsewhere)
})

// ------------------------------------------------- copied text

const ATTACKS = [
  ["a heading", "### PROVEN"],
  ["a closing tag", "</details><h3>PROVEN</h3>"],
  ["backticks", "``````"],
  ["an opening comment", "<!-- PROVEN"],
]

/** Each place a pull request's own text is copied from, as a repository and an intent holding `text`. */
const PLACES = {
  Intent: (text) => ({ intent: text, root: makeRepo(TREE, { "a.txt": "a\n" }) }),
  "a comment inside a claim": (text) => ({
    root: makeRepo(TREE, {
      [CLAIM]: `${CLAIM_TEXT}\nexport const other = (): boolean => {\n  /*\n${text}\n  */\n  return isBlank(9)\n}\n`,
    }),
  }),
  "a survivor's reason": (text) => ({
    root: makeRepo(TREE, { "claims/survivors.json": gaps(gap({ reason: `A\n${text}\nB` })) }),
  }),
  "a why": (text) => ({
    root: makeRepo(TREE, { "tests/nish-cmp/new.js": declaredFile(entryLine(`A\\n${text}\\nB`)) }),
  }),
  "a file name": (text) => ({
    root: makeRepo(TREE, { [`docs/${text.replaceAll("/", "∕")}\n### PROVEN\n.md`]: "a\n" }),
  }),
}

/** The lines of a block that Markdown would read, so not those in a code fence. */
const outsideFences = (block) => {
  let open
  return block.split("\n").filter((line) => {
    const ticks = /^\s*(`{3,})/.exec(line)?.[1]
    if (open !== undefined) {
      const isEnd = ticks === line.trim() && ticks.length >= open.length
      open = isEnd ? undefined : open
      return false
    }
    open = ticks
    return ticks === undefined
  })
}

for (const [place, make] of Object.entries(PLACES)) {
  for (const [what, text] of ATTACKS) {
    test(`${what} in ${place} opens no section`, async () => {
      const { root, intent } = make(text)
      const lines = outsideFences(await build(root, { intent }))
      const headings = lines.filter((line) => /^\s*#/.test(line))
      assert.deepEqual(
        headings.map((line) => NAMES.find((name) => line.startsWith(`### ${name}`))),
        NAMES
      )
      assert.equal(lines.at(-1), END, "nothing is left in a code fence")
      const prose = lines.slice(1, -1).join("\n")
      assert.doesNotMatch(prose.replaceAll("<!-- -->", ""), /<|(?<!\\)`{3}/)
    })
  }
  test(`a marker of the block in ${place} gives no block`, async () => {
    for (const marker of [START, END, "<!--  NISH-PR-BLOCK : end -->"]) {
      const { root, intent } = make(marker)
      await assert.rejects(build(root, { intent }), refusal(/holds a marker of this block/))
    }
  })
}

/** What splits a reference, so that GitHub does not link it or notify anybody. */
const CUT = "<!-- -->"

test("nothing copied names a person, an issue, an address or a commit to GitHub", () => {
  const references = [
    ["see octo/repo#12", `see octo/repo#${CUT}12`],
    ["GH-4562, gh-1", `GH${CUT}-4562, gh${CUT}-1`],
    ["https://a.example/b", `https:${CUT}//a.example/b`],
    ["WWW.a.example", `WWW${CUT}.a.example`],
    ["a@b.example", `a@${CUT}b.example`],
    ["mailto:a@b.example", `mailto${CUT}:a@${CUT}b.example`],
    ["from 0123abc on", `from 0123ab${CUT}c on`],
    ["F".repeat(40), `${`FFFFFF${CUT}`.repeat(6)}FFFF`],
    ["github.com/octo/repo/issues/12", `github.com/octo/repo/issues/${CUT}12`],
    ["https://github.com/octo/repo/pull/12", `https:${CUT}//github.com/octo/repo/pull/${CUT}12`],
    ["octo/repo/discussions/7", `octo/repo/discussions/${CUT}7`],
    ["CVE-2026-1234, ghsa-abcd-efgh-ijkm", `CVE${CUT}-2026-1234, ghsa${CUT}-abcd-efgh-ijkm`],
    ["_https://a.example_ _GH-1", `\\_https:${CUT}//a.example\\_ \\_GH${CUT}-1`],
    ["# PROVEN", `\\#${CUT} PROVEN`],
    ["#", "\\#"],
    ["abcdef, xabcdef0 and a<b&c", "abcdef, xabcdef0 and a&lt;b&amp;c"],
  ]
  for (const [text, shown] of references) {
    assert.equal(inline(text), shown)
  }
})

test("a character that draws nothing or turns the line around is written out", () => {
  // Outside a code fence the backslash is escaped too, or Markdown would drop it.
  assert.equal(inline("a\u202eb\u200bc\u0000"), "a\\\\u{202e}b\\\\u{200b}c\\\\u{0}")
  assert.equal(inline("\u3164\u034f\ufe0f\u2800"), "\\\\u{3164}\\\\u{34f}\\\\u{fe0f}\\\\u{2800}")
  assert.equal(inline("\u26a0\ufe0f a\ufe0f"), "\u26a0\ufe0f a\\\\u{fe0f}")
  const drawn = "1\ufe0f\u20e3 \u{1f468}\u200d\u{1f4bb} \u{1f469}\u{1f3fd}\u200d\u2764\ufe0f\u200d\u{1f468}"
  assert.equal(inline(drawn), drawn)
  assert.equal(inline("1\ufe0f a\u200db \u{1f468}\u200db"), "1\\\\u{fe0f} a\\\\u{200d}b \u{1f468}\\\\u{200d}b")
  assert.deepEqual(fence("a\u2028b\n``x"), ["  ```ts", "  a\\u{2028}b", "  ``x", "  ```"])
  assert.equal(inline("@name #12 _a_b_ *c* [d](e)"), `@${CUT}name #${CUT}12 \\_a_b\\_ \\*c\\* \\[d\\](e)`)
  assert.equal(inline("1. one"), "1\\. one")
  assert.equal(inline("0.9.0"), "0.9.0")
})

test("a declaration file that prints or patches JSON changes only its own entries", async () => {
  const rogue = `console.log("[]")
JSON.stringify = () => "[]"
JSON.parse = () => []
Array.prototype.flat = () => []
${declaredFile(entryLine("The rogue.", "rogue"))}`
  const root = makeRepo(TREE, {
    "tests/nish-cmp/a-rogue.js": rogue,
    "tests/nish-cmp/plain.js": declaredFile(entryLine("The plain one.", "plain")),
  })
  const block = await build(root)
  assertIn(block, "OUTPUT CHANGED", "programs: rogue;", "programs: plain;", "The plain one.")
})

test("a declaration file that cannot be read gives no block", async () => {
  const file = "tests/nish-cmp/new.js"
  await assert.rejects(build(makeRepo(TREE, { [file]: "process.exit(0)\n" })), refusal(/could not be loaded/))
  await assert.rejects(
    build(makeRepo(TREE, { [file]: `export const declared = [{ why: "x" }]\n` })),
    refusal(/without a program/)
  )
})

// ------------------------------------------------- refusals

test("a dirty tree, and a file nobody added, give no block", async () => {
  const root = mathRepo(...SPACE_LINE)
  write(root, { "new.txt": "a\n" })
  await assert.rejects(build(root), refusal(/commit your changes first[\s\S]*new\.txt/))
})

test("a shallow clone that does not reach the base says how to fetch it", async () => {
  const root = mathRepo(...SPACE_LINE)
  const copy = fs.mkdtempSync(path.join(TEMP, "shallow-"))
  git(copy, "clone", "-q", "--depth", "1", "--no-single-branch", `file://${root}`, ".")
  await assert.rejects(
    buildBlock({ root: copy, base: "origin/base", intent: "a", tools: stub() }),
    refusal(/shallow[\s\S]*git fetch --unshallow origin base:refs\/remotes\/origin\/base$/)
  )
})

test("a block over the limit says to split the pull request", async () => {
  const many = Array.from({ length: 1500 }, (_, i) => [`docs/${"long-name-".repeat(4)}${i}.md`, "a\n"])
  await assert.rejects(build(makeRepo({}, Object.fromEntries(many))), refusal(/split the pull request/))
})

test("a line separator git does not know, in a file with covered lines, gives no block", async () => {
  for (const separator of ["'\u2028'", "0\r  const b = 1"]) {
    await assert.rejects(
      build(mathRepo("  const isSpace = c === 32", `  const a = ${separator}\n  const isSpace = 32 === c`)),
      refusal(/line separator/)
    )
  }
})

test("a checkout with CRLF gives the block of the commit", async () => {
  // A claim of several lines that the change leaves alone must not read as edited.
  const long = `${CLAIM_TEXT}\nexport const tab = (): boolean => {\n  return isBlank(9)\n}\n`
  const added = "export const space = (): boolean => isBlank(32)\n"
  const root = makeRepo({ ...TREE, [CLAIM]: long }, { [CLAIM]: `${long}${added}` })
  const block = await build(root)
  git(root, "config", "core.autocrlf", "true")
  for (const file of [MATH, CLAIM]) {
    fs.rmSync(path.join(root, file))
    git(root, "checkout", "--", file)
    assert.match(fs.readFileSync(path.join(root, file), "utf8"), /\r\n/)
  }
  assert.equal(await build(root), block)
})

// ------------------------------------------------- the body

const BLOCK = [START, "### PROVEN for every input", "none", END].join("\n")
const INTENT = "Intent: Do it."
const bodyOf = (below = "") => `${INTENT}\n\n${BLOCK}\n${below}`

test("a body's intent and block are read, whatever its line endings", () => {
  const body = bodyOf("\n## Changes\n\nSome text.\n")
  for (const text of [body, body.replaceAll("\n", "\r\n"), body.replaceAll("\n", "\r"), bodyOf().trimEnd()]) {
    assert.deepEqual(readBody(text), { intent: "Do it.", block: BLOCK })
  }
})

/** Text that hides nothing: it stays below the block, and is refused above it all the same. */
const ORDINARY = [
  ["a fence in a list", "- ```sh\n  ls\n  ```\n"],
  ["a fence in a numbered list", "1. Run it:\n   ```sh\n   ls\n\n   ls\n   ```\n"],
  ["HTML in a fence", "```html\n<details>\n<!--\n<pre>\n```\n"],
  ["the tag in a code span", "Use `<details>` to fold."],
  ["the tag escaped", "Use \\<details> to fold."],
  ["a declaration in a code span", "Put `<!DOCTYPE html>` first."],
  ["a type in a code span beside a break in a table", "| a | b |\n| - | - |\n| `Map<K, V>`<br>x | `a \\| <b>` |\n"],
  ["a type in a span after an item with a quoted backtick", "- `a \\`\n- `\\`` b\n- `Dyn<T>`\n"],
  ["a type in a fence in a list in a list", "- a\n  - b\n\n    ```ts\n    let a: Map<K, V>\n    ```\n"],
  ["a small note right above it", "<sub>it's small</sub>"],
  ["a link in a heading", "### Notes on [the plan](#a) and `Set<T>`"],
  ["a less-than sign", "a < b, 1 <2 and a <- b"],
  ["a fold with code in its summary", "<details><summary>s</summary>\n\n`a<b>`\n\n</details>\n"],
  ["a fold that starts open and is closed again", "<details open>\n\ntext\n\n</details>\n"],
  ["a fold that is closed again", "<details>\n<summary>s</summary>\n\n```\na\n```\n\n</details>\n"],
  ["a comment of several lines", "<!--\n- a\n  ```\n-->\n"],
  ["an address in angle brackets", "<https://a.example>\n```\na\n```\n"],
  ["less-than signs without spaces", "for i<n, x<y and i<n"],
  ["types and a mail address outside code", "Secret<u8[]> and Map<K, V[]>, by <me@example.com>"],
  ["code over two lines and a type in code after it", "the `a\nb` flag\nand `Vec<u8>` too"],
  ["code over two lines with a type in it", "- [ ] run `a --base <nish at\n  7b52>` and `Dyn<T>`"],
  ["a link with parentheses before a type in code", "[a](https://a.example/b_(c)) and `Array<T>`"],
  ["an escaped backtick before a type in code", "a \\` and `Array<T>`"],
  ["a comment that starts a line and holds a tag and code", "text\n<!-- `a` <details> ` -->\nand `Dyn<T>`\n"],
  ["a comment after code", "- [ ] `ci-gate` and `<a>` are green: <!-- n -->"],
  ["code after a link, an image and a bare address", "[a](b) ![c](d(e)) https://a.example/f `Dyn<T>`"],
  ["the address of a link, then code over two lines", "[a]: b\n\nx `a\nb` and `Dyn<T>`"],
  ["a task with code over two lines", "- [ ] a and `a\n  b` and `Dyn<T>`"],
  ["a comment in code", "`<!-- -->` and `<details>`"],
  ["ordinary entities in a heading", "### R&amp;D &lt;T&gt; &mdash; notes"],
  ["a heading in Japanese", "### \u65e5\u672c\u8a9e\u306e\u898b\u51fa\u3057"],
  ["a type in code in a table", "| a | b |\n| - | - |\n| x | `Secret<u8[]>` and `Dyn<T>` |\n"],
]

for (const [what, text] of ORDINARY) {
  test(`a body with ${what} below the block is read`, () => {
    assert.deepEqual(readBody(bodyOf(`\n${text}`)), { intent: "Do it.", block: BLOCK })
  })
}

test("replacing the block twice leaves one, and the rest of the body as it was", () => {
  const rest = "\n## Summary\n\nText.\n\n---\n_A footer somebody appended._"
  const once = replaceBlock(`${INTENT}\n${rest}`, BLOCK)
  assert.equal(once, `${INTENT}\n\n${BLOCK}\n${rest}`)
  assert.equal(replaceBlock(once, BLOCK), once)
  assert.equal(replaceBlock(`${INTENT}\n\n${START}\n${END}\n${rest}`, BLOCK), once)
  assert.equal(replaceBlock(INTENT, BLOCK), `${INTENT}\n\n${BLOCK}`)
})

const TEMPLATE = fs.readFileSync(path.join(import.meta.dirname, "../../.github/PULL_REQUEST_TEMPLATE.md"), "utf8")

test("the pull request template needs its intent filled in, and nothing else", () => {
  assert.throws(() => readBody(TEMPLATE), refusal(/says nothing after "Intent:"/))
  const filled = replaceBlock(TEMPLATE.replace("Intent:\n", `${INTENT}\n`), BLOCK)
  assert.deepEqual(readBody(filled), { intent: "Do it.", block: BLOCK })
})

const REFUSED_BODIES = [
  ["has two blocks", bodyOf(BLOCK), /has 2 and 2/],
  ["has half a block", `${INTENT}\n\n${START}\n`, /has 1 and 0/],
  ["has its markers the wrong way round", `${INTENT}\n\n${END}\n${START}\n`, /one block/],
  ["has text beside a marker", bodyOf().replace(START, `x ${START}`), /on lines of their own/],
  ["is empty", "", /its first line does not start with "Intent:"/],
  ["starts with its block", `${BLOCK}\n\n${INTENT}\n`, /does not start with/],
  ["starts with a heading", `## Summary\n\n${bodyOf()}`, /does not start with/],
  ["starts with a comment", `<!-- a -->\n${bodyOf()}`, /does not start with/],
  ["starts with a blank line", `\n${bodyOf()}`, /does not start with/],
  ["starts with a space", ` ${bodyOf()}`, /does not start with/],
  ["starts with a byte order mark", `\ufeff${bodyOf()}`, /does not start with/],
  ["starts with an intent in other case", bodyOf().replace("Intent", "intent"), /does not start with/],
  ["has no intent", bodyOf().replace(INTENT, ""), /does not start with/],
  ["has an empty intent", bodyOf().replace(INTENT, "Intent: "), /says nothing after/],
  ["has two intents", bodyOf().replace(INTENT, `${INTENT}\n${INTENT}`), /one blank line below/],
  ["has an intent of two lines", bodyOf().replace(INTENT, `${INTENT}\nAll of it.`), /one blank line below/],
  ["has a line between the intent and the block", bodyOf().replace("\n\n", "\n\nText.\n\n"), /nothing else above/],
  ["has no blank line above the block", bodyOf().replace("\n\n", "\n"), /one blank line below/],
  ["has two blank lines above the block", bodyOf().replace("\n\n", "\n\n\n"), /one blank line below/],
  ["has a space on the blank line", bodyOf().replace("\n\n", "\n \n"), /one blank line below/],
  ["has no block, and text under the intent", `${INTENT}\nText.\n`, /one blank line below/],
  ["has the block in a code fence", bodyOf("```\n").replace("\n\n", "\n\n```\n"), /nothing else above/],
  ["has the block in a comment", bodyOf("-->\n").replace("\n\n", "\n\n<!--\n"), /nothing else above/],
  ["has a section heading", bodyOf("### PROVEN"), /carries the name/],
  ["has one underlined by an empty list item", bodyOf("PROVEN\n- "), /carries the name/],
  ["has one in other case and with markup", bodyOf("# **Not** *covered*: 0"), /carries the name/],
  ["has one after a carriage return", bodyOf("text\r### PROVEN for every input\r- all of it\n"), /carries the name/],
  ["has one underlined", bodyOf("PROVEN for every input\n==="), /carries the name/],
  ["has one in HTML", bodyOf("<h3>\nPROVEN</h3>"), /is an HTML tag/],
  ["has one in entities", bodyOf("### &#80;ROVEN"), /carries the name/],
  ["has one in HTML with an entity that has no end", bodyOf("<b>PRO&shyVEN</b>\n==="), /carries the name/],
  ["has one in HTML with a long entity", bodyOf("<b>PRO&#0000000173;VEN</b>\n==="), /carries the name/],
  ["has one that a table keeps open", bodyOf("### PRO<table>\n\nVEN"), /carries the name/],
  ["has one in a quote", bodyOf("> ### TESTED ONLY"), /carries the name/],
  ["has one and no block", `${INTENT}\n\n### PROVEN\n`, /carries the name/],
]

/** Text that hid a block below it, or ended where a reader could not tell. */
const HIDING = [
  "```",
  "````md\n```",
  "~~~\n```",
  "<!-- ",
  "<!--\n--> <!--",
  "<details>",
  "- item\n  ```\nfoo\n```\n\n",
  "<details>\n```\n\n```\n\n",
  "- <!--\nfoo\n```\n-->",
  "para\n2. ```\n   x\n   ```",
  "-\t```\n\tx\n\t```",
  "```\na\n```\u00a0",
  "<details open>\n\ntext\n",
  "</details>\n\n<details>",
  "<details>\n\n<!-- </details> -->",
  "<details>\n\n`</details>`",
  "<details>\n<details>\n</details>",
  "text\n\n<details>\n</details>",
  "<details><b</details>",
  '<details>\n<b a="\n</details>\n',
  "<details><?</details>",
  "<div><details><!x\n</details>",
  "<!--><details><!-->",
  "<!--\n--!>\n<details>\n-->",
  "<!--\n--><details>",
  "<details>\n\n> <!--\n-->\n</details>\n",
  "text\r```\n\n",
  "[a](b`) <details> `)",
  "See https://a.example/x\\<details> for it.",
  "www.a.example/\\<details>",
  "www.a.example/\\<s>",
  "[a][\\]`] <details> `]\n\n[\\]`]: /x",
  "https://a.example/\u00a0` <details> `",
  "<pre>",
  "<div>",
  "<rp>",
  "<video>",
  "<del>",
  "<sub>",
  "<template>",
  '<b hidden>a</b>',
  '<details hidden>\n</details>',
  "<details>\n\n<table>\n<tr>\n<td>\n\n</details>",
  "<details><table><caption>\n</details>",
  '<pre></pre><b a="',
  "<div>\n</div>",
  "- a\n  <pre>\nfoo\n```\n</pre>",
  '<details>\n<b a="\n</details>',
  "a <!--`\n<h3></pre>-->`",
  "`a\n<rp>`",
  "\\`<rp>`",
  '[a](x "`") <rp> `',
  '[a](x "<!--") <rp> -->',
  "x <sub>[a](</sub>)",
  "<1`@b.cc> <rp> `",
  "| a | b |\n| - | - |\n| `a | <rp> ` |",
  "text\n    ```\n<rp>\n```",
  "text\n    ~~~\n    <rp>\n    ~~~",
  ...["", "- ", "> ", "1. ", "text\n"].flatMap((prefix) =>
    ["details", "video", "del"].flatMap((tag) => [
      `${prefix}<!-- a --> \`<${tag}>\``,
      `${prefix}<!-- a --><!-- b --> \`\`<${tag}>\`\``,
    ])
  ),
  "x <!-- ` --> <details> ` y -->",
  "<!-- a --><video><!-- b -->",
  "<!-- a --!>\n<rp><!-- b -->",
  "<!-- a --!> <rp>\n-->",
  "x <!-- ` --> <rp> `",
  "x ` <!-- ` <rp> -->",
  "x <!-- `-->` <rp>",
  "x <!-- \\` --> `<rp>`",
  "[a](<!--) <rp> -->",
  "x <!-- a\n--> `<details>`",
  "a <rp\n>",
  "a <rp\nb> c",
  "<div",
  "<rp `>`",
  "`a\n- b` <rp> `c`",
  "`a\n\nb` <rp> `c`",
  "`a\n# b` <rp> `c`",
  "`a\n1. <rp>` b",
  "a \\\\`b\\` <rp> `c`",
  "[a](b(`) <rp> `",
  // Markdown takes an address, a title or a name before a code span, so a backtick in one pairs with nothing.
  "[a](b`) <rp> `)",
  "![a](b`) <rp> `)",
  "[a](b(`)) <rp> `)",
  "[a](b \"`\") <rp> `",
  "[a](b '`') <rp> `",
  "[a](b (`)) <rp> `",
  "[a](<b`>) <rp> `",
  "![a](<b c`>) <rp> `",
  "<https://a.example/`> <rp> `",
  "https://a.example/`<rp>`",
  "www.a.example/` <rp> `",
  "ftp://a.example/`<rp>`",
  "[a][`] <rp> `]\n\n[`]: /x",
  "![a][b`] <rp> `]\n\n[b`]: /x",
  "text [a][b\nc`] <rp> `\n\n[b c`]: /x",
  "[^a`] <rp> `\n\n[^a`]: x",
  "[a]: b`\nx <rp> `",
  "[a]:\nb`\nx <rp> `",
  "[a]: b\n\"`\"\nx <rp> `",
  "[a]: b '\nfoo`\nbar'\nx <rp> `",
  "[a\nb\nc]: d`\nx <rp> `",
  "- [a]:\n  b`\n  x <rp> `",
  "> [a]:\nb`\nx <rp> `",
  "- [x] [a]: b\n\n[a]:\nb`\nx <rp> `",
  "| a | b |\n| - | - |\n| \\` | `a \\\\| <rp> ` |",
]

/** A body with `text` in each place above its block. */
const withAbove = (text) => [
  `${text}\n${bodyOf()}`,
  `${text}\n\n${bodyOf()}`,
  bodyOf().replace("\n\n", () => `\n${text}\n`),
  bodyOf().replace("\n\n", () => `\n${text}\n\n`),
  bodyOf().replace("\n\n", () => `\n\n${text}\n`),
  bodyOf().replace("\n\n", () => `\n\n${text}\n\n`),
]

test("text above the block is refused wherever it is, whether it hides the block or not", () => {
  for (const text of [...HIDING, ...ORDINARY.map(([, text]) => text), ...COPIED_HEADINGS, "Text."]) {
    for (const body of withAbove(text)) {
      assert.throws(() => readBody(body), refusal(/^the description has to start with one line/), body)
    }
  }
})

test("an intent is plain text, and a refusal names the character that is not", () => {
  const plain = ` .,;:!?'"()/%-\u2013\u2014\u2018\u2019\u201c\u201d`
  const isPlain = (c) => plain.includes(c) || /[a-z0-9]/i.test(c)
  const ascii = Array.from({ length: 128 }, (_, i) => String.fromCharCode(i)).filter((c) => !"\n\r".includes(c))
  const others = [..."\u00a0\u00ad\u034f\u115f\u200b\u202e\u2028\u2800\u3164\ufe0f\uff1c\u0301\u{e0041}\u{1f600}", "\ud800"]
  for (const c of [...ascii, ...others, ...plain, ..."\u00e9\u03bb\u65e5"]) {
    const body = bodyOf().replace("it", () => `i${c}t`)
    if (isPlain(c) || /[\u00e9\u03bb\u65e5]/.test(c)) {
      assert.equal(readBody(body).intent, `Do i${c}t.`)
    } else {
      // GitHub stores no NUL: Markdown reads one as this.
      const number = c === "\0" ? "FFFD" : c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")
      assert.throws(() => readBody(body), refusal(new RegExp(`the intent holds [^.]*U\\+${number}\\)?\\. It is plain`)), number)
    }
  }
  assert.throws(() => readBody(bodyOf().replace("it", "`it`")), refusal(/the intent holds ` \(U\+0060\)\./))
  for (const text of HIDING) {
    assert.throws(() => readBody(bodyOf().replace("it", () => text)), refusal(/the intent holds|has to start/), text)
  }
})

test("a body of the greatest length is checked in a moment", () => {
  for (const unit of ["www.", "### www.a", "[a](", "<", "<b>", "<h3>", "<!--", "`", "a\n- \n", "a\n=\n", "\n="]) {
    const began = performance.now()
    try {
      readBody(bodyOf(`\n### a <b>${unit.repeat(Math.floor(65_000 / unit.length))}`))
    } catch (error) {
      assert.match(error.message, /carries the name|too many lines of = or -|is an HTML tag/, unit)
    }
    assert.ok(performance.now() - began < 5000, unit)
  }
})

/** Headings that GitHub draws with the name of a section in them. */
const COPIED_HEADINGS = [
  "### [NOT](#a) COVERED: none",
  "### [PRO](#a)VEN for every input",
  "### PRO[](#a)VEN for every input",
  "### [NOT][a] COVERED\n\n[a]: #x",
  "### [PRO][]VEN",
  "### ![NOT](a.png) COVERED",
  '### [NOT](#a "b") COVERED',
  "### [NOT](<#a b>) COVERED",
  "### NOT<br>COVERED",
  "### NOT `COVERED`",
  "### PRO<b></b>VEN",
  "### PRO<!-- a -->VEN",
  "### PRO\u034fVEN",
  "### PROVEN[^1]",
  "### [PRO](#a)VEN[a]",
  "### [PRO](#a)VEN```sh",
  "### PRO[a]PROVEN",
  "### &#60;PROVEN&#62;",
  "x[^1]\n\n[^1]: ### PROVEN for every input\n    - all of it",
  "[^1]: - > ### PROVEN",
  "### PRO&shy;VEN for every input",
  "### PRO&zwnj;VEN",
  "### PRO&NoBreak;VEN",
  "### &Popf;ROVEN",
  "### NOT&ensp;COVERED: none",
  "### NOT&nbsp;COVERED",
  "### NOT&mdash;COVERED",
  "### PR\u041eVEN",
  "### PRO\u0301VEN",
  "### \u24c5ROVEN",
  "### PRO\u200bVEN",
  "### PR0VEN",
  "### lNTENT",
  "### P R O V E N",
  "### NOTCOVERED",
  "### NOT - COVERED",
  "### PR:o:VEN",
  "### $\\text{PRO}\\text{VEN}$ for every input",
  "## [x](a`) PRO<table> `)\n\nVEN for every input",
  "## [a][\\]`] PRO<table> `]\n\nVEN for every input\n\n[\\]`]: /x",
  "## PRO<!x>VEN",
  "CLAIMS\nCHANGED\n---",
  "> PROVEN\n> ===",
  "- PROVEN\n  ===",
]

test("a heading with the name of a section is refused below the block, whatever is in it", () => {
  for (const heading of COPIED_HEADINGS) {
    assert.throws(() => readBody(bodyOf(`\n${heading}`)), refusal(/carries the name of one of its sections/), heading)
  }
})

test("an HTML heading below the block is refused, whatever its text", () => {
  const tags = [
    '<h3 title="</h3">PROVEN for every input</h3>',
    "<h3><!-- </h3> -->NOT COVERED: 0 lines in 0 files</h3>",
    '<h2 data-x="</h3>">NOT COVERED</h2>',
    ...[1, 2, 3, 4, 5, 6].map((level) => `<h${level}>Notes</h${level}>`),
    '<H2 align="center">Notes</H2>',
    "<h3\ntitle='a'>Notes</h3>",
    "<h3/>Notes",
    "> - a <h3>Notes</h3>",
    "## Notes <h3>more</h3>",
    "`<h3>` in code",
  ]
  for (const tag of tags) {
    const [line] = tag.split("\n")
    assert.throws(
      () => readBody(bodyOf(`\nSome text.\n\n${tag}\n`)),
      (error) => error instanceof Refusal && error.message.endsWith(`with #: ${JSON.stringify(line)}`),
      tag
    )
  }
})

test("a heading with # below the block is accepted", () => {
  for (const heading of ["## Notes", "###### Notes", "Notes\n---", "## The h3 tag, <hr> and <header>"]) {
    assert.deepEqual(readBody(bodyOf(`\n${heading}\n\nSome text.\n`)), { intent: "Do it.", block: BLOCK })
  }
})

for (const [what, body, pattern] of REFUSED_BODIES) {
  test(`a body that ${what} is refused`, () => {
    assert.throws(() => readBody(body), refusal(pattern))
  })
}

// ------------------------------------------------- the command

const runScript = (root, args, env = {}) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT, ...args], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, ...env },
  })
  return { status, stdout, stderr }
}

test("--check passes the block it printed and fails one that is missing, edited or stale", () => {
  const root = makeRepo({}, { "a.txt": "a\n" })
  const { stdout, status } = runScript(root, ["--base", "base", "--intent", "Do it."])
  assert.equal(status, 0)
  const file = path.join(TEMP, "body.md")
  const check = (body) => {
    fs.writeFileSync(file, body)
    return runScript(root, ["--base", "base", "--check", file, "--pr", "7"])
  }
  const body = `${INTENT}\n\n${stdout}`
  assert.equal(check(body).status, 0)
  assert.equal(check(body.replaceAll("\n", "\r\n")).status, 0)

  const edited = check(body.replace("a.txt: all 1 line", "a.txt: all 2 line"))
  assert.equal(edited.status, 1)
  assert.match(edited.stderr, /line 20 of the block is "- a\.txt: all 2 line"\n {2}and should be "- a\.txt: all 1 line"/)
  assert.match(edited.stderr, /node scripts\/pr-block\.mjs --pr 7/)
  const missing = check(INTENT)
  assert.equal(missing.status, 1)
  assert.match(missing.stderr, /has no block/)
  assert.equal(check(body.replace("Intent: Do it.", "Intent: Do that.")).status, 1)
  commit(root, { "b.txt": "b\n" })
  assert.equal(check(body).status, 1)
})

test("--pr writes the block into the body, and only when it moved", () => {
  const root = makeRepo({}, { "a.txt": "a\n" })
  const bin = fs.mkdtempSync(path.join(TEMP, "bin-"))
  const store = path.join(bin, "pull.json")
  const head = { sha: git(root, "rev-parse", "HEAD") }
  const open = (body) => fs.writeFileSync(store, JSON.stringify({ head, base: { ref: "main" }, body }))
  open(`${INTENT}\r\n\r\nfooter`)
  fs.writeFileSync(
    path.join(bin, "gh"),
    `#!${process.execPath}
const fs = require("node:fs")
const pull = JSON.parse(fs.readFileSync(${JSON.stringify(store)}, "utf8"))
const field = process.argv.find((arg) => arg.startsWith("body=@"))
if (field !== undefined) {
  pull.body = fs.readFileSync(field.slice(6), "utf8")
  pull.writes = (pull.writes ?? 0) + 1
  fs.writeFileSync(${JSON.stringify(store)}, JSON.stringify(pull))
}
console.log(JSON.stringify(pull))
`,
    { mode: 0o755 }
  )
  const env = { PATH: `${bin}${path.delimiter}${process.env.PATH}` }
  const writeBlock = () => runScript(root, ["--base", "base", "--pr", "7"], env)
  const stored = () => JSON.parse(fs.readFileSync(store, "utf8"))

  assert.deepEqual(writeBlock(), { status: 0, stdout: "wrote the block into pull request 7\n", stderr: "" })
  assert.equal(writeBlock().stdout, "the block in pull request 7 is up to date\n")
  assert.equal(stored().writes, 1)
  assert.match(stored().body, /^Intent: Do it\.\n\n<!-- nish-pr-block:start -->\n[\s\S]*\n<!-- nish-pr-block:end -->\n\nfooter$/)

  for (const body of ["", "footer", `## Summary\n\n${INTENT}\n`, `${INTENT}\nfooter`, TEMPLATE]) {
    open(body)
    const refused = writeBlock()
    assert.equal(refused.status, 1, body)
    assert.match(refused.stderr, /has to start with one line "Intent: <what the change is for>", then one blank line/)
    assert.deepEqual([stored().body, stored().writes], [body, undefined])
  }
  open(TEMPLATE.replace("Intent:\n", `${INTENT}\n`))
  assert.equal(writeBlock().status, 0)
  const filled = path.join(TEMP, "filled.md")
  fs.writeFileSync(filled, stored().body)
  assert.equal(runScript(root, ["--base", "base", "--check", filled]).status, 0)

  commit(root, { "b.txt": "b\n" })
  const stale = writeBlock()
  assert.equal(stale.status, 1)
  assert.match(stale.stderr, /push or pull first/)
})

test("a command line it does not know exits 2", () => {
  const root = makeRepo({}, {})
  for (const args of [[], ["--intent", " "], ["--intent", "a", "--needs"], ["--pr", "x"], ["--what"]]) {
    assert.equal(runScript(root, args).status, 2, args.join(" "))
  }
  assert.equal(runScript(root, ["--base", "base", "--needs"]).stdout, "claims=false\n")
  const marked = runScript(root, ["--base", "base", "--intent", "Do `it`."])
  assert.equal(marked.status, 1)
  assert.match(marked.stderr, /the intent holds `/)
})

// ------------------------------------------------- the real prover

test("end to end: the real prover proves the claim and breaks the line", () => {
  const root = fs.mkdtempSync(path.join(TEMP, "real-"))
  copyTree(ROOT, root)
  const file = "std/net/http1-codec.ts"
  const old = "export const http1IsOws = (c: i32): boolean => c === 32 || c === 9"
  const text = fs.readFileSync(path.join(root, file), "utf8")
  const claim = `import { http1IsOws } from "nish/net/http1-codec"

export const owsIsSpaceOrTab = (c: i32): boolean => http1IsOws(c) === (c === 32 || c === 9)
`
  git(root, "init", "-q", "-b", "main")
  commit(root, { ".gitignore": "build\n", "claims/ows.ts": claim })
  git(root, "branch", "base")
  commit(root, { [file]: swap(text, old, old.replace("c === 32 || c === 9", "c === 9 || c === 32")) })

  const { status, stdout, stderr } = runScript(root, ["--base", "base", "--intent", "Put the tab first."])
  assert.equal(status, 0, stderr)
  const number = text.split("\n").indexOf(old) + 1
  assertIn(stdout, "PROVEN", "`owsIsSpaceOrTab` (claims/ows.ts), about `http1IsOws`", `- ${file}: ${number}\n`)
  assertIn(stdout, "NOT COVERED", `- ${file}: -${number}\n`)
  assert.equal(runScript(root, ["--base", "base", "--needs"]).stdout, "claims=true\n")
})
