#!/usr/bin/env node
// No bare `number` in the compiler, and in std/ only where the type has to
// follow the number mode. `number` is `i32` by default and `f64` under
// `--compat` or `--number-mode f64`, so src/, which is built in one mode, says
// `i32`; a std/ declaration a caller of either mode reaches through `length`,
// an index or a comparator cannot, and `kept` below names each of those.
//
//   node scripts/bare-number.mjs            check the tree (npm run lint)
//   node scripts/bare-number.mjs --root D   check the copy at D, its files found by walking D
//                                           rather than git (tests/run.js plants a `number` in
//                                           one and expects exit 1)
//
// It parses each file with the `typescript` package, so a `number` in a
// comment, a string or a template is not one. A site is named by its file and
// the declarations around it, outermost first: `findIndex.i` is the `i` in
// `findIndex`, and `findIndex` alone is its return type. It fails on a site
// `kept` does not name, and on a name in `kept` with no site left, so the list
// only shrinks unless somebody adds to it on purpose.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import ts from "typescript"

/** The `number`s that stay: why, in which file, and one name per site. */
const kept = [
  {
    file: "std/array.ts",
    why: "an index, or a bound compared with `length`: both are the mode's number",
    names: [
      "map.i",
      "mapIndexed.f.i",
      "mapIndexed.i",
      "filter.i",
      "filterIndexed.pred.i",
      "filterIndexed.i",
      "some.i",
      "someIndexed.pred.i",
      "someIndexed.i",
      "every.i",
      "everyIndexed.pred.i",
      "everyIndexed.i",
      "findIndex",
      "findIndex.i",
      "findIndexIndexed.pred.i",
      "findIndexIndexed",
      "findIndexIndexed.i",
      "forEach.i",
      "forEachIndexed.f.i",
      "forEachIndexed.i",
      "slice.start",
      "slice.end",
      "sliceFrom.start",
      "reduce.i",
      "reduceIndexed.f.i",
      "reduceIndexed.i",
      "find.i",
      "findIndexed.pred.i",
      "findIndexed.i",
      "findScalar.i",
      "findScalarIndexed.pred.i",
      "findScalarIndexed.i",
    ],
  },
  {
    file: "std/collections.ts",
    why: "a size the caller reads or passes as its own number",
    names: ["Map.size", "Map.reserveSlots.n", "Set.size"],
  },
  {
    file: "std/crypto/jwt.ts",
    why: "the index a `.filter` callback is handed, which is the mode's number",
    names: ["jwtSlice.k"],
  },
  {
    file: "std/crypto/rsa.ts",
    why: "the index a `.filter` callback is handed, which is the mode's number",
    names: ["rsaDerUnsigned.k", "rsaBytesFromLimbs.k"],
  },
  {
    file: "std/crypto/sha1.ts",
    why: "a `length`, or an offset compared with one",
    names: ["sha1.n", "sha1.off"],
  },
  {
    file: "std/crypto/sha256.ts",
    why: "a `length`, or an offset compared with one",
    names: ["sha256AbsorbLong.n", "sha256AbsorbLong.off", "sha256AbsorbWhole.n"],
  },
  {
    file: "std/crypto/sha3.ts",
    why: "a `length`, or an offset compared with one",
    names: ["sha3AbsorbWhole.n", "sha3AbsorbWhole.off"],
  },
  {
    file: "std/crypto/sha512.ts",
    why: "a `length`, or an offset compared with one",
    names: ["Sha512Engine.absorbWhole.n", "Sha512Engine.absorbWhole.off"],
  },
  { file: "std/failure.ts", why: "compared with an array's `length`", names: ["CHAIN_LIMIT"] },
  {
    file: "std/json-constraints.ts",
    why: "a comparator's answer, taken from two lengths",
    names: ["jsonOrderStrings"],
  },
  { file: "std/map.ts", why: "a size the caller passes as its own number", names: ["reserve._n"] },
  {
    file: "std/property.ts",
    why: "the index a `.filter` callback is handed, which is the mode's number",
    names: ["without.i", "withDraw.i"],
  },
  {
    file: "std/sort.ts",
    why: "a comparator's answer, which a caller writes as `a - b` in its own mode",
    names: ["insertionRun.cmp", "mergeRuns.cmp", "mergePass.cmp", "sortWith.cmp"],
  },
]

const usage = "the only flag is --root D"
const fail = (message) => {
  console.error(`bare-number: ${message}; ${usage}`)
  process.exit(2)
}
let rootArg
const args = process.argv.slice(2)
for (let i = 0; i < args.length; i++) {
  const a = args[i]
  if (a === "--root") {
    const value = args[i + 1]
    if (value === undefined || value.startsWith("--")) {
      fail("--root needs a value")
    }
    rootArg = value
    i++
  } else {
    fail(`unknown argument ${a}`)
  }
}
const root = path.resolve(rootArg ?? path.join(import.meta.dirname, ".."))
if (!fs.existsSync(path.join(root, "std")) || !fs.statSync(path.join(root, "std")).isDirectory()) {
  fail(`${root} has no std/ directory`)
}
const scanned = ["std", "src"]

/** The `number` types in `source`: `{ line, name }`, `name` the declarations around it joined by `.`. */
const bareNumbers = (file, source) => {
  // A third of the files never write the word, and parsing is what this script spends its time on.
  if (!/\bnumber\b/.test(source)) {
    return []
  }
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, false)
  const found = []
  const visit = (node, names) => {
    if (node.kind === ts.SyntaxKind.NumberKeyword) {
      found.push({
        line: parsed.getLineAndCharacterOfPosition(node.end).line + 1,
        name: names.join(".") || "(top level)",
      })
    }
    const name = node.name !== undefined && ts.isIdentifier(node.name) ? [node.name.text] : []
    const inside = [...names, ...name]
    ts.forEachChild(node, (child) => visit(child, inside))
  }
  visit(parsed, [])
  return found
}

/** The `.ts` files under `dir` of `root`, as `/`-separated paths from `root`. */
const walk = (dir) => {
  const at = path.join(root, dir)
  if (!fs.existsSync(at)) {
    return []
  }
  return fs.readdirSync(at, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) {
      return walk(`${dir}/${e.name}`)
    }
    return e.name.endsWith(".ts") ? [`${dir}/${e.name}`] : []
  })
}
// The live tree lists what git tracks; a --root copy need not be a repository, so it is walked.
const files =
  rootArg === undefined
    ? execFileSync("git", ["ls-files", "--", ...scanned.map((d) => `${d}/*.ts`)], {
        cwd: root,
        encoding: "utf8",
      })
        .split("\n")
        .filter(Boolean)
    : scanned.flatMap(walk)

/** Each kept site not yet met, as `file name`; two sites of one name are two entries. */
const left = kept.flatMap(({ file, names }) => names.map((name) => `${file} ${name}`))
const refused = []
for (const file of files) {
  for (const { line, name } of bareNumbers(file, fs.readFileSync(path.join(root, file), "utf8"))) {
    const at = left.indexOf(`${file} ${name}`)
    if (at < 0) {
      refused.push(`  ${file}:${line}: ${name}`)
    } else {
      left.splice(at, 1)
    }
  }
}
if (refused.length > 0) {
  console.error(
    `bare-number: a bare \`number\`; write \`i32\`, or \`f64\` for a fraction (in std/, one that has to follow the number mode is named in \`kept\` in scripts/bare-number.mjs, with why):\n${refused.join("\n")}`
  )
}
if (left.length > 0) {
  console.error(
    `bare-number: \`kept\` in scripts/bare-number.mjs names a \`number\` that is gone; take it out of the list:\n${left.map((l) => `  ${l}`).join("\n")}`
  )
}
if (refused.length > 0 || left.length > 0) {
  process.exit(1)
}
// The count per directory lets tests/run.js see that the listing found the files it should.
const counts = scanned.map((d) => `${files.filter((f) => f.startsWith(`${d}/`)).length} ${d}/`)
console.log(`bare-number: no unlisted \`number\` in ${counts.join(", ")} files`)
