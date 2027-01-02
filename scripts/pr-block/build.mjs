/** Builds the block: reads the change, proves what it must, and gives every changed line one section. */
import { mutate, mutantsOf, prove, readClaimFile } from "../claims.mjs"
import {
  changedClaims,
  changedSurvivors,
  isClaimFile,
  linesOfChanges,
  readClaims,
  SURVIVORS,
} from "./claims.mjs"
import { addedEntries, isDeclaredFile, spansOfEntries } from "./declared.mjs"
import {
  countDiff,
  fileAt,
  fileInTree,
  headCommit,
  listFiles,
  mergeBase,
  readDiff,
  requireClean,
} from "./git.mjs"
import { render } from "./render.mjs"
import { importGraph, linesInside } from "./source.mjs"
import { calledFunctions, commandFor, testPrograms } from "./tests.mjs"
import { Refusal } from "./text.mjs"

const REAL = { prove, mutate }
const VECTOR_PIN = ".vector-version"

/** What a proof goes through beside the claim and the function: a change here puts every claim in question. */
const isProverPart = (file) =>
  file.startsWith("src/") ||
  file.startsWith("runtime/") ||
  file === VECTOR_PIN ||
  file === "scripts/fetch-vector.sh"

/** The change from where the branch left `baseRef` to the current commit, which the tree must equal. */
const readChange = (root, baseRef) => {
  requireClean(root)
  const base = mergeBase(root, baseRef)
  const head = headCommit(root)
  return {
    root,
    base,
    head,
    files: readDiff(root, base, head),
    // The checkout is far quicker to read than git, but git may have written CRLF into it.
    read: (file) => {
      const text = fileInTree(root, file)
      return text?.includes("\r\n") ? fileAt(root, head, file) : text
    },
    readBase: (file) => fileAt(root, base, file),
  }
}

/**
 * The claim files this change puts in question. `shown` are those that changed
 * or whose imports reach a changed `std/` file; `files` is every one to prove.
 */
const claimsToProve = ({ root, head, files, read }) => {
  const changed = new Set(files.map((entry) => entry.file))
  const claims = listFiles(root, head, "claims").filter(isClaimFile)
  const reach = importGraph([...claims, ...listFiles(root, head, "std")], (file) => read(file) ?? "")
  const shown = new Set(claims.filter((file) => !changed.isDisjointFrom(reach(file))))
  const isProverChanged = [...changed].some(isProverPart)
  return { shown, isProverChanged, files: isProverChanged ? claims : [...shown] }
}

/** Whether the block needs the compiler and vector, which take minutes to set up. */
export const needsClaims = (root, baseRef) => claimsToProve(readChange(root, baseRef)).files.length > 0

/** Proves the claims of `files` and answers them, or refuses when one of them is not proven. */
const proveAll = async ({ root, read }, files, tools) => {
  const results = files.length === 0 ? [] : await tools.prove(root, files)
  const failures = results.flatMap(({ file, problems, verdicts }) => [
    ...problems.map((problem) => `${file}: ${problem}`),
    ...verdicts
      .filter(({ verdict }) => verdict !== "PROVEN")
      .map(({ name, verdict, detail }) => [`${file}: ${name} is ${verdict}`, ...(detail ?? [])].join("\n  ")),
  ])
  const claims = files.flatMap((file) => {
    const verdicts = results.find((result) => result.file === file)?.verdicts ?? []
    return [...readClaims(file, read(file)).values()].map((claim) => {
      if (!verdicts.some(({ name }) => name === claim.name)) {
        failures.push(`${file}: ${claim.name} got no verdict`)
      }
      return claim
    })
  })
  if (failures.length > 0) {
    throw new Refusal(`no block for a claim that does not hold for every input:\n${failures.join("\n")}`)
  }
  return claims
}

/** The new lines of `files` on which every mutant was killed, as a map from a file to line numbers. */
const killedLines = async ({ root, read }, claimFiles, added, tools) => {
  const covered = new Map()
  for (const claimFile of claimFiles) {
    for (const { name, file } of readClaimFile(claimFile, read(claimFile)).imports) {
      covered.set(JSON.stringify([file, name]), { file, name })
    }
  }
  const killed = new Map()
  for (const { file, name } of covered.values()) {
    const numbers = added.get(file) ?? []
    if (numbers.length === 0) {
      continue
    }
    const text = read(file)
    // TypeScript ends a line at each of these and git does not, so a mutant's
    // line number would name another line of the diff.
    if (/\r(?!\n)|[\u2028\u2029]/.test(text)) {
      throw new Refusal(
        `${file} holds a line separator other than a newline, so its lines cannot be numbered`
      )
    }
    const lineOf = (mutant) => Number(mutant.where.slice(mutant.where.lastIndexOf(":") + 1))
    if (!(mutantsOf(file, text, name) ?? []).some((mutant) => numbers.includes(lineOf(mutant)))) {
      continue
    }
    const { mutants, problems } = await tools.mutate(root, { name })
    if (mutants.length === 0 && problems.length > 0) {
      throw new Refusal(`the mutants of ${name} could not run:\n${problems.join("\n")}`)
    }
    const lines = Map.groupBy(
      mutants.filter((mutant) => mutant.file === file),
      lineOf
    )
    const whole = [...lines].filter(([, onLine]) => onLine.every((mutant) => mutant.result === "killed"))
    killed.set(file, new Set([...(killed.get(file) ?? []), ...whole.map(([number]) => number)]))
  }
  return killed
}

/** What the claims and accepted gaps of the change's files were and are, and the lines they sit on. */
const readClaimChanges = ({ files, read, readBase }) => {
  const lines = new Map()
  const changesOf = (file, compare) => {
    const [before, after] = [readBase(file), read(file)]
    const changes = compare(before, after)
    lines.set(file, linesOfChanges(changes, before, after))
    return changes
  }
  const changed = files.map((entry) => entry.file)
  const claims = changed
    .filter(isClaimFile)
    .flatMap((file) => changesOf(file, (before, after) => changedClaims(file, before, after)))
  const survivors = changed.includes(SURVIVORS) ? changesOf(SURVIVORS, changedSurvivors) : []
  return { claims, survivors, lines }
}

/** The declarations the change adds, and the lines that spell them out. */
const readDeclarations = async ({ root, base, head, files, read }) => {
  const changed = files.map((entry) => entry.file).filter(isDeclaredFile)
  const entries = changed.length === 0 ? [] : await addedEntries(root, base, head)
  const lines = new Map(
    changed.map((file) => {
      const text = read(file) ?? ""
      return [file, { "-": new Set(), "+": linesInside(text, spansOfEntries(file, text, entries)) }]
    })
  )
  return { entries, lines }
}

/** The block for the change from `base` to the current commit of the tree at `root`. */
export const buildBlock = async ({ root, base, intent, tools = REAL }) => {
  const change = readChange(root, base)
  const { files, head, read } = change
  const added = new Map(
    files.map((entry) => [
      entry.file,
      entry.lines.filter((line) => line.side === "+").map((line) => line.number),
    ])
  )
  const toProve = claimsToProve(change)
  const claims = await proveAll(change, toProve.files, tools)
  const killed = await killedLines(change, toProve.files, added, tools)
  const claimChanges = readClaimChanges(change)
  const declarations = await readDeclarations(change)
  const functions = calledFunctions(root, head, added, read)

  // The first rule that fits takes the line.
  const sectionOf = ({ file, command }, { side, number }) => {
    if (side === "+" && killed.get(file)?.has(number)) {
      return "PROVEN"
    }
    if (claimChanges.lines.get(file)?.[side].has(number)) {
      return "CLAIMS CHANGED"
    }
    if (declarations.lines.get(file)?.[side].has(number)) {
      return "OUTPUT CHANGED"
    }
    const isCalled = functions.some((fn) => fn.file === file && fn.lines.has(number))
    return (side === "+" && isCalled) || command !== undefined ? "TESTED ONLY" : "NOT COVERED"
  }
  const placed = files.map((changed) => {
    const entry = { ...changed, command: commandFor(changed.file) }
    return { ...entry, sections: Map.groupBy(entry.lines, (line) => sectionOf(entry, line)) }
  })

  return render({
    intent,
    vectorVersion: (read(VECTOR_PIN) ?? "unknown").trim(),
    isProverChanged: toProve.isProverChanged,
    claims: claims.map((claim) => ({ ...claim, isShown: toProve.shown.has(claim.file) })),
    claimChanges,
    entries: declarations.entries,
    functions,
    programs: testPrograms(root, head, new Set(files.map((entry) => entry.file)), read),
    files: placed,
    lineCount: countDiff(root, change.base, head),
  })
}
