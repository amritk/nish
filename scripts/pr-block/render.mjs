/** Writes the block out. Every text the pull request supplies goes through `text.mjs`. */
import { commandFor } from "./tests.mjs"
import { code, END, fence, inline, plural, ranges, Refusal, START } from "./text.mjs"

/** GitHub cuts a body at 65,536 characters, and the author's own text needs some of them. */
const LIMIT = 60_000
/** How many names are written out where the rest is a count. */
const NAMED = 20

/**
 * The lines of one section, file by file. What is printed is counted, so the
 * total at the end is of lines a reader can see and not of lines a rule took.
 */
const takeLines = (files, section, counter) =>
  files.flatMap((entry) => {
    const lines = entry.sections.get(section) ?? []
    counter.lines += lines.length
    return lines.length === 0 ? [] : [{ ...entry, lines, isWhole: lines.length === entry.lines.length }]
  })

const listed = ({ file, status, lines, isWhole }) =>
  status === "A" && isWhole
    ? `${inline(file)}: all ${plural(lines.length, "line")}`
    : `${inline(file)}: ${ranges(lines)}`

const lineList = (files) =>
  files.length === 0 ? [] : ["", "Lines:", ...files.map((entry) => `- ${listed(entry)}`)]

const claimText = (claim) => fence(claim.text)

const about = (claim) => (claim.about.length === 0 ? "" : `, about ${claim.about.map(code).join(", ")}`)

const renderProven = ({ claims, files, isProverChanged, vectorVersion }, counter) => {
  const lines = takeLines(files, "PROVEN", counter)
  const unchanged = claims.filter((claim) => !claim.isShown)
  const named = (claim) => `${code(claim.name)} (${inline(claim.file)})`
  return [
    ...claims
      .filter((claim) => claim.isShown)
      .flatMap((claim) => [`- ${named(claim)}${about(claim)}`, ...claimText(claim)]),
    ...(unchanged.length === 0
      ? []
      : [
          "",
          "About functions this pull request does not change, proven again:",
          ...unchanged.map((claim) => `- ${named(claim)}`),
        ]),
    ...(lines.length === 0
      ? []
      : [
          "",
          "Lines where every breakage tried made a claim false (a test, not a proof of the line):",
          ...lines.map((entry) => `- ${listed(entry)}`),
        ]),
    ...(claims.length > 0 && isProverChanged
      ? [
          "",
          "This pull request changes the compiler, the runtime or the prover. Every claim was proven again, and the proofs were read through this pull request's own compiler.",
        ]
      : []),
    ...(claims.length === 0
      ? []
      : [
          "",
          `This rests on the claim's wording, vector ${inline(vectorVersion)}'s model of nish, z3, the nish compiler and LLVM.`,
        ]),
  ]
}

const oldAndNew = ({ how, before, after }, show) => [
  ...(before === undefined ? [] : ["", how === "deleted" ? "  Deleted:" : "  Old:", "", ...show(before)]),
  ...(after === undefined ? [] : ["", how === "added" ? "  Added:" : "  New:", "", ...show(after)]),
]

const renderSurvivor = ({ how, before, after }) => {
  const entry = after ?? before
  const gap = `${inline(String(entry.function))}, ${inline(String(entry.change))} on ${inline(String(entry.line))} (occurrence ${inline(String(entry.occurrence))})`
  const said = ({ result, reason }) => `${inline(String(result))}, because: ${inline(String(reason))}`
  return how === "edited"
    ? [`- edited: ${gap}`, `  - old: ${said(before)}`, `  - new: ${said(after)}`]
    : [`- ${how}: ${gap}: ${said(entry)}`]
}

const renderClaimsChanged = ({ claimChanges: { claims, survivors }, files }, counter) => [
  ...claims.flatMap((change) => {
    const claim = change.after ?? change.before
    return [`- ${code(claim.name)} (${inline(claim.file)}), ${change.how}`, ...oldAndNew(change, claimText)]
  }),
  ...(survivors.length === 0 ? [] : ["", "Gaps accepted by hand:", ...survivors.flatMap(renderSurvivor)]),
  ...lineList(takeLines(files, "CLAIMS CHANGED", counter)),
]

const notesOf = ({ source, arch, reworded }) =>
  [
    inline(source),
    ...(arch === undefined ? [] : [`only on ${inline(arch)}`]),
    ...(reworded ? ["an entry of the base in new words"] : []),
  ].join(", ")

const unique = (names) => [...new Set(names)].map(inline).join(", ")

/** The programs and files of entries that say the same, one row for the programs whose files are the same. */
const renderPlaces = (entries) => {
  const byProgram = Map.groupBy(entries, (entry) => entry.program)
  const byFiles = Map.groupBy(byProgram, ([, ofProgram]) => unique(ofProgram.map((entry) => entry.file)))
  return [...byFiles].map(
    ([files, programs]) => `  - programs: ${unique(programs.map(([program]) => program))}; files: ${files}`
  )
}

/**
 * The entries with each `why` once. One change of the compiler declares the same
 * sentence for hundreds of programs, and printed with each it fills the body.
 */
const renderEntries = (entries) => {
  const groups = Map.groupBy(entries, (entry) =>
    JSON.stringify([entry.source, entry.arch, entry.reworded, entry.why, entry.undo])
  )
  return [...groups.values()].flatMap((group) => {
    const [first] = group
    const said = `${inline(first.why)} (${notesOf(first)})`
    return first.undo === undefined
      ? [`- ${said}`, ...renderPlaces(group)]
      : [`- any program, by a rule that undoes the change: ${said}`, ...fence(first.undo, "js")]
  })
}

const renderOutputChanged = ({ entries, files }, counter) => {
  const lines = takeLines(files, "OUTPUT CHANGED", counter)
  return entries.length === 0
    ? lineList(lines)
    : [
        ...renderEntries(entries),
        ...lineList(lines),
        "",
        "These are declared by hand. `nish-cmp` in CI is what refuses a change of output that is not declared.",
      ]
}

/** The first names of a long list, and how many more there are. */
const firstOf = (names) =>
  [
    ...names.slice(0, NAMED).map(inline),
    ...(names.length > NAMED ? [`and ${names.length - NAMED} more`] : []),
  ].join(", ")

const renderFunctions = (functions, entries) => {
  if (functions.length === 0) {
    return []
  }
  return [
    "A contract calls these functions. That does not show that it checks the line:",
    ...functions.flatMap((fn) => {
      const clauses = [...fn.clauses].map(([contract, ids]) => `${inline(contract)}: ${firstOf(ids)}`)
      const lines = (entries.find((entry) => entry.file === fn.file)?.lines ?? []).filter(
        (line) => line.side === "+" && fn.lines.has(line.number)
      )
      return [
        `- ${code(fn.name)} is called by ${clauses.join("; ")}`,
        ...(lines.length === 0 ? [] : [`  Lines: ${inline(fn.file)} ${ranges(lines)}`]),
      ]
    }),
    "",
  ]
}

const renderGenerated = (entries) => {
  const byCommand = Map.groupBy(entries, (entry) => commandFor(entry.file))
  return [...byCommand].flatMap(([command, files]) => [
    `Generated files, compared byte for byte with what \`${command}\` makes:`,
    ...files.map(({ file, lines }) => {
      const added = lines.filter((line) => line.side === "+").length
      return `- ${inline(file)}: ${plural(added, "line")} added, ${lines.length - added} deleted`
    }),
    "",
  ])
}

const renderTestedOnly = ({ files, functions, programs }, counter) => {
  const entries = takeLines(files, "TESTED ONLY", counter)
  return [
    ...renderFunctions(functions, entries),
    ...renderGenerated(entries.filter((entry) => commandFor(entry.file) !== undefined)),
    ...(programs.length === 0
      ? []
      : [
          "Test programs that changed or import a changed module, which does not show which of its lines ran:",
          `- ${programs.length}: ${firstOf(programs)}`,
        ]),
  ]
}

const renderNotCovered = ({ files }, counter) => {
  const lines = new Map(takeLines(files, "NOT COVERED", counter).map((entry) => [entry.file, entry]))
  const shown = files.filter((entry) => lines.has(entry.file) || entry.notes.length > 0)
  const count = [...lines.values()].reduce((sum, entry) => sum + entry.lines.length, 0)
  const rows = shown.map((entry) => {
    const start = lines.has(entry.file) ? listed(lines.get(entry.file)) : inline(entry.file)
    return `- ${start}${entry.notes.length === 0 ? "" : ` (${entry.notes.join(", ")})`}`
  })
  return { heading: `NOT COVERED: ${plural(count, "line")} in ${plural(shown.length, "file")}`, rows }
}

const printSection = (heading, rows) => {
  const from = rows.findIndex((row) => row !== "")
  const to = rows.findLastIndex((row) => row !== "")
  return ["", `### ${heading}`, ...(from === -1 ? ["none"] : rows.slice(from, to + 1))]
}

const HEADINGS = 6

/** Reads the block back as GitHub would, and fails when a copied text got out of its place. */
const requireShape = (block) => {
  let open
  let headings = 0
  for (const line of block.split("\n")) {
    const ticks = /^ {2}(`{3,})/.exec(line)?.[1]
    if (open !== undefined) {
      open = line === `  ${open}` ? undefined : open
    } else if (ticks !== undefined) {
      open = ticks
    } else if (/^\s*#/.test(line)) {
      headings += 1
    }
  }
  const markers = [START, END].map((marker) => block.split(marker).length - 1)
  if (open !== undefined || headings !== HEADINGS || markers.some((count) => count !== 1)) {
    throw new Error(
      "the block does not hold its own sections and nothing else; this is a bug in scripts/pr-block"
    )
  }
}

export const render = (input) => {
  const counter = { lines: 0 }
  const proven = renderProven(input, counter)
  const claimsChanged = renderClaimsChanged(input, counter)
  const outputChanged = renderOutputChanged(input, counter)
  const testedOnly = renderTestedOnly(input, counter)
  const notCovered = renderNotCovered(input, counter)
  if (counter.lines !== input.lineCount) {
    throw new Error(`the diff has ${input.lineCount} changed lines and the block places ${counter.lines}`)
  }
  const block = [
    START,
    "Written by scripts/pr-block.mjs and checked by CI. Text outside this block is the author's and is not verified.",
    ...printSection("INTENT (not verified)", [`> ${inline(input.intent)}`]),
    ...printSection("PROVEN for every input", proven),
    ...printSection("CLAIMS CHANGED", claimsChanged),
    ...printSection("OUTPUT CHANGED", outputChanged),
    ...printSection("TESTED ONLY (tests, not proofs)", testedOnly),
    ...printSection(notCovered.heading, notCovered.rows),
    END,
  ].join("\n")
  requireShape(block)
  if (block.length > LIMIT) {
    throw new Refusal(
      `the block is ${block.length} characters and the limit is ${LIMIT}: split the pull request`
    )
  }
  return block
}
