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

/** Calls `act` on every node of `statements`. */
const walk = (statements, act) => {
  const ts = require("typescript")
  const visit = (node) => {
    act(node)
    ts.forEachChild(node, visit)
  }
  for (const statement of statements) {
    visit(statement)
  }
}

/**
 * The string literals in the condition of every `if` that selects sections:
 * `selects("a", "b")`, `!only || "a".includes(only)`, or a list's `.some(`.
 */
export const sectionWords = (statements) => {
  const ts = require("typescript")
  const words = []
  walk(statements, (node) => {
    if (ts.isIfStatement(node) && /^(?:selects\(|!only \|\|)/.test(node.expression.getText())) {
      walk([node.expression], (inner) => {
        if (ts.isStringLiteral(inner)) {
          words.push(inner.text)
        }
      })
    }
  })
  return words
}

/**
 * The programs of `tests/link/` the suite compiles and then runs `opt -O2` on:
 * each whose `main.ts` is named before an `"opt", ["-O2", ...]` in the same
 * block, however far before, or at most 14 statements before it in any block.
 *
 * The distance is what finds a call under an `if`, a `try` or a callback below
 * the name, a name in a block above the call, and two top-level statements. It
 * is in statements because lines move when a file is formatted. Each statement
 * starts a line and the first of a block may share its brace's, so that one is
 * not counted, and 14 statements are never fewer than 14 lines hold.
 */
export const optimisedPrograms = (statements) => {
  const ts = require("typescript")
  const blockOf = (node) => (node === undefined || ts.isBlock(node) ? node : blockOf(node.parent))
  const isOptimiser = (node) => {
    const siblings = node.parent.arguments ?? node.parent.elements ?? []
    const options = siblings[siblings.indexOf(node) + 1]
    return node.text === "opt" && siblings.includes(node) && options?.elements?.[0]?.text === "-O2"
  }
  const topLevel = new Set(statements)
  const named = []
  const calls = []
  let at = 0
  walk(statements, (node) => {
    if (topLevel.has(node) || node.parent.statements?.indexOf(node) > 0) {
      at++
    }
    if (ts.isStringLiteral(node)) {
      const [, program] = /^tests\/link\/(\w+)\/main\.ts$/.exec(node.text) ?? []
      if (program !== undefined) {
        named.push({ program, at, block: blockOf(node) })
      } else if (isOptimiser(node)) {
        calls.push({ at, block: blockOf(node) })
      }
    }
  })
  const isBefore = (name, call) =>
    name.at <= call.at && (call.at - name.at <= 14 || (call.block !== undefined && name.block === call.block))
  return [
    ...new Set(
      named.filter((name) => calls.some((call) => isBefore(name, call))).map(({ program }) => program)
    ),
  ]
}

/** What the top-level constant `name` of `statements` is the `&&` of. */
export const conditionsOf = (statements, name) => {
  const ts = require("typescript")
  const operands = (node) =>
    ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
      ? [...operands(node.left), ...operands(node.right)]
      : [node.getText()]
  return statements
    .filter(ts.isVariableStatement)
    .flatMap(({ declarationList }) => [...declarationList.declarations])
    .filter((declared) => declared.name.getText() === name)
    .flatMap(({ initializer }) => operands(initializer))
}

/** `text` less its comment lines, in the suite's languages and the others CI's jobs are written in. */
export const lessComments = (text) =>
  text
    .split("\n")
    .filter((line) => !/^\s*(\/\/|#|\*|\/\*)/.test(line))
    .join("\n")

/** `text` as if each call and list in it stood on one line. */
export const onOneLine = (text) =>
  text
    .replace(/\s*\n\s*(?=\.\w)/g, "")
    .replace(/\s+/g, " ")
    .replace(/([([]) /g, "$1")
    .replace(/,? ([)\]])/g, "$1")

// docs/ itself as a path or an element of a list, or a glob over it; root walks by the forms
// tests/, scripts/ and bench/ use.
const DOCS_DIR =
  /["'`]docs\/?["'`](?<=\[[^()[\]]*)|["'`]docs\/?["'`](?!\s*,\s*["'`])|(^|[^\w.-])docs\/\*(?!\.mjs)/
const ROOT_WALK =
  /readdirSync\(\s*root\s*[,)]|["'`]ls-files["'`](?:\s*,\s*["'`]-z["'`])?\s*\]|["'`]ls-files["'`],\s*["'`]--cached[^\]]*--exclude-standard["'`](?:\s*,\s*["'`]-z["'`])?\s*\]|walk\w*\(\s*["'`]{2}\s*\)|\bfind \. /
const LISTING = new RegExp(`${DOCS_DIR.source}|${ROOT_WALK.source}`, "g")

/**
 * Every place `text`, code without comments (`lessComments`), lists docs/ or the checkout's root, each as
 * `shown`, the code around it, and `isIn(wanted)`, whether it is part of an
 * occurrence of `wanted`, on one line or on several.
 */
export const listingsIn = (text) => {
  const code = onOneLine(text)
  return [...code.matchAll(LISTING)].map(({ index, 0: found }) => {
    const from = index + found.length - found.trimStart().length
    const to = index + found.trimEnd().length
    return {
      shown: code.slice(Math.max(0, from - 40), to + 40),
      isIn: (wanted) => {
        for (let at = code.indexOf(wanted); at >= 0 && at <= from; at = code.indexOf(wanted, at + 1)) {
          if (at + wanted.length >= to) {
            return true
          }
        }
        return false
      },
    }
  })
}
