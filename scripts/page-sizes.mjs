#!/usr/bin/env node
/**
 * What each half of the page runtime costs a visitor to download.
 *
 *   node scripts/page-sizes.mjs [--check] [--dir <folder>]
 *
 * Every `runtime/page*.mjs` is stripped of its comments and gzipped, and gets a
 * row with its own size, its size with everything it always imports, and its
 * ceiling. The comments go first because a page that ships these files minifies
 * them, and a paragraph that explains a line should never cost anyone bytes.
 * Names and spacing stay, so a row reads a little higher than a minified file.
 *
 * `--check` exits 1 when a file is over its ceiling, has no ceiling, or imports
 * a file this script does not measure, and when a ceiling names a file that is
 * gone; `node tests/run.js page-sizes` runs it.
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
  "page-frame.mjs": 5482, // measured 5,323
  "page-game.mjs": 5898, // measured 5,727
  "page-gfx.mjs": 25172, // measured 24,439
  "page-gpu.mjs": 6072, // measured 5,896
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

/** The paths among `names`, as `measure` keys them: a package is not one. */
const pathsIn = (names) =>
  names.filter((name) => /^\.\.?\//.test(name ?? "")).map((name) => path.posix.normalize(name))

/**
 * The files this one always brings with it. An `import()` is left out: loading
 * a file only when it is needed is what keeps it off this list.
 */
const staticImports = (file) =>
  pathsIn(
    file.statements
      .filter((node) => ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
      .map((node) => node.moduleSpecifier?.text)
  )

/** The files this one loads with an `import()` that spells the path out. */
const lazyImports = (file) => {
  const found = []
  const visit = (node) => {
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      found.push(node.arguments[0]?.text)
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return pathsIn(found)
}

/** Every page file in `dir`, by name, with its gzipped size and what it imports. */
const measure = (dir) => {
  const names = fs.readdirSync(dir).filter((name) => /^page.*\.mjs$/.test(name))
  return new Map(
    names.sort().map((name) => {
      const text = fs.readFileSync(path.join(dir, name), "utf8")
      const file = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)
      return [
        name,
        {
          bytes: gzipSync(stripComments(file), { level: 9 }).length,
          imports: staticImports(file),
          lazy: lazyImports(file),
        },
      ]
    })
  )
}

/**
 * The bytes of `name` and all it reaches, each file counted once. They are added
 * up file by file, because that is how a browser downloads them. A file this
 * script does not measure is left out here, and is a problem of its own below.
 */
const withImports = (name, sizes) => {
  const reached = new Set([name])
  for (const each of reached) {
    for (const next of sizes.get(each).imports.filter((to) => sizes.has(to))) {
      reached.add(next)
    }
  }
  return [...reached].reduce((sum, each) => sum + sizes.get(each).bytes, 0)
}

const { values: flags } = parseArgs({
  options: {
    check: { type: "boolean", default: false },
    dir: { type: "string", default: path.join(root, "runtime") },
  },
})
const pages = measure(flags.dir)

const cell = (value) => String(value).padStart(14)
console.log(`${"gzipped bytes".padEnd(24)}${["own", "with imports", "ceiling"].map(cell).join("")}`)
for (const [name, page] of pages) {
  const cells = [page.bytes, withImports(name, pages), CEILINGS[name] ?? "none"]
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
      .map((to) => `${name} imports ${to}, which has no size here: only page*.mjs files are measured`)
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
