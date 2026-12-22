// Turns a results directory into the placement tables, and says what a
// directory still lacks.
import fs from "node:fs"
import path from "node:path"

import { medianOf } from "../../par-reading.mjs"
import { AGAIN, GROUPS, mixedBy, ROUNDS, readSamples, sampleFile, sidesOf } from "./board.mjs"
import { bestParts, kindOf, partMedians, scoreOf } from "./scores.mjs"

/** Each side's good samples, one a round: the last attempt that succeeded. */
const goodByRound = (samples, side) =>
  new Map(
    samples
      .filter((sample) => sample.ok && sample.side === side)
      .map((sample) => [sample.round, sample.result])
  )

/** Everything one profile's table states, or null without a good sample. */
const standing = (profile, samples) => {
  const kind = kindOf(profile)
  const sides = sidesOf(profile)
    .map((side) => ({ ...side, rounds: goodByRound(samples, side.label) }))
    .map((side) => ({ ...side, results: [...side.rounds.values()] }))
  const measured = sides
    .filter((side) => side.results.length > 0)
    .map((side) => ({ ...side, parts: partMedians(kind, side.results) }))
  if (measured.length === 0) {
    return null
  }
  const bests = bestParts(kind, measured)
  for (const side of measured) {
    side.scores = new Map([...side.rounds].map(([round, result]) => [round, scoreOf(kind, result, bests)]))
    side.median = medianOf([...side.scores.values()])
  }

  const nish = measured.find((side) => side.label === "nish")
  const again = measured.find((side) => side.label === AGAIN)
  const pairs = [...(nish?.scores ?? [])].filter(([round, score]) => score > 0 && again?.scores.has(round))
  const band =
    pairs.length === 0
      ? null
      : Math.max(...pairs.map(([round, score]) => Math.abs(again.scores.get(round) / score - 1)))
  const others = measured.filter((side) => side.framework !== "nish")
  const ranked = measured.filter((side) => side.label !== AGAIN)
  const best = (ranked.length === 0 ? measured : ranked).reduce((a, b) => (b.median > a.median ? b : a))
  return { kind, sides, measured, nish, others, best, band }
}

/** A side is ahead or behind only by more than the band; the rest are ties. */
const placeOf = ({ nish, others, band }) => {
  if (nish === undefined || band === null) {
    return "no place: no round has both Nish sides"
  }
  const ahead = others.filter((side) => side.median > nish.median * (1 + band))
  const ties = others.filter((side) => !ahead.includes(side) && side.median >= nish.median * (1 - band))
  const tied = ties.length === 0 ? "" : `, tied with ${ties.map((side) => side.label).join(", ")}`
  return `${ahead.length + 1} of ${others.length + 1}${tied}`
}

const percent = (value) => `${(value * 100).toFixed(1)}%`
const row = (cells) => `| ${cells.join(" | ")} |`
const table = (head, rows) => [row(head), row(head.map(() => "---")), ...rows.map(row)]

const summaryRow = (profile, found, rounds) => {
  const { kind, sides, nish, best, band } = found
  const fewest = Math.min(...sides.map((side) => side.results.length))
  return [
    `\`${profile}\``,
    kind.name,
    nish === undefined ? "none" : kind.show(nish.median),
    `${kind.show(best.median)} (${best.label})`,
    nish === undefined || best.median === 0 ? "none" : (nish.median / best.median).toFixed(2),
    band === null ? "none" : percent(band),
    `${placeOf(found)}${fewest < rounds ? ` (a side has ${fewest} of ${rounds} rounds)` : ""}`,
  ]
}

const profileTable = (profile, found) => {
  const { kind, measured } = found
  const parts = Object.entries(kind.parts)
  const byMedian = [...measured].sort((a, b) => b.median - a.median)
  return [
    `**\`${profile}\`** (${kind.name})`,
    "",
    ...table(
      ["Side", "Mode", "Rounds", "Median", "Min to max", ...parts.map(([, part]) => part.title)],
      byMedian.map((side) => {
        const scores = [...side.scores.values()]
        return [
          side.label,
          side.mode,
          scores.length,
          kind.show(side.median),
          `${kind.show(Math.min(...scores))} to ${kind.show(Math.max(...scores))}`,
          ...parts.map(([key, part]) => (side.parts[key] === null ? "none" : part.show(side.parts[key]))),
        ]
      })
    ),
  ]
}

/** What a reader must know before trusting the table above it. */
const notes = (samples, found, rounds) => {
  const out = []
  for (const side of found.sides) {
    const failed = samples.filter((sample) => sample.side === side.label && !sample.ok)
    const missed = side.results.filter((result) => result.rate_ratio < 0.98)
    if (side.results.length < rounds) {
      out.push(`- ${side.label}: good rounds: ${side.results.length} of ${rounds}.`)
    }
    for (const sample of failed) {
      out.push(`- ${side.label}: round ${sample.round}, attempt ${sample.attempt} failed: ${sample.error}`)
    }
    if (missed.length > 0) {
      const worst = Math.min(...missed.map((result) => result.rate_ratio))
      out.push(
        `- ${side.label}: missed the offered rate in ${missed.length} of ${side.results.length} rounds (at worst ${percent(worst)} of it).`
      )
    }
  }
  return out.length === 0 ? [] : ["", ...out]
}

const machineText = (identity) =>
  `${identity.cpu}, ${identity.cores} CPUs, ${identity.memoryGib} GiB, HttpArena \`${identity.arena.slice(0, 12)}\`, Nish ${identity.release} with the entry of \`${identity.commit.slice(0, 12)}\`, harness \`${identity.harness.slice(0, 8)}\`, machine \`${identity.machine.slice(0, 8)}\`.`

/**
 * The markdown for the groups asked for, or the reasons not to print it. A
 * profile may come from another machine than the next one, never from two.
 */
export const render = (dir, groups, rounds = ROUNDS) => {
  const refusals = []
  const lines = []
  for (const group of groups) {
    const machines = new Map()
    const summary = []
    const tables = []
    for (const profile of GROUPS[group]) {
      const file = sampleFile(dir, group, profile)
      const { samples, torn, broken } = readSamples(file)
      const mixed = mixedBy(samples)
      if (torn !== null) {
        refusals.push(`${group}/${profile}: the last sample is cut short; run.mjs removes it when it resumes`)
      }
      if (broken !== null) {
        refusals.push(`${group}/${profile}: line ${broken} is not a sample`)
      }
      if (mixed !== null) {
        refusals.push(`${group}/${profile}: samples differ in ${mixed}, so they do not compare`)
        continue
      }
      if (samples.length === 0) {
        continue
      }
      const found = standing(profile, samples)
      if (found === null) {
        const none = ["none", "none", "none", "none"]
        summary.push([`\`${profile}\``, kindOf(profile).name, ...none, "every run failed"])
        continue
      }
      const machine = machineText(samples.at(-1).identity)
      machines.set(machine, [...(machines.get(machine) ?? []), `\`${profile}\``])
      summary.push(summaryRow(profile, found, rounds))
      tables.push("", ...profileTable(profile, found), ...notes(samples, found, rounds))
    }
    if (summary.length > 0) {
      lines.push(
        ...(lines.length === 0 ? [] : [""]),
        `### Profiles of the ${group} group`,
        "",
        ...[...machines].map(([machine, profiles]) => `- ${profiles.join(", ")}: ${machine}`),
        "",
        ...table(
          ["Profile", "Ranked on", "Nish", "Best side", "Nish / best", "A-vs-A band", "Nish's place"],
          summary
        ),
        ...tables
      )
    }
  }
  return { refusals, text: lines.length === 0 ? "" : `${lines.join("\n")}\n` }
}

/** The profile and side pairs a group's GAPS.md gives a reason for. */
const readGaps = (dir, group) => {
  const file = path.join(dir, group, "GAPS.md")
  const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""
  return [...text.matchAll(/^- ([\w-]+) \/ ([\w-]+): \S/gm)].map((match) => `${match[1]} / ${match[2]}`)
}

/**
 * Every profile and side short of ROUNDS good samples with no GAPS.md line,
 * and every GAPS.md line that explains nothing: a misspelt name, or a side
 * measured since.
 */
export const shortfalls = (dir, group, profiles = GROUPS[group]) => {
  const gaps = readGaps(dir, group)
  const short = GROUPS[group].flatMap((profile) => {
    const { samples } = readSamples(sampleFile(dir, group, profile))
    return sidesOf(profile)
      .map((side) => ({
        profile,
        name: `${profile} / ${side.label}`,
        good: goodByRound(samples, side.label).size,
      }))
      .filter(({ good }) => good < ROUNDS)
  })
  return [
    ...short
      .filter(({ profile, name }) => profiles.includes(profile) && !gaps.includes(name))
      .map(
        ({ name, good }) => `${group}: ${name}: ${good} good samples of ${ROUNDS}, and no line in GAPS.md`
      ),
    ...gaps
      .filter((gap) => !short.some(({ name }) => name === gap))
      .map((gap) => `${group}: ${gap}: a line in GAPS.md, and no such side is short of samples`),
  ]
}
