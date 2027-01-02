/** What tests touch of a change: contract clauses, generated files and test programs. */
import { listFiles } from "./git.mjs"
import { codeLines, importGraph, libraryFile, linesInside, readModule } from "./source.mjs"
import { Refusal } from "./text.mjs"

/** The generated files a CI command compares byte for byte with what it makes again. */
const GENERATED = [
  { prefix: "tests/self/goldens/", command: "node tests/run.js selfhost" },
  { prefix: "tests/differential/goldens/", command: "node tests/run.js differential" },
  { prefix: "docs/reference/", command: "node scripts/gen-reference.mjs --check" },
  { prefix: "docs/site/break/", command: "node examples/break-web/build.mjs --check" },
  { file: "demos/manifest.json", command: "node examples/gfx/demos/build.mjs --check" },
]

/** The CI command that makes `file` again, or undefined when it is not a generated file. */
export const commandFor = (file) =>
  GENERATED.find((g) => g.file === file || (g.prefix !== undefined && file.startsWith(g.prefix)))?.command

/** Every function name a clause calls, however deep in the clause the call is. */
const callsIn = (node) => {
  if (node === null || typeof node !== "object") {
    return []
  }
  const own =
    typeof node.call === "string" && /^[\p{L}$_][\p{L}\p{N}$_]*$/u.test(node.call) ? [node.call] : []
  return [...own, ...Object.values(node).flatMap(callsIn)]
}

const listOf = (value) => (Array.isArray(value) ? value : [])

/** The `{ file, function, contract, clause }` of every call a contract makes into `std/`. */
const readCalls = (contract, text) => {
  let json
  try {
    json = JSON.parse(text)
  } catch (error) {
    throw new Refusal(`${contract} is not JSON: ${error.message}`)
  }
  const modules = new Map(listOf(json?.functions).map((fn) => [fn?.name, fn?.module]))
  return listOf(json?.clauses).flatMap((clause) =>
    [...new Set(callsIn(clause))].flatMap((name) => {
      const file = libraryFile(String(modules.get(name) ?? json.target?.module))
      return file === undefined ? [] : [{ file, name, contract, clause: String(clause.id) }]
    })
  )
}

/**
 * The exported `std/` functions that a contract clause calls and that hold a
 * line of `added`, a map from a file to its new line numbers. `lines` is where
 * their code is: a comment has nothing a test could call.
 */
export const calledFunctions = (root, head, added, read) => {
  const contracts = listFiles(root, head, "contracts").filter(
    (file) => /^contracts\/[^/]+\.json$/.test(file) && !file.endsWith(".survivors.json")
  )
  const calls = contracts.flatMap((file) => readCalls(file, read(file) ?? "null"))
  return [...added].flatMap(([file, numbers]) => {
    const ofFile = calls.filter((call) => call.file === file)
    if (ofFile.length === 0) {
      return []
    }
    const text = read(file)
    const withCode = codeLines(file, text)
    return readModule(file, text)
      .declarations.filter((declaration) => declaration.exported)
      .flatMap((declaration) =>
        declaration.names.flatMap((name) => {
          const lines = linesInside(text, [declaration.span]).intersection(withCode)
          const clauses = new Map()
          for (const call of ofFile.filter((c) => c.name === name)) {
            clauses.set(call.contract, [...(clauses.get(call.contract) ?? []), call.clause])
          }
          const isShown = clauses.size > 0 && numbers.some((number) => lines.has(number))
          return isShown ? [{ name, file, lines, clauses }] : []
        })
      )
  })
}

/** The directory of a test program that has one of its own, from the path of any file in it. */
const programDirectory = (file) => /^tests\/(?:link|cases)\/[^/]+(?=\/)/.exec(file)?.[0]

/** The test program a path under `tests/link/` or `tests/cases/` belongs to, among those that `exist`. */
const programOf = (file, exist) => {
  const directory = programDirectory(file)
  if (directory !== undefined) {
    return exist.has(directory) ? directory : undefined
  }
  // `add.out` and `add.link.args` belong to `add.ts`.
  for (let stem = file; /\.[^./]*$/.test(stem); ) {
    stem = stem.replace(/\.[^./]*$/, "")
    if (exist.has(`${stem}.ts`)) {
      return `${stem}.ts`
    }
  }
  return undefined
}

/** The test programs whose imports reach one of `changed`, or that hold one, sorted. */
export const testPrograms = (root, head, changed, read) => {
  const roots = ["std", "tests/link", "tests/cases"]
  // Reading every program's imports takes a second, and most changes touch none of these.
  if (![...changed].some((file) => roots.some((dir) => file.startsWith(`${dir}/`)))) {
    return []
  }
  const files = listFiles(root, head, ...roots)
  const reach = importGraph(files, (file) => read(file) ?? "")
  const sources = files.filter((file) => /^tests\/(?:link|cases)\/.*\.ts$/.test(file))
  const exist = new Set(sources.map((file) => programDirectory(file) ?? file))
  const reaching = sources.filter((file) => !changed.isDisjointFrom(reach(file)))
  const programs = [...changed, ...reaching].map((file) => programOf(file, exist))
  return [...new Set(programs)].filter((program) => program !== undefined).sort()
}
