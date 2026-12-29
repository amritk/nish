/**
 * Which `tests/link` programs may be built as one, and the source of that one
 * program.
 *
 *   node tests/link-groups.js            what tests/link-groups.json holds, and what is wrong with it
 *   node tests/link-groups.js --propose  write it again, with every new test in a group with room
 *
 * Most of what a link test costs is its build, and most of that is the same
 * library compiled again. A group is up to `GROUP_MAX` tests whose modules can
 * stand in one program: each `main` is renamed `case_<test>`, and a new `main`
 * runs the one its first argument names. Each test still runs in a process of
 * its own, so one test's panic, exit code or leak never reaches another's.
 * `tests/run.js --share <tests>` is what asks for it; a run without the flag
 * builds every test alone.
 *
 * A test shares only when everything about it is on the list of what is known
 * to be the same in a shared program (`soloReason`), so a side file or a form
 * nobody thought of stays alone. The groups are committed rather than made up
 * by each run, so two runs that share the same tests build the same programs.
 */
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { linkPrograms } from "./self/corpus.js"
import { LINK_SERIAL, SECTION_LINKS, speedLinks } from "./suite/sections.js"

const require = createRequire(import.meta.url)
const repo = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const GROUPS_FILE = path.join(repo, "tests", "link-groups.json")

/** The most tests one program holds: what bounds the cost of one that does not build. */
export const GROUP_MAX = 60
/** The fewest members of a group a run has to name for their shared program to be worth its build. */
export const SHARE_MIN = 5

/** The side files that say what a run prints and exits with, which hold for a shared program too. */
const RUN_FILES = new Set(["expected.out", "expected.code", "expected.stderr"])

/** The tests nothing in their files gives away, each with why it stays alone. */
const ALONE = new Map([
  ["net_outbound", "it starts its own program again, which in a shared one would be another test's"],
  ["sqlite_link", "it reports a setting of the build that a neighbour with threads changes"],
])

/** The globals a test cannot name and share: `process.<name>`, and the same names from `nish:process`. */
const PROCESS_NAMES = new Set(["exit", "argv"])
const HOST_NAMES = new Set(["setRawMode", "readStdin"])

/** The groups in the committed list, by name. */
export const readGroups = (file = GROUPS_FILE) => JSON.parse(fs.readFileSync(file, "utf8"))

/**
 * The rules over the tests in `linkDir`. The suite asks about `tests/link`;
 * its own section asks about tests it writes under `build/`.
 */
export const openLinkGroups = ({ root = repo, linkDir = path.join(root, "tests", "link") } = {}) => {
  // Read on the first question, so that a run that shares nothing never loads it.
  let ts = null
  const stdDir = path.join(root, "std") + path.sep
  const speed = speedLinks(root)
  const readLater = new Set(Object.values(SECTION_LINKS).flat())

  /** The file an import of `spec` in `from` reads: `null` for a compiler module, `undefined` for a package. */
  const resolve = (from, spec) => {
    if (spec.startsWith("nish:")) {
      return null
    }
    let base
    if (spec.startsWith("nish/")) {
      base = path.join(stdDir, spec.slice("nish/".length))
    } else if (spec.startsWith(".")) {
      // `./x.js` means `x.ts`, as `resolveModule` in src/support/paths.ts has it.
      base = path.resolve(path.dirname(from), spec).replace(/\.js$/, ".ts")
    }
    return base && [base, `${base}.ts`, path.join(base, "index.ts")].find((file) => isFile(file))
  }

  /** What one source file imports, exports, declares and names. */
  const factsOf = memo((file) => {
    ts ??= require("typescript")
    const text = fs.readFileSync(file, "utf8")
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
    const facts = {
      text,
      imports: [],
      functions: [],
      declares: [],
      types: [],
      mains: [],
      mainNames: 0,
      solo: null,
    }
    const refuse = (why) => {
      facts.solo ??= why
    }
    const isExported = (node) => node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false
    const addFunction = (name, fn) => {
      facts.functions.push(name.text)
      if (name.text === "main") {
        facts.mains.push({ at: name.getStart(), fn })
      }
    }
    for (const node of source.statements) {
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
        if (node.moduleSpecifier === undefined) {
          // `export { a }`: the kind of `a` is not looked up, so it counts as both.
          for (const { name } of node.exportClause?.elements ?? []) {
            facts.functions.push(name.text)
            facts.types.push(name.text)
          }
          continue
        }
        const spec = node.moduleSpecifier
        facts.imports.push({
          spec: spec.text,
          target: resolve(file, spec.text),
          start: spec.getStart() + 1,
          end: spec.getEnd() - 1,
        })
        if (spec.text === "nish:process") {
          for (const { name, propertyName } of node.importClause?.namedBindings?.elements ?? []) {
            if (PROCESS_NAMES.has((propertyName ?? name).text)) {
              refuse(`names process.${(propertyName ?? name).text}`)
            }
          }
        }
      } else if (ts.isVariableStatement(node)) {
        for (const { name, initializer } of isExported(node) ? node.declarationList.declarations : []) {
          if (ts.isIdentifier(name) && initializer !== undefined && ts.isArrowFunction(initializer)) {
            addFunction(name, initializer)
          }
        }
      } else if (ts.isFunctionDeclaration(node)) {
        if (node.body === undefined) {
          const takes = node.parameters.map(({ type }) => type?.getText())
          facts.declares.push([node.name.text, `(${takes.join(", ")}) => ${node.type?.getText()}`])
        } else if (isExported(node)) {
          addFunction(node.name, node)
        }
      } else if (ts.isClassDeclaration(node) || ts.isInterfaceDeclaration(node)) {
        if (isExported(node)) {
          facts.types.push(node.name.text)
        }
      } else if (!ts.isTypeAliasDeclaration(node) && !ts.isEnumDeclaration(node)) {
        refuse("runs a statement outside every function")
      }
    }
    const visit = (node) => {
      if (ts.isIdentifier(node)) {
        facts.mainNames += node.text === "main" ? 1 : 0
        if (HOST_NAMES.has(node.text)) {
          refuse(`names ${node.text}`)
        }
      } else if (ts.isPropertyAccessExpression(node)) {
        if (node.expression.getText() === "process" && PROCESS_NAMES.has(node.name.text)) {
          refuse(`names process.${node.name.text}`)
        }
      } else if (
        ts.isLiteralExpression(node) ||
        ts.isTemplateHead(node) ||
        ts.isTemplateMiddleOrTemplateTail(node)
      ) {
        if (node.text.includes("/proc/self/exe")) {
          refuse("names /proc/self/exe")
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
    return facts
  })

  const entryOf = (name) => path.join(linkDir, name, "main.ts")

  /** Every source file the test `name` compiles, its entry first, with the first package import met, if any. */
  const closureOf = memo((name) => {
    const files = new Set([entryOf(name)])
    let outside = null
    for (const file of files) {
      for (const { spec, target } of factsOf(file).imports) {
        if (target) {
          files.add(target)
        } else if (target === undefined) {
          outside ??= spec
        }
      }
    }
    return { files: [...files], outside }
  })

  /** The nearest package.json above `file` is the repository's own, so its names are the root package's. */
  const inRootPackage = memo((file) => {
    let dir = path.dirname(file)
    while (dir !== root && !isFile(path.join(dir, "package.json"))) {
      dir = path.dirname(dir)
    }
    return dir === root
  })

  const returns = (fn) => fn.type?.getText()
  /** Why the test `name` cannot be built with others, or `null` when it can. */
  const soloReason = memo((name) => {
    if (!isFile(entryOf(name))) {
      return "it has no main.ts"
    }
    if (!/^\w+$/.test(name)) {
      return "its name cannot end a function's"
    }
    const listed =
      ALONE.get(name) ??
      LINK_SERIAL.get(name) ??
      (readLater.has(name) ? "a section reads its output (SECTION_LINKS)" : undefined) ??
      (speed.has(name) ? "it is on tests/speed-link.txt" : undefined)
    if (listed !== undefined) {
      return listed
    }
    const beside = fs
      .readdirSync(path.join(linkDir, name), { recursive: true, withFileTypes: true })
      .find((entry) => !entry.isDirectory() && !RUN_FILES.has(entry.name) && !entry.name.endsWith(".ts"))
    if (beside !== undefined) {
      return beside.name === "expected.err" ? "it is refused" : `it has a file ${beside.name}`
    }
    if ([...RUN_FILES].some((file) => readIf(path.join(linkDir, name, file)).includes(`/${name}/`))) {
      return "it prints the path of its own source, which a shared program copies"
    }
    const { files, outside } = closureOf(name)
    if (outside !== null) {
      return `it imports ${outside}, which is no file of this repository`
    }
    for (const file of files) {
      const facts = factsOf(file)
      const where = path.relative(root, file)
      if (facts.solo !== null) {
        return `${where} ${facts.solo}`
      }
      if (!inRootPackage(file)) {
        return `${where} is in a package of its own`
      }
      if (file !== entryOf(name) && facts.mains.length > 0) {
        return `${where} exports a main of its own`
      }
    }
    const { mains, mainNames } = factsOf(entryOf(name))
    if (mains.length !== 1 || mainNames !== 1) {
      return "its main is not one exported function, named once"
    }
    const [{ fn }] = mains
    if (fn.modifiers?.some((m) => m.kind === ts.SyntaxKind.AsyncKeyword)) {
      return "its main is async"
    }
    if (fn.parameters.length > 0 || !["i32", "number", "void"].includes(returns(fn))) {
      return "its main is not () => i32, number or void"
    }
    return null
  })

  /**
   * The names a program holds once, each with what it stands for: the file that
   * exports it. A function's symbol carries its package, so a test and std/ may
   * both export one name; a class or an interface is known to the whole program
   * by its name alone. A `declare function` binds the C symbol of its name,
   * which is also the symbol of a test's own export, and stands for its types:
   * two files may declare one function alike. The entry's own `main` is renamed,
   * so it is none of them.
   */
  const namesOf = (name) => {
    const names = new Map()
    for (const file of closureOf(name).files) {
      const facts = factsOf(file)
      const owner = file.startsWith(stdDir) ? "std" : "root"
      for (const fn of facts.functions) {
        if (fn !== "main") {
          names.set(`function ${fn} of ${owner}`, file)
        }
      }
      for (const [fn, types] of facts.declares) {
        names.set(`function ${fn} of root`, types)
      }
      for (const type of facts.types) {
        names.set(`type ${type}`, file)
      }
    }
    return names
  }

  /** The members of one program, added one by one: `add` answers the name that clashes, or `null` once it is in. */
  const openProgram = () => {
    const taken = new Map()
    const members = []
    const add = (name) => {
      const names = namesOf(name)
      for (const [key, is] of names) {
        if (taken.has(key) && taken.get(key) !== is) {
          return key
        }
      }
      for (const [key, is] of names) {
        taken.set(key, is)
      }
      members.push(name)
      return null
    }
    return { members, add }
  }

  /** Every way `groups` breaks the rules, one line each. */
  const problems = (groups) => {
    const found = []
    const seen = new Map()
    for (const [group, members] of Object.entries(groups)) {
      if (members.length > GROUP_MAX) {
        found.push(`${group} holds ${members.length} tests, more than ${GROUP_MAX}`)
      }
      const program = openProgram()
      for (const name of members) {
        if (seen.has(name)) {
          found.push(`${name} is in ${seen.get(name)} and in ${group}`)
        }
        seen.set(name, group)
        const alone = soloReason(name)
        const clash = alone === null ? program.add(name) : null
        if (alone !== null) {
          found.push(`${name} in ${group} may not share: ${alone}`)
        } else if (clash !== null) {
          found.push(`${name} in ${group} exports or declares what another member does: ${clash}`)
        }
      }
    }
    return found
  }

  /**
   * `groups` with every test of `names` in one: a test that may still share
   * where it is stays there, and each other one joins the first group that has
   * room and no clash, or starts the next group.
   */
  const propose = (groups, names) => {
    const programs = new Map()
    const placed = new Set()
    for (const [group, members] of Object.entries(groups)) {
      const program = openProgram()
      programs.set(group, program)
      for (const name of members) {
        if (!placed.has(name) && soloReason(name) === null && program.add(name) === null) {
          placed.add(name)
        }
      }
    }
    for (const name of names) {
      if (placed.has(name) || soloReason(name) !== null) {
        continue
      }
      const joined = [...programs.values()].some(
        (program) => program.members.length < GROUP_MAX && program.add(name) === null
      )
      if (!joined) {
        const program = openProgram()
        program.add(name)
        let number = programs.size + 1
        while (programs.has(groupName(number))) {
          number++
        }
        programs.set(groupName(number), program)
      }
    }
    return Object.fromEntries([...programs].map(([group, { members }]) => [group, members.toSorted()]))
  }

  /**
   * The programs a run that may share `names` builds: for each group, its
   * members among them, when there are `SHARE_MIN` or more. The rules are asked
   * again, so a list that an edit to a test made stale costs a build alone and
   * never a wrong program.
   */
  const plan = (groups, names) =>
    Object.entries(groups).flatMap(([group, listed]) => {
      const program = openProgram()
      for (const name of listed) {
        if (names.has(name) && soloReason(name) === null) {
          program.add(name)
        }
      }
      return program.members.length >= SHARE_MIN ? [{ group, members: program.members }] : []
    })

  /**
   * Write the program that holds `members` under `dir`, and return its entry.
   * Each file of a test is copied to `<dir>/<test>/`, so an import between tests
   * still finds its file, and an import of anything else is written again as
   * the path from the copy.
   */
  const writeProgram = (dir, members) => {
    fs.rmSync(dir, { recursive: true, force: true })
    const copied = new Set(members.flatMap((name) => closureOf(name).files))
    for (const file of copied) {
      const inside = path.relative(linkDir, file)
      if (inside.startsWith("..")) {
        continue
      }
      const to = path.join(dir, inside)
      const { text, imports, mains } = factsOf(file)
      const edits = imports.flatMap(({ spec, start, end }) => {
        // A name such as `nish/text` resolves inside the test, so it is kept.
        const target = path.resolve(path.dirname(file), spec)
        return path.relative(linkDir, target).startsWith("..")
          ? [{ start, end, text: path.relative(path.dirname(to), target) }]
          : []
      })
      for (const { at } of mains) {
        edits.push({ start: at, end: at + "main".length, text: `case_${path.dirname(inside)}` })
      }
      const edited = edits
        .toSorted((a, b) => b.start - a.start)
        .reduce((out, edit) => out.slice(0, edit.start) + edit.text + out.slice(edit.end), text)
      fs.mkdirSync(path.dirname(to), { recursive: true })
      fs.writeFileSync(to, edited)
    }
    const entry = path.join(dir, "main.ts")
    const cases = members.map((name) => {
      const call = `case_${name}()`
      const isVoid = returns(factsOf(entryOf(name)).mains[0].fn) === "void"
      return `  if (test === "${name}") {\n${isVoid ? `    ${call}\n    return 0` : `    return ${call}`}\n  }\n`
    })
    fs.writeFileSync(
      entry,
      `${members.map((name) => `import { case_${name} } from "./${name}/main"\n`).join("")}
export const main = (): i32 => {
  const test = process.argv[1]
${cases.join("")}  console.log(\`no test \${test} in this program\`)
  return 1
}
`
    )
    return entry
  }

  return { linkDir, soloReason, problems, propose, plan, writeProgram }
}

/** `answer`, asked once for each argument. */
const memo = (answer) => {
  const known = new Map()
  return (of) => {
    if (!known.has(of)) {
      known.set(of, answer(of))
    }
    return known.get(of)
  }
}

const isFile = (file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile() ?? false
const readIf = (file) => (isFile(file) ? fs.readFileSync(file, "utf8") : "")
const groupName = (number) => `g${String(number).padStart(2, "0")}`

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rules = openLinkGroups()
  const names = linkPrograms().map(({ name }) => name)
  let groups = isFile(GROUPS_FILE) ? readGroups() : {}
  if (process.argv.includes("--propose")) {
    groups = rules.propose(groups, names)
    fs.writeFileSync(GROUPS_FILE, `${JSON.stringify(groups, null, 2)}\n`)
  }
  const wrong = rules.problems(groups)
  const listed = Object.values(groups).flat()
  const may = names.filter((name) => rules.soloReason(name) === null)
  console.log(
    `${listed.length} tests in ${Object.keys(groups).length} groups; ${may.length} of ${names.length} may share`
  )
  if (process.argv.includes("--why")) {
    for (const name of names) {
      console.log(`${name}: ${rules.soloReason(name) ?? "may share"}`)
    }
  }
  for (const line of wrong) {
    console.error(line)
  }
  process.exitCode = wrong.length > 0 ? 1 : 0
}
