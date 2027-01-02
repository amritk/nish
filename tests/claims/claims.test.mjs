// Exercises scripts/claims.mjs on small claim files in a tree of its own: a
// copy of std/ beside this checkout's compiler, so a case can break a function
// without touching the repository.
//
//   node --test 'tests/claims/*.test.mjs'
//
// It needs `bash scripts/fetch-vector.sh` and `npm run build`. CI's `claims`
// job runs it; `npm test` does not, having no vector.
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { after, test } from "node:test"
import { copyTree, mutantsOf, mutate, prove, readClaimFile } from "../../scripts/claims.mjs"

const ROOT = path.resolve(import.meta.dirname, "..", "..")
const TEMP = fs.mkdtempSync(path.join(os.tmpdir(), "nish-claims-test-"))
after(() => fs.rmSync(TEMP, { recursive: true, force: true }))

/** A tree whose claims/ holds `files`, and whose std/ has each `[file, from, to]` of `edits` made. */
const makeTree = (files, edits = []) => {
  const tree = fs.mkdtempSync(path.join(TEMP, "tree-"))
  copyTree(ROOT, tree)
  fs.mkdirSync(path.join(tree, "claims"))
  for (const [name, text] of Object.entries(files)) {
    fs.writeFileSync(path.join(tree, "claims", name), text)
  }
  for (const [file, from, to] of edits) {
    const at = path.join(tree, file)
    const text = fs.readFileSync(at, "utf8")
    assert.equal(text.split(from).length, 2, `${file} holds ${from} once`)
    fs.writeFileSync(at, text.replace(from, to))
  }
  return tree
}

const run = (...args) => {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [path.join(ROOT, "scripts/claims.mjs"), ...args],
    { encoding: "utf8" }
  )
  return { status, stdout, stderr }
}

const HTTP3 = "std/net/http3-frame.ts"
const SIZE = `import { h3FrameHeaderSize } from "nish/net/http3-frame"\n`
const OWS = `import { http1IsOws } from "nish/net/http1-codec"\n`
const LENGTH = `import { quicVarintLength } from "nish/net/quic-packet"\n`
const OWS_CLAIM = `${OWS}export const owsIsSpaceOrTab = (c: i32): boolean => http1IsOws(c) === (c === 32 || c === 9)\n`
const OWS_LINE = "export const http1IsOws = (c: i32): boolean => c === 32 || c === 9"

/** An entry for a mutant of http1IsOws that its claim kills, with `over` laid on it. */
const entry = (over) => ({
  function: "http1IsOws",
  line: OWS_LINE,
  change: "`||` to `&&`",
  occurrence: 1,
  result: "survived",
  reason: "says so",
  ...over,
})
const survivors = (...entries) => JSON.stringify(entries)

const VERDICTS = [
  ["REFUTED", `${OWS}export const claim = (c: i32): boolean => http1IsOws(c)\n`],
  [
    "BOUNDED",
    `${OWS}export const claim = (bytes: u8[]): boolean => {
  let sum: u32 = 0
  for (let i: i32 = 0; i < toI32(bytes.length); i++) {
    sum = sum | toU32(bytes[i])
  }
  return sum < 256 && http1IsOws(32)
}\n`,
  ],
  [
    "UNSUPPORTED",
    `export const claim = (bytes: u8[]): boolean => {
  if (bytes.length > 0) {
    bytes[0] = 1
  }
  return bytes.length >= 0
}\n`,
  ],
  ["TRIVIAL", "export const claim = (c: i32): boolean => c < 1 || c > 0\n"],
]

/** Makes `tree` a repository whose one commit holds `parts`. */
const commitTree = (tree, parts) => {
  const identity = ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false"]
  for (const args of [
    ["init", "--quiet"],
    ["add", ...parts],
    ["commit", "--quiet", "--message", "base"],
  ]) {
    const { status, stderr } = spawnSync("git", [...identity, ...args], { cwd: tree, encoding: "utf8" })
    assert.equal(status, 0, stderr)
  }
}

for (const [verdict, text] of VERDICTS) {
  test(`prove: a claim that is ${verdict} fails`, () => {
    const { status, stdout, stderr } = run("--root", makeTree({ "a.ts": text }), "prove")
    assert.match(stdout, new RegExp(`^${verdict}  claims/a\\.ts: claim$`, "m"), stderr)
    assert.match(stdout, /^0 of 1 claims in 1 files proven/m)
    assert.equal(status, 1)
  })
}

test("prove: a proven claim passes, and one beside it that is not still fails", () => {
  const tree = makeTree({ "a.ts": OWS_CLAIM })
  assert.equal(run("--root", tree, "prove").status, 0)
  fs.writeFileSync(path.join(tree, "claims/b.ts"), VERDICTS[0][1])
  const { status, stdout } = run("--root", tree, "prove")
  assert.match(stdout, /^1 of 2 claims in 2 files proven/m)
  assert.equal(status, 1)
  assert.equal(run("--root", tree, "prove", "claims/a.ts").status, 0)
})

test("prove: a function broken in either of two ways turns its claim REFUTED", async () => {
  const claim = `import { h3FrameHeaderSize } from "nish/net/http3-frame"
import { quicVarintSize } from "nish/net/quic-packet"
export const claim = (type: i64, length: i64): boolean => {
  const a = quicVarintSize(type)
  const b = quicVarintSize(length)
  return h3FrameHeaderSize(type, length) === (a === 0 || b === 0 ? 0 : a + b)
}\n`
  const verdictOf = async (edits) => (await prove(makeTree({ "a.ts": claim }, edits)))[0].verdicts[0].verdict
  assert.equal(await verdictOf([]), "PROVEN")
  assert.equal(await verdictOf([[HTTP3, "? H3_FRAME_ZERO : a + b", "? H3_FRAME_ZERO : a - b"]]), "REFUTED")
  assert.equal(
    await verdictOf([[HTTP3, "return a <= 0 || b <= 0 || a > 8", "return a <= 1 || b <= 0 || a > 8"]]),
    "REFUTED"
  )
})

test("a claim file that imports a local helper is refused by prove and mutate", () => {
  const tree = makeTree({
    "a.ts": `import { helper } from "./helper.ts"\nexport const claim = (c: i32): boolean => helper(c)\n`,
  })
  for (const args of [["prove"], ["mutate", "--all"]]) {
    const { status, stdout } = run("--root", tree, ...args)
    assert.match(stdout, /claims\/a\.ts: imports "\.\/helper\.ts": a claim file imports only nish\/ modules/)
    assert.equal(status, 1)
  }
})

test("a claim file that exports no claim fails", () => {
  const { status, stdout } = run("--root", makeTree({ "a.ts": OWS_CLAIM.replace("export ", "") }), "prove")
  assert.match(stdout, /claims\/a\.ts: exports no claim/)
  assert.equal(status, 1)
  assert.deepEqual(readClaimFile("a.ts", OWS_CLAIM).claims, ["owsIsSpaceOrTab"])
})

test("no claim file at all is a failure of the tool, not a pass", () => {
  const { status, stderr } = run("--root", makeTree({}), "prove")
  assert.match(stderr, /no claim file/)
  assert.equal(status, 2)
})

test("mutate: a claim too weak to notice a breakage fails, and each missed mutant is named", () => {
  const claim = `${SIZE}export const claim = (a: i64, b: i64): boolean => h3FrameHeaderSize(a, b) >= 0\n`
  const { status, stdout } = run("--root", makeTree({ "a.ts": claim }), "mutate", "--all")
  assert.equal(status, 1)
  const missed = stdout.split("\n").filter((line) => line.includes(": survived: strengthen a claim"))
  assert.ok(
    missed.some((line) => line.includes("h3FrameHeaderSize: `<=` to `<` in `return a <= 0")),
    stdout
  )
  for (const line of missed) {
    assert.match(line, /^FAIL {2}std\/net\/http3-frame\.ts:\d+: .*"reason":""}$/)
  }
})

test("mutate: a claim that does not hold of the unbroken function fails before any mutant runs", async () => {
  const { problems, mutants } = await mutate(makeTree({ "a.ts": VERDICTS[0][1] }), { all: true })
  assert.deepEqual(problems, ["claims/a.ts: claim is REFUTED"])
  assert.deepEqual(mutants, [])
})

test("mutate: a claim that refutes no mutant fails beside one that refutes them all", async () => {
  const idle = `export const idle = (c: i32): boolean => http1IsOws(c) || !http1IsOws(c)\n`
  const { problems } = await mutate(makeTree({ "a.ts": `${OWS_CLAIM}${idle}` }), { all: true })
  assert.deepEqual(problems, ["claims/a.ts: idle: refutes no mutant, so it notices no breakage"])
})

test("a nish that is killed is a failure of the tool, not a mutant that does not compile", () => {
  const tree = makeTree({ "a.ts": OWS_CLAIM })
  fs.writeFileSync(path.join(tree, "build/nish"), "#!/bin/sh\nkill -9 $$\n")
  for (const args of [["prove"], ["mutate", "--all"]]) {
    const { status, stderr } = run("--root", tree, ...args)
    assert.match(stderr, /vector prove \S+ ended with 2\n/)
    assert.equal(status, 2)
  }
})

test("a nish that prints something and then crashes is a failure of the tool too", () => {
  const tree = makeTree({ "a.ts": OWS_CLAIM })
  const crash = "#!/bin/sh\necho 'warming up' >&2\necho 'error: assertion failed' >&2\nkill -SEGV $$\n"
  fs.writeFileSync(path.join(tree, "build/nish"), crash)
  for (const args of [["prove"], ["mutate", "--all"]]) {
    const { status, stderr } = run("--root", tree, ...args)
    assert.match(stderr, /vector prove \S+ ended with 2\n/)
    assert.equal(status, 2)
  }
})

test("a type error and a syntax error are refusals of nish, not failures of the tool", () => {
  for (const broken of ["c === 32 || d === 9", "c === 32 || || c === 9"]) {
    const edit = ["std/net/http1-codec.ts", OWS_LINE, OWS_LINE.replace("c === 32 || c === 9", broken)]
    const { status, stderr } = run("--root", makeTree({ "a.ts": OWS_CLAIM }, [edit]), "prove")
    assert.match(stderr, /^claims: vector: prove: nish refuses \S+:\n/)
    assert.equal(status, 2)
  }
})

test("a refusal is read when the environment forces colour", () => {
  const edit = ["std/net/http1-codec.ts", OWS_LINE, OWS_LINE.replace("c === 9", "d === 9")]
  const tree = makeTree({ "a.ts": OWS_CLAIM }, [edit])
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, FORCE_COLOR: "1", CLICOLOR_FORCE: "1" }
  const args = [path.join(ROOT, "scripts/claims.mjs"), "--root", tree, "prove"]
  const { status, stderr } = spawnSync(process.execPath, args, { encoding: "utf8", env })
  assert.match(stderr, /^claims: vector: prove: nish refuses \S+:\n/)
  assert.equal(status, 2)
})

test("exports: a new std/ export that its contract does not name fails", () => {
  const tree = makeTree({})
  fs.mkdirSync(path.join(tree, "contracts"))
  const contract = "contracts/rfc1950-adler32.json"
  fs.copyFileSync(path.join(ROOT, contract), path.join(tree, contract))
  commitTree(tree, ["contracts", "std"])
  const same = run("--root", tree, "exports", "HEAD")
  assert.equal(same.status, 0, same.stderr)
  const module = path.join(tree, "std/compress/checksum.ts")
  fs.appendFileSync(module, "\nexport const unnamed = (a: i32): i32 => a\n")
  const added = run("--root", tree, "exports", "HEAD")
  assert.match(`${added.stdout}${added.stderr}`, /unnamed/)
  assert.equal(added.status, 1)
})

for (const [name, type, call] of [
  ["quicVarintLength", "i32", "quicVarintLength(bytes, at)"],
  ["quicVarintRead", "i64", "quicVarintRead(bytes, at, toI32(bytes.length))"],
]) {
  test(`mutate: a claim with a length limit in it misses the long-array mutant of an ${type}`, async () => {
    const claim = `import { ${name} } from "nish/net/quic-packet"
export const claim = (bytes: u8[], at: i32): boolean => bytes.length > 16 || ${call} >= -1\n`
    const { problems } = await mutate(makeTree({ "a.ts": claim }), { all: true })
    const long = problems.filter((problem) => problem.includes("is longer than 4096 bytes"))
    assert.equal(long.length, 1, problems.join("\n"))
    assert.match(long[0], /: survived: no claim loses its PROVEN, so each holds only for short arrays$/)
  })
}

test("mutate: like changes on one line are numbered from the left", () => {
  const text = "export const f = (a: i32): boolean => (a < 1 && a > 5) || (a < 2 && a > 6)\n"
  const ands = mutantsOf("std/f.ts", text, "f").filter((mutant) => mutant.change === "`&&` to `||`")
  assert.deepEqual(
    ands.map((mutant) => [mutant.occurrence, mutant.text.indexOf("||")]),
    [
      [1, text.indexOf("&&")],
      [2, text.indexOf("||")],
    ]
  )
})

test("survivors.json: no entry can excuse a long-array mutant", async () => {
  const module = "std/net/quic-packet.ts"
  const text = fs.readFileSync(path.join(ROOT, module), "utf8")
  const long = mutantsOf(module, text, "quicVarintLength").find((mutant) => mutant.long)
  const { function: name, line, change, occurrence } = long
  const listed = entry({ function: name, line, change, occurrence })
  const claim = `${LENGTH}export const claim = (bytes: u8[], at: i32): boolean => quicVarintLength(bytes, at) >= 0\n`
  const { problems, mutants } = await mutate(
    makeTree({ "a.ts": claim, "survivors.json": survivors(listed) }),
    { all: true }
  )
  assert.equal(problems.length, 1)
  assert.match(problems[0], /a long-array mutant can never be listed/)
  assert.deepEqual(mutants, [])
})

test("mutate: a claim that notices every mutant passes with no entry, and fails with a stale one", async () => {
  const tree = makeTree({ "a.ts": OWS_CLAIM })
  const clean = await mutate(tree, { all: true })
  assert.deepEqual(clean.problems, [])
  assert.ok(clean.mutants.length > 0)
  assert.ok(clean.mutants.every((mutant) => mutant.result === "killed"))
  fs.writeFileSync(path.join(tree, "claims/survivors.json"), survivors(entry({})))
  const stale = await mutate(tree, { name: "http1IsOws" })
  assert.equal(stale.problems.length, 1)
  assert.match(stale.problems[0], /: killed, so its entry in claims\/survivors\.json is stale$/)
})

const BAD_ENTRIES = [
  ["has no reason", [entry({ reason: " " })], /: no reason$/],
  ["lacks the reason", [entry({ reason: undefined })], /: no reason$/],
  [
    "names a line that is gone",
    [entry({ line: "c === 33" })],
    /: matches no mutant; the line or the change is gone$/,
  ],
  ["names an occurrence that is gone", [entry({ occurrence: 2 })], /: matches no mutant/],
  ["claims another result", [entry({ result: "killed" })], /`result` is neither survived nor undecided$/],
  ["has an unknown field", [entry({ why: "x" })], /: unknown field why$/],
  ["is there twice", [entry({}), entry({})], /: listed twice$/],
]

for (const [what, entries, message] of BAD_ENTRIES) {
  test(`survivors.json: an entry that ${what} fails before any mutant runs`, async () => {
    const tree = makeTree({ "a.ts": OWS_CLAIM, "survivors.json": survivors(...entries) })
    const { problems, mutants } = await mutate(tree, { all: true })
    assert.equal(problems.length, 1)
    assert.match(problems[0], message)
    assert.deepEqual(mutants, [])
  })
}

test("mutate --base: runs what changed since a commit, and everything when the script did", async () => {
  const weak = `${LENGTH}export const other = (bytes: u8[], at: i32): boolean => quicVarintLength(bytes, at) >= 0\n`
  const tree = makeTree({ "a.ts": OWS_CLAIM, "b.ts": weak })
  // The script is a link in a tree made here; git must see the file.
  fs.rmSync(path.join(tree, "scripts"))
  fs.cpSync(path.join(ROOT, "scripts"), path.join(tree, "scripts"), { recursive: true })
  commitTree(tree, ["claims", "scripts", "std"])
  assert.deepEqual((await mutate(tree, { base: "HEAD" })).functions, [])
  const codec = path.join(tree, "std/net/http1-codec.ts")
  const text = fs.readFileSync(codec, "utf8")
  fs.writeFileSync(
    codec,
    text.replace(OWS_LINE, OWS_LINE.replace("c === 32 || c === 9", "c === 9 || c === 32"))
  )
  const changed = await mutate(tree, { base: "HEAD" })
  assert.deepEqual(changed.functions, ["http1IsOws"])
  assert.deepEqual(changed.problems, [])
  // An entry with no reason stops the run before the slow part.
  fs.writeFileSync(codec, text)
  fs.appendFileSync(path.join(tree, "scripts/claims.mjs"), "\n")
  fs.writeFileSync(path.join(tree, "claims/survivors.json"), survivors(entry({ reason: "" })))
  const all = await mutate(tree, { base: "HEAD" })
  assert.deepEqual(all.functions.toSorted(), ["http1IsOws", "quicVarintLength"])
})

test("bad usage exits 2", () => {
  for (const args of [[], ["mutate"], ["mutate", "--base"], ["prove", "--all"], ["exports"]]) {
    assert.equal(run("--root", ROOT, ...args).status, 2)
  }
})
