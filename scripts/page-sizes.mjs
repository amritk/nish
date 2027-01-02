#!/usr/bin/env node
/**
 * How many bytes of code each half of the page runtime is.
 *
 *   node scripts/page-sizes.mjs [--check] [--dir <folder>]
 *
 * Every `runtime/page*.mjs` is stripped of its comments and gzipped, and gets a
 * row with its own size, its size with everything it always imports, and its
 * ceiling. The comments go first so that explaining a line never uses up a
 * file's ceiling. They are part of what a visitor downloads all the same: the
 * builds in this repository copy these files as they are. The last column is
 * that download, comments and imports included. No ceiling holds it; the budget
 * on it is bench/realtime's first-paint row.
 *
 * `--check` exits 1 when a file is over its ceiling, has no ceiling, or loads
 * a script this one does not measure, and when a ceiling names a file that is
 * gone; `node tests/run.js page-sizes` runs it. An import() or a worker of a
 * plain variable is left alone, because its caller chooses the file.
 * `--dir` measures another folder against the same ceilings.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { gzipSync } from "node:zlib"
import ts from "typescript"

/**
 * The most bytes each file may be, stripped and gzipped. A ceiling is the
 * measured size plus 3 percent, rounded down, so that a fix fits and a feature
 * does not: a feature belongs in a file of its own, which a page downloads only
 * when its program uses it.
 *
 * To raise one, say in the pull request what the bytes buy, and set it to the
 * new measurement plus 3 percent. A new page file adds its line here. The first
 * set was measured on 2026-12-23 with Node 22.24.0.
 */
const CEILINGS = {
  "page-datagram.mjs": 2851, // measured 2,768
  "page-device.mjs": 1436, // measured 1,395
  "page-fetch.mjs": 2062, // measured 2,002
  "page-frame.mjs": 3311, // measured 3,215
  "page-game.mjs": 5898, // measured 5,641
  "page-gfx-advice.mjs": 957, // measured 929
  "page-gfx-audio.mjs": 1996, // measured 1,938
  "page-gfx-help.mjs": 3290, // measured 3,194
  "page-gfx-image.mjs": 2165, // measured 2,102
  "page-gfx-input.mjs": 2310, // measured 2,242
  "page-gfx-mesh.mjs": 2602, // measured 2,526
  "page-gfx-picture.mjs": 1585, // measured 1,539
  "page-gfx-screen.mjs": 1378, // measured 1,338
  "page-gfx-sprite.mjs": 2404, // measured 2,334
  "page-gfx-stream.mjs": 1101, // measured 1,069
  "page-gfx-text.mjs": 4210, // measured 4,088
  "page-gfx-ui.mjs": 2156, // measured 2,122
  "page-gfx.mjs": 28320, // measured 27,496
  "page-gpu.mjs": 6072, // measured 5,896
  "page-parts.mjs": 751, // measured 749
  "page-save.mjs": 1160, // measured 1,127
  "page-socket.mjs": 2345, // measured 2,277
  "page.mjs": 1575, // measured 1,530
}

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")

/**
 * The source with every comment gone, and the blank lines they leave. It goes
 * through TypeScript's own parser because only a parser can tell a comment from
 * a `//` inside a string, a template or a regular expression.
 */
const stripComments = (file) => {
  let out = ""
  const visit = (node) => {
    const children = node.getChildren(file)
    if (children.length > 0) {
      // A JSDoc block is a child of the node it documents, and is a comment.
      for (const child of children.filter((each) => !ts.isJSDoc(each))) {
        visit(child)
      }
      return
    }
    const gap = file.text.slice(node.getFullStart(), node.getStart(file))
    if (gap.includes("\n")) {
      out += `\n${/[ \t]*$/.exec(gap)[0]}`
    } else if (gap !== "") {
      out += " "
    }
    out += node.getText(file)
  }
  visit(file)
  return out.trim()
}

/** What a file calls another, as `measure` keys it. A package or an absolute path keeps its spelling, and matches none. */
const keyOf = (name) => (/^\.\.?\//.test(name) ? path.posix.normalize(name) : name)

/**
 * The files this one always brings with it. An `import()` is left out: loading
 * a file only when it is needed is what keeps it off this list.
 */
const staticImports = (file) =>
  file.statements
    .filter((node) => ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
    .filter((node) => node.moduleSpecifier !== undefined)
    .map((node) => keyOf(node.moduleSpecifier.text))

/**
 * What an expression that names a file says: a string's text, or the source of a
 * path put together from parts, which matches no file and so is reported. A plain
 * variable says nothing, and neither does a `new URL()`, which is visited itself.
 */
const spelled = (node, file) =>
  node === undefined || ts.isIdentifier(node) || ts.isNewExpression(node)
    ? undefined
    : (node.text ?? node.getText(file))

/**
 * Whether a path is sure to end as a file that is not a script. One put together
 * from parts has to close with a quote, because a last part such as `file.name`
 * looks like an ending and is not one.
 */
const isOtherFile = ({ text }, name) =>
  (text === undefined ? /\.(?![cm]?js\b)\w+["'`]$/ : /\.(?![cm]?js$)\w+$/).test(name)

/**
 * The scripts this one loads when it needs them: with an `import()`, as a worker,
 * or as a `new URL("./worker.mjs", import.meta.url)`, which is how a worker is
 * usually named. That last one can name a picture or a module too, so a path that
 * ends as one is left out.
 */
const lazyImports = (file) => {
  const found = []
  const visit = (node) => {
    const [first, second] = node.arguments ?? []
    const makes = ts.isNewExpression(node) ? node.expression.getText(file).replace(/^globalThis\./, "") : ""
    const imports = ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword
    if (imports || makes === "Worker" || makes === "SharedWorker") {
      found.push(spelled(first, file))
    } else if (makes === "URL" && second?.getText(file) === "import.meta.url") {
      const name = spelled(first, file)
      found.push(name === undefined || isOtherFile(first, name) ? undefined : name)
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return found.filter((name) => name !== undefined).map(keyOf)
}

const gzipped = (text) => gzipSync(text, { level: 9 }).length

/** Every page file in `dir`, by name, with its gzipped sizes and what it imports. */
const measure = (dir) => {
  const names = fs.readdirSync(dir).filter((name) => /^page.*\.mjs$/.test(name))
  return new Map(
    names.sort().map((name) => {
      const text = fs.readFileSync(path.join(dir, name), "utf8")
      const file = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)
      return [
        name,
        {
          bytes: gzipped(stripComments(file)),
          served: gzipped(text),
          imports: staticImports(file),
          lazy: lazyImports(file),
        },
      ]
    })
  )
}

/**
 * One size of `name` and of all it reaches, each file counted once. They are added
 * up file by file, because that is how a browser downloads them. A file this
 * script does not measure is left out here, and is a problem of its own below.
 */
const withImports = (name, sizes, size) => {
  const reached = new Set([name])
  for (const each of reached) {
    for (const next of sizes.get(each).imports.filter((to) => sizes.has(to))) {
      reached.add(next)
    }
  }
  return [...reached].reduce((sum, each) => sum + sizes.get(each)[size], 0)
}

const { values: flags } = parseArgs({
  options: {
    check: { type: "boolean", default: false },
    dir: { type: "string", default: path.join(root, "runtime") },
  },
})
const pages = measure(flags.dir)

const cell = (value) => String(value).padStart(14)
console.log(
  `${"gzipped bytes".padEnd(24)}${["own", "with imports", "ceiling", "as served"].map(cell).join("")}`
)
for (const [name, page] of pages) {
  const cells = [
    page.bytes,
    withImports(name, pages, "bytes"),
    CEILINGS[name] ?? "none",
    withImports(name, pages, "served"),
  ]
  console.log(`${name.padEnd(24)}${cells.map(cell).join("")}`)
}

const problems = [
  ...[...pages]
    .filter(([name, page]) => page.bytes > CEILINGS[name])
    .map(([name, page]) => `${name} is ${page.bytes} bytes, over its ceiling of ${CEILINGS[name]}`),
  ...[...pages.keys()]
    .filter((name) => !Object.hasOwn(CEILINGS, name))
    .map((name) => `${name} has no ceiling: add one to CEILINGS in scripts/page-sizes.mjs`),
  ...[...pages].flatMap(([name, page]) =>
    [...page.imports, ...page.lazy]
      .filter((to) => !pages.has(to))
      .map((to) => `${name} loads ${to}, which has no size here: only page*.mjs files are measured`)
  ),
  ...Object.keys(CEILINGS)
    .filter((name) => !pages.has(name))
    .map((name) => `CEILINGS names ${name}, which is not there`),
]
for (const problem of problems) {
  console.log(`page-sizes: ${problem}`)
}
if (flags.check && problems.length > 0) {
  process.exitCode = 1
}
