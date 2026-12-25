/**
 * The `glob` section of `tests/run.js`: `nish/glob` against the fixtures
 * `scripts/gen-glob-fixtures.mjs` wrote with fast-glob and minimatch, and the
 * limits of a compile and of a walk. `tests/link/std_glob/main.ts` pins the
 * rest, what a program sees of the module.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

import { allPatterns, buildTree, DIALECTS, LISTS, PATHS, ROOT } from "./corpus.js"
import { KNOWN_LISTS, KNOWN_MATCHES } from "./known.js"

/** Long enough for a loaded runner, short enough that a hang is a failed check. */
const DEADLINE = 60000

/** Runs the built driver, behind the `lead` arguments, under the deadline. */
const runner =
  (driver, lead = []) =>
  (args, options = {}) =>
    spawnSync(driver, [...lead, ...args], {
      encoding: "utf8",
      timeout: DEADLINE,
      maxBuffer: 1 << 26,
      ...options,
    })

const read = (name) => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, name), "utf8"))

/**
 * Compares two answers per key and names every surprise: a difference that is
 * not known, a known one that is gone, and a known one whose answer here is not
 * the one `known.json` recorded.
 */
const surprises = (rows, known) => {
  const found = []
  for (const { key, wanted, got } of rows) {
    const same = wanted === got
    if (!same && !known.has(key)) {
      found.push(`${key}\n    upstream: ${wanted}\n    nish/glob: ${got}`)
    } else if (same && known.has(key)) {
      found.push(`${key}: is listed as a difference in known.js, and no longer differs`)
    } else if (!same && got !== known.get(key)) {
      found.push(
        `${key}: differs as known.js has it\n    known.json: ${known.get(key)}\n    nish/glob: ${got}`
      )
    }
  }
  const keys = new Set(rows.map((row) => row.key))
  for (const key of known.keys()) {
    if (!keys.has(key)) {
      found.push(`${key}: is listed in known.js, and is not in the corpus`)
    }
  }
  return found
}

/** The paths whose answers differ, which says more than two rows of bits. */
const describe = (bits) =>
  /^[01]+$/.test(bits)
    ? PATHS.filter((_, at) => bits[at] === "1")
        .map((file) => JSON.stringify(file))
        .join(" ")
    : bits

/** The driver's rows of bits for the whole corpus, in one dialect. */
const matchCorpus = (run, dir, dialect) => {
  const lines = (values) => values.map((value) => `${value}\n`).join("")
  const patternFile = path.join(dir, "patterns")
  const pathFile = path.join(dir, "paths")
  fs.writeFileSync(patternFile, lines(allPatterns()))
  fs.writeFileSync(pathFile, lines(PATHS))
  const ran = run(["match", dialect, patternFile, pathFile])
  return { ran, got: String(ran.stdout).split("\n") }
}

/** The driver's answer to a list of the corpus, on one line. */
const expandRow = (run, root, list) => {
  const { ran, files } = expand(run, root, list)
  return ran.status === 0 ? String([...files].sort()) : `exit ${ran.status}: ${ran.stderr}`
}

const knownPatterns = (dialect) =>
  KNOWN_MATCHES.filter((entry) => entry.dialects.includes(dialect)).flatMap((entry) => entry.patterns)

/**
 * What the driver answers for each entry of `known.js`, which
 * `scripts/gen-glob-fixtures.mjs --known` records in `known.json`.
 */
export const knownAnswers = (driver, dir) => {
  const run = runner(driver)
  const patterns = allPatterns()
  const matches = DIALECTS.map((dialect) => {
    const { got } = matchCorpus(run, dir, dialect)
    return [dialect, knownPatterns(dialect).map((key) => [key, describe(got[patterns.indexOf(key)] ?? "")])]
  })
  const root = buildTree(path.join(dir, "files"))
  const lists = KNOWN_LISTS.flatMap((entry) => entry.lists)
  return { ...Object.fromEntries(matches), lists: lists.map((list) => [list, expandRow(run, root, list)]) }
}

const checkMatches = ({ check, run, dir }) => {
  const fixture = read("matches.json")
  const recorded = read("known.json")
  const patterns = allPatterns()
  for (const dialect of DIALECTS) {
    const rows = fixture[dialect]
    check(
      `glob: the ${dialect} fixture answers every pattern of the corpus`,
      rows.length > 0 &&
        rows.length === patterns.length &&
        rows.every(([pattern, bits], at) => pattern === patterns[at] && bits.length === PATHS.length),
      `${rows.length} rows for ${patterns.length} patterns: run node scripts/gen-glob-fixtures.mjs`
    )
    const { ran, got } = matchCorpus(run, dir, dialect)
    const answered = new Map(recorded[dialect])
    const known = new Map(knownPatterns(dialect).map((key) => [key, answered.get(key)]))
    const found = surprises(
      rows.map(([key, bits], at) => ({ key, wanted: describe(bits), got: describe(got[at] ?? "no answer") })),
      known
    )
    check(
      `glob: ${rows.length} patterns match what upstream matches, in the ${dialect} dialect, but for the ${known.size} in known.js`,
      ran.status === 0 && found.length === 0,
      `exit ${ran.status} ${ran.signal ?? ""}\n${ran.stderr}${found.join("\n")}`
    )
  }
}

/** The driver's answer to `list`, relative to the tree as the fixture has it. */
const expand = (run, root, list, cap = 1000) => {
  const ran = run(["expand", String(cap), root, ...list.map((pattern) => pattern.replace(ROOT, root))])
  const above = path.dirname(root)
  const files = String(ran.stdout)
    .split("\n")
    .filter((line) => line !== "")
    .map((file) => (file.startsWith(`${root}/`) ? file.slice(root.length + 1) : file.replace(above, "..")))
  return { ran, files, failed: `exit ${ran.status} ${ran.signal ?? ""}\n${files.join("\n")}\n${ran.stderr}` }
}

const checkTrees = ({ check, run, dir }) => {
  const root = buildTree(path.join(dir, "files"))
  const fixture = read("trees.json").lists
  check(
    "glob: the expansion fixture answers every list of the corpus",
    fixture.length > 0 && JSON.stringify(fixture.map((row) => row[0])) === JSON.stringify(LISTS),
    "run node scripts/gen-glob-fixtures.mjs"
  )
  const answered = new Map(read("known.json").lists.map(([list, files]) => [JSON.stringify(list), files]))
  const keys = KNOWN_LISTS.flatMap((entry) => entry.lists).map((list) => JSON.stringify(list))
  const known = new Map(keys.map((key) => [key, answered.get(key)]))
  const found = surprises(
    fixture.map(([list, wanted]) => ({
      key: JSON.stringify(list),
      wanted: String(wanted),
      got: expandRow(run, root, list),
    })),
    known
  )
  check(
    `glob: ${fixture.length} lists expand to the files fast-glob finds, but for the ${known.size} in known.js`,
    found.length === 0,
    found.join("\n")
  )

  const order = expand(run, root, ["src/**", "a.ts", "api/**"])
  check(
    "glob: an expansion answers in the order of the patterns and then of the walk, unsorted",
    order.files.join(" ") ===
      "src/.hid/h.ts src/.x.ts src/a.d.ts src/a.ts src/b.js src/lib/c.ts src/lib/d.d.ts src/lib/deep/e.ts a.ts api/v1/o.yaml api/v10/o.yaml api/v2/o.yaml",
    order.failed
  )
  const twice = expand(run, root, ["src/a.ts", "src/a.*", "src/../src/a.ts", "**/a.ts"])
  check(
    "glob: a file that several patterns reach is answered once, where the first of them reached it",
    twice.files.join(" ") === "src/a.ts src/a.d.ts a.ts linksrc/a.ts",
    twice.failed
  )
  return root
}

const checkLimits = ({ check, skip, run, dir }, root) => {
  // An argument that names a file is not a pattern: nothing is read for it, so
  // a cap of no directories at all leaves it answered.
  const literal = expand(run, root, ["{a,b}.ts", "[a].ts"], 0)
  check(
    "glob: an argument that names an existing file is that file, with no directory read",
    literal.ran.status === 0 && literal.files.join(" ") === "{a,b}.ts [a].ts",
    literal.failed
  )
  const enough = expand(run, root, ["src/**"], 4)
  const capped = expand(run, root, ["src/**"], 3)
  check(
    "glob: an expansion reads as many directories as its cap and refuses one more",
    enough.ran.status === 0 &&
      capped.ran.status === 1 &&
      capped.files.length === 0 &&
      capped.ran.stderr === "glob: the pattern reaches too many directories\n",
    `cap 4: ${enough.failed}\ncap 3: ${capped.failed}`
  )

  // The root, src, api, src/lib: the four others of the tree under them, and
  // the rest of the root, hold no such file.
  const pruned = expand(run, root, ["{src,api}/lib/*.ts"], 4)
  check(
    "glob: an expansion reads no directory that the pattern cannot match under",
    pruned.ran.status === 0 && pruned.files.join(" ") === "src/lib/c.ts src/lib/d.d.ts",
    pruned.failed
  )
  const under = expand(run, root, ["a.ts/*", "nowhere/*"])
  check(
    "glob: a pattern under a file, or under nothing, finds no files",
    under.ran.status === 0 && under.files.length === 0,
    under.failed
  )
  const missing = expand(run, path.join(dir, "nowhere"), ["*"])
  check(
    "glob: a root that is not there is an error",
    missing.ran.status === 1 &&
      missing.ran.stderr === `glob: cannot read the directory ${path.join(dir, "nowhere")}: errno 2\n`,
    missing.failed
  )

  // Root reads any directory, so as root the driver runs as nobody, who must
  // be able to reach it: a checkout under a directory of mode 0700 is out of reach.
  fs.chmodSync(dir, 0o755)
  const asNobody = process.getuid?.() === 0 ? { uid: 65534, gid: 65534 } : {}
  const reaches = expand((args) => run(args, asNobody), root, ["a.ts"]).ran.status === 0
  if (!reaches) {
    skip(
      "glob: the six checks of what may not be read: root runs them as nobody, who cannot reach the checkout"
    )
  }
  const locked = path.join(dir, "locked")
  fs.mkdirSync(path.join(locked, "in"), { recursive: true, mode: 0o755 })
  fs.chmodSync(path.join(locked, "in"), 0)
  const denied = expand((args) => run(args, asNobody), locked, ["**"])
  fs.chmodSync(path.join(locked, "in"), 0o755)
  if (reaches) {
    check(
      "glob: a directory that may not be read is an error, not an empty one",
      denied.ran.status === 1 &&
        denied.ran.stderr === `glob: cannot read the directory ${path.join(locked, "in")}: errno 13\n`,
      denied.failed
    )
  }

  // A link that leads round to itself has no kind and no real path: it is
  // left out like one that leads nowhere, by the walk, as a file and as a prefix.
  const looped = path.join(dir, "looped")
  fs.mkdirSync(looped)
  fs.writeFileSync(path.join(looped, "a.ts"), "")
  fs.symlinkSync("loop.ts", path.join(looped, "loop.ts"))
  fs.symlinkSync("nowhere", path.join(looped, "gone.ts"))
  const round = expand(run, looped, ["**", "loop.ts", "loop.ts/*", "gone.ts/*"])
  check(
    "glob: a link that leads nowhere or round to itself is left out, and is no error",
    round.ran.status === 0 && round.files.join(" ") === "a.ts",
    round.failed
  )

  // The kernel takes the `..` behind a link to `far/in` to `far`, where a file
  // has the pattern for a name; the walk goes back over `link` to `near`.
  const back = path.join(dir, "back")
  fs.mkdirSync(path.join(back, "near"), { recursive: true })
  fs.mkdirSync(path.join(back, "far", "in"), { recursive: true })
  fs.writeFileSync(path.join(back, "near", "a.ts"), "")
  fs.writeFileSync(path.join(back, "far", "[a].ts"), "")
  fs.symlinkSync("../far/in", path.join(back, "near", "link"))
  const stepped = expand(run, back, ["near/link/../[a].ts"])
  check(
    "glob: a class behind a link and .. is matched, though a file elsewhere has it for a name",
    stepped.ran.status === 0 && stepped.files.join(" ") === "near/a.ts",
    stepped.failed
  )

  const alias = path.join(dir, "alias")
  fs.symlinkSync("looped", alias)
  const linked = expand(run, alias, ["*.ts"])
  check(
    "glob: a root that is a link is answered under its real path",
    linked.ran.status === 0 && linked.ran.stdout === `${path.join(looped, "a.ts")}\n`,
    linked.failed
  )

  // The same where the walk would start under it, and for a directory that may
  // be listed and whose entries may not be looked at.
  const sealed = path.join(dir, "sealed")
  fs.mkdirSync(path.join(sealed, "in", "sub"), { recursive: true, mode: 0o755 })
  fs.writeFileSync(path.join(sealed, "in", "f.ts"), "")
  for (const [mode, pattern, wanted] of [
    [0, "in/sub/**", "in/sub"],
    [0, "in/f.ts", "in/f.ts"],
    [0o444, "in/**", "in/f.ts"],
    [0o444, "in/sub/*", "in/sub"],
    [0o444, "in/*/g.ts", "in/f.ts"],
  ]) {
    fs.chmodSync(path.join(sealed, "in"), mode)
    const shut = expand((args) => run(args, asNobody), sealed, [pattern])
    fs.chmodSync(path.join(sealed, "in"), 0o755)
    if (!reaches) {
      continue
    }
    check(
      `glob: ${pattern} is an error where the mode of "in" is ${mode.toString(8)}, not an empty answer`,
      shut.ran.status === 1 &&
        shut.ran.stderr === `glob: cannot read ${path.join(sealed, wanted)}: errno 13\n`,
      shut.failed
    )
  }
  const plain = path.join(sealed, "in", "f.ts")
  const inFile = expand(run, plain, ["*"])
  check(
    "glob: a root that is a file is an error",
    inFile.ran.status === 1 && inFile.ran.stderr === `glob: cannot read the directory ${plain}: errno 20\n`,
    inFile.failed
  )

  // Without the guard the walk follows the links until the kernel answers
  // ELOOP, about forty deep, and with two links in a directory that is 2^40
  // paths: the cap of a thousand directories ends it, with an error.
  const cyclic = path.join(dir, "cycle")
  fs.mkdirSync(path.join(cyclic, "a", "b"), { recursive: true })
  fs.writeFileSync(path.join(cyclic, "a", "b", "f.ts"), "")
  fs.symlinkSync("..", path.join(cyclic, "a", "up"))
  fs.symlinkSync("../..", path.join(cyclic, "a", "b", "top"))
  fs.symlinkSync("b", path.join(cyclic, "a", "beside"))
  const cycle = expand(run, cyclic, ["**/*.ts"], 1000)
  check(
    "glob: a walk over a symlink cycle ends, and still follows a link that is not one",
    cycle.ran.status === 0 && cycle.files.join(" ") === "a/b/f.ts a/beside/f.ts",
    cycle.failed
  )
}

/** `inner` inside `depth` groups that `open` and `close` it. */
const nested = (open, depth, inner, close) => open.repeat(depth) + inner + close.repeat(depth)

const TOO_LARGE = "glob: the pattern is too large"
const TOO_DEEP = "glob: the pattern nests too deeply"

/**
 * What each limit of a compile refuses, one row or more to a limit, with the
 * largest neighbour it lets through where the limit is a round number.
 */
const REFUSED = [
  ["fast", "more characters than the cap", "*".repeat(10001), TOO_LARGE],
  // Dropped one at a time before they were counted, these took time quadratic
  // in their number.
  [
    "fast",
    "more characters than the cap, all but one of them in leading ./",
    `${"./".repeat(5000)}a`,
    TOO_LARGE,
  ],
  ["minimatch", "more characters than the cap", `a${" ".repeat(10000)}`, TOO_LARGE],
  ["fast", "more states than the cap", "*?".repeat(4999), TOO_LARGE],
  ["minimatch", "nested braces and negations past the cap", "{a,!(b|{c,d})}".repeat(700), TOO_LARGE],
  // 65541 nodes, which 16 bits would count as 5.
  ["minimatch", "letter ranges with more nodes than the cap", "{A..z}".repeat(1130), TOO_LARGE],
  ["minimatch", "a group whose braces spell too many words", `@(${"{a,b}".repeat(22)})`, TOO_LARGE],
  [
    "minimatch",
    "a group never closed whose braces spell too many words",
    `@(${"{a,b}".repeat(18)}`,
    TOO_LARGE,
  ],
  ["minimatch", "a class whose braces spell too many words", `[${"{a,b}".repeat(22)}]`, TOO_LARGE],
  // Read as text once its class has failed, a word is no deeper than the class was.
  ["minimatch", "a class that holds nothing, in groups to the depth", nested("x@(", 32, "[z-a]", ")"), ""],
  // Its 1,024 words have fewer nodes than the cap: the count of what is spelled refuses it.
  [
    "minimatch",
    "a class whose few words are longer together than the cap",
    `[${"{a,b}".repeat(10)}${"c".repeat(20)}]`,
    TOO_LARGE,
  ],
  // Read twice, once to find the states and once to build them, and counted anew each time.
  ["minimatch", "a group of one word more than half as long as the cap", `@(${"a".repeat(6000)})`, ""],
  ["minimatch", "a range whose number is too long to compare", `{1..${"9".repeat(18)}}`, TOO_LARGE],
  ["minimatch", "a range padded past the width", `{${"0".repeat(40)}1..2}`, TOO_LARGE],
  ["minimatch", "closing braces that must be read again", `{a${"}".repeat(1001)},b}`, TOO_LARGE],
  // What follows a negation up to the next slash is spelled out, and no more.
  ["minimatch", "a negation before braces of too many words", `x!(a)${"{a,b}".repeat(22)}`, TOO_LARGE],
  ["minimatch", "a negation before a long range", "x!(a){1..100000}", TOO_LARGE],
  ["minimatch", "a long range in the segment before a negation", "{1..100000}/x!(a)", ""],
  ["minimatch", "a long range in the segment after a negation", "x!(a)/{1..100000}", ""],
  ["minimatch", "a range inside a class", "[{1..3}]", "glob: a number range inside [...] is not supported"],
  ["fast", "braces nested past the depth", nested("{a,", 33, "b", "}"), TOO_DEEP],
  ["fast", "braces nested to the depth", nested("{a,", 32, "b", "}"), ""],
  ["fast", "negations nested past the depth", nested("!(a|", 33, "b", ")"), TOO_DEEP],
  ["minimatch", "braces nested past the depth", nested("{a,", 33, "b", "}"), TOO_DEEP],
  ["minimatch", "braces nested to the depth", nested("{a,", 32, "b", "}"), ""],
  ["minimatch", "negations nested past the depth", `x${nested("!(a|", 33, "b", ")")}`, TOO_DEEP],
  ["minimatch", "negations nested to the depth", `x${nested("!(a|", 32, "b", ")")}`, ""],
]

/**
 * The driver as `--emit-ts` writes it, run by Node over the corpus. A loop that
 * ends natively and never there is what the deadline is for.
 */
const checkEmitted = ({ check, run, dir, emitted }) => {
  for (const dialect of DIALECTS) {
    const native = matchCorpus(run, dir, dialect).ran
    const { ran } = matchCorpus(emitted, dir, dialect)
    check(
      `glob: the emitted TypeScript answers the corpus under Node as the native driver does, in the ${dialect} dialect`,
      native.status === 0 && ran.status === 0 && ran.stdout === native.stdout,
      `exit ${ran.status} ${ran.signal ?? ""}\n${ran.stderr}`
    )
  }
}

const checkCompile = ({ check, run, driver, dir }) => {
  const patternFile = path.join(dir, "refused")
  const pathFile = path.join(dir, "refused-paths")
  fs.writeFileSync(pathFile, "a\n")
  for (const [dialect, what, pattern, wanted] of REFUSED) {
    fs.writeFileSync(patternFile, `${pattern}\n`)
    const ran = run(["match", dialect, patternFile, pathFile])
    const got = String(ran.stdout).trimEnd()
    check(
      `glob: the ${dialect} dialect ${wanted === "" ? "compiles" : "refuses"} ${what}`,
      ran.status === 0 && (wanted === "" ? /^[01]$/.test(got) : got === wanted),
      `exit ${ran.status} ${ran.signal ?? ""}\n${got}\n${ran.stderr}`
    )
  }

  // Each of these is 4,901 words of 5,000 characters, which took over a gigabyte
  // where the words were counted after they were spelled. macOS has no such
  // limit to set, and there only the answer is checked.
  const words5000 = `${"a".repeat(5000)}{${",".repeat(4900)}}`
  const bounded = 'ulimit -v 524288 2>/dev/null; exec "$0" "$@"'
  for (const [what, pattern] of [
    ["group", `@(${words5000})`],
    ["class", `[${words5000}]`],
  ]) {
    fs.writeFileSync(patternFile, `${pattern}\n`)
    const ran = spawnSync("bash", ["-c", bounded, driver, "match", "minimatch", patternFile, pathFile], {
      encoding: "utf8",
      timeout: DEADLINE,
    })
    check(
      `glob: a ${what} of 4901 words of 5000 characters is refused inside 512 MB`,
      ran.status === 0 && ran.stdout.trimEnd() === TOO_LARGE,
      `exit ${ran.status} ${ran.signal ?? ""}\n${ran.stdout}${ran.stderr}`
    )
  }

  // The packages match half of an emoji, and so does the module where Node runs its source.
  for (const dialect of ["fast", "minimatch"]) {
    fs.writeFileSync(patternFile, "?\n??\n[😀]\n")
    fs.writeFileSync(pathFile, "é\n😀\n")
    const ran = run(["match", dialect, patternFile, pathFile])
    check(
      `glob: ? and [...] match a whole emoji, in the ${dialect} dialect`,
      ran.status === 0 && ran.stdout === "11\n00\n01\n",
      `exit ${ran.status} ${ran.signal ?? ""}\n${ran.stdout}${ran.stderr}`
    )
  }

  // More ways out of one state than a byte counts, with the words that match
  // at the end.
  const words = `{${Array.from({ length: 300 }, (_, i) => `x${i}`).join(",")},b}`
  for (const pattern of [`@(${words})`, `a!(c)${words}`, `a${words}`]) {
    fs.writeFileSync(patternFile, `${pattern}\n`)
    fs.writeFileSync(pathFile, "b\nab\nax299\nx299\nx300\n")
    const ran = run(["match", "minimatch", patternFile, pathFile])
    check(
      `glob: the minimatch dialect reads all 301 words of ${pattern.replace(words, "{...}")}`,
      ran.status === 0 && ran.stdout === (pattern.startsWith("@") ? "10010\n" : "01100\n"),
      `exit ${ran.status} ${ran.signal ?? ""}\n${ran.stdout}${ran.stderr}`
    )
  }

  // Written out, the braces are 4 194 304 patterns. The stars and the negations
  // are what a backtracking matcher takes exponential time on.
  const hard = [
    "{a,b}".repeat(22),
    `${"*a".repeat(22)}c`,
    `${"!(b)*".repeat(12)}c`,
    `${"+(a|b)".repeat(22)}c`,
  ]
  const paths = ["ab".repeat(11), "a".repeat(20000)]
  fs.writeFileSync(patternFile, `${hard.join("\n")}\n`)
  fs.writeFileSync(pathFile, `${paths.join("\n")}\n`)
  for (const dialect of DIALECTS) {
    const began = performance.now()
    const ran = run(["match", dialect, patternFile, pathFile])
    const took = performance.now() - began
    check(
      `glob: twenty-two braces in a row, and three patterns that backtrack, are compiled and matched inside ten seconds, in the ${dialect} dialect`,
      ran.status === 0 &&
        ran.stdout === (dialect === "fast" ? "10\n00\n00\n00\n" : "10\n00\n11\n00\n") &&
        took < 10000,
      `exit ${ran.status} ${ran.signal ?? ""} after ${Math.round(took)} ms\n${ran.stdout}${ran.stderr}`
    )
  }

  // Four times the path is four times the time, or a little less with what a
  // process costs to start; a match quadratic in the path would take sixteen.
  // The fastest of five runs is the one the machine disturbed least.
  const fastest = (dialect, length) => {
    fs.writeFileSync(pathFile, `${"a".repeat(length)}\n`)
    let least = Number.POSITIVE_INFINITY
    for (let i = 0; i < 5; i += 1) {
      const began = performance.now()
      const ran = run(["match", dialect, patternFile, pathFile])
      least = ran.status === 0 ? Math.min(least, performance.now() - began) : Number.NaN
    }
    return least
  }
  for (const dialect of DIALECTS) {
    const short = fastest(dialect, 25000)
    const long = fastest(dialect, 100000)
    check(
      `glob: a path four times as long takes less than eight times as long to match, in the ${dialect} dialect`,
      long < short * 8,
      `${short.toFixed(1)} ms for 25000 characters, ${long.toFixed(1)} ms for 100000`
    )
  }
}

/** Every check of the section, over the built driver. */
export const checkGlob = ({ check, skip, driver, emitted, dir }) => {
  const run = runner(driver)
  const suite = { check, skip, run, driver, emitted: runner(...emitted), dir }
  checkMatches(suite)
  checkEmitted(suite)
  checkCompile(suite)
  checkLimits(suite, checkTrees(suite))
}
