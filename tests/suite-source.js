/**
 * The suite's own source, for the checks that read it.
 *
 * Several checks of `tests/run.js` are about the suite's text: that each
 * section is dealt to one shard, that a run opens one verifier memo, that a
 * compile states its `--allow-panics`. They read it here, so they give the
 * same answer whether a section stands in `tests/run.js` or in a file of
 * `tests/suite/`: a check that opened `tests/run.js` itself would go on
 * passing over the sections that moved out of it.
 */
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

const require = createRequire(import.meta.url)

/** `tests/run.js`, then every file of `tests/suite/` by name, each as `{ name, text }` with its path from `root`. */
const suiteFiles = (root) => {
  const dir = path.join(root, "tests", "suite")
  const parts = fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((name) => name.endsWith(".js"))
        .sort()
    : []
  return ["tests/run.js", ...parts.map((name) => `tests/suite/${name}`)].map((name) => ({
    name,
    text: fs.readFileSync(path.join(root, name), "utf8"),
  }))
}

/**
 * The suite's top-level statements in the order a run reaches them, as
 * TypeScript syntax nodes: those of `files[0]`, with a module of `files` it
 * imports read in place of the import, once, and the body of a group function
 * read in place of its call, `netTcpSections()` or the same awaited. A node's
 * own file is `node.getSourceFile()`.
 *
 * A group function is one whose name ends in `Sections`, as
 * `scripts/split-suite.mjs` names them: `summarise` is called with nothing
 * too, and holds no section. The function a call was read in place of is left
 * out where it is declared, so no statement is in the list twice. One that no
 * call this can follow names stays, for `dealProblems` to refuse
 * (`isUncalledGroup`), and a module nothing imports is read last, so its groups
 * are refused too.
 */
export const suiteStatements = (files) => {
  const ts = require("typescript")
  const sources = new Map(
    files.map(({ name, text }) => [
      name,
      ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS),
    ])
  )
  const [main] = sources.values()
  const importOf = (statement) =>
    ts.isImportDeclaration(statement)
      ? sources.get(
          path.posix.join(
            path.posix.dirname(statement.getSourceFile().fileName),
            statement.moduleSpecifier.text
          )
        )
      : undefined

  /** The body of each function a suite module declares at its top level, by name. */
  const groups = new Map()
  for (const source of sources.values()) {
    if (source === main) {
      continue
    }
    for (const statement of source.statements.filter(ts.isVariableStatement)) {
      for (const { name, initializer } of statement.declarationList.declarations) {
        if (initializer !== undefined && ts.isArrowFunction(initializer) && ts.isBlock(initializer.body)) {
          groups.set(name.text, { statement, body: initializer.body })
        }
      }
    }
  }
  const groupCalled = (statement) => {
    if (!ts.isExpressionStatement(statement)) {
      return undefined
    }
    const { expression } = statement
    const call = ts.isAwaitExpression(expression) ? expression.expression : expression
    return ts.isCallExpression(call) &&
      call.arguments.length === 0 &&
      /Sections$/.test(call.expression.getText())
      ? groups.get(call.expression.getText())
      : undefined
  }
  const called = new Set(main.statements.map((statement) => groupCalled(statement)?.statement))

  const seen = new Set()
  const read = (source) => {
    seen.add(source)
    return [...source.statements].flatMap((statement) => {
      const imported = importOf(statement)
      if (imported !== undefined && !seen.has(imported)) {
        return [...read(imported), statement]
      }
      if (called.has(statement)) {
        return []
      }
      const group = source === main ? groupCalled(statement) : undefined
      return group === undefined ? [statement] : [...group.body.statements]
    })
  }
  return [...sources.values()].flatMap((source) => (seen.has(source) ? [] : read(source)))
}

/**
 * Whether `statement`, one of `suiteStatements`, declares a group function: one
 * whose call was read has its body in the list instead, so this one never runs.
 */
export const isUncalledGroup = (statement) => {
  const ts = require("typescript")
  return (
    ts.isVariableStatement(statement) &&
    statement.getSourceFile().fileName.startsWith("tests/suite/") &&
    statement.declarationList.declarations.some(
      ({ name, initializer }) =>
        /Sections$/.test(name.getText()) && initializer !== undefined && ts.isArrowFunction(initializer)
    )
  )
}

/** Where `node` is, for a message: `tests/run.js:120`. */
export const placeOf = (node) => {
  const source = node.getSourceFile()
  return `${source.fileName}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}`
}

/**
 * The suite of the checkout at `root`: its `files`, their `text` joined, and
 * its ordered `statements` (`suiteStatements`), parsed when first asked for,
 * since only two of the checks need them and the parse takes a second.
 */
export const suiteSource = (root) => {
  const files = suiteFiles(root)
  let statements
  return {
    files,
    text: files.map(({ text }) => text).join("\n"),
    get statements() {
      statements ??= suiteStatements(files)
      return statements
    },
  }
}
