// Turns a results directory into the placement tables, and says what a
// directory still lacks.
import fs from "node:fs"
import path from "node:path"

import { medianOf } from "../../par-reading.mjs"
import { AGAIN, GROUPS, mixedBy, ROUNDS, readSamples, SIDES, sampleFile, sidesOf } from "./board.mjs"
import { bestParts, kindOf, partMedians, scoreOf } from "./scores.mjs"

/** Each side's good samples, one a round: the last attempt that succeeded. */
const goodByRound = (samples, side) =>
  new Map(
    samples
      .filter((sample) => sample.ok && sample.side === side)
      .map((sample) => [sample.round, sample.result])
  )

/** How many of the ROUNDS rounds a side has: a sixth round does not make up for the third. */
const heldRounds = (byRound) => [...byRound.keys()].filter((round) => round <= ROUNDS).length

/**
 * How far apart one round put two runs of the same image. It divides by the
 * smaller score, so it does not depend on which run is named first. Two runs
 * that both scored 0 agree; when only one did, no finite gap covers them.
 */
const gapOf = (a, b) => (a === b ? 0 : Math.max(a, b) / Math.min(a, b) - 1)

/** The largest gap over the rounds that have both Nish sides, or null without one. */
const bandOf = (nish, again) => {
  const gaps = [...(nish?.scores ?? [])]
    .filter(([round]) => again?.scores.has(round))
    .map(([round, score]) => gapOf(score, again.scores.get(round)))
  return gaps.length === 0 ? null : Math.max(...gaps)
}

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
  const band = bandOf(nish, again)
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
  if (band === Number.POSITIVE_INFINITY) {
    return "no place: in some round only one of the two Nish sides scored 0"
  }
  const ahead = others.filter((side) => side.median > nish.median * (1 + band))
  const ties = others.filter((side) => !ahead.includes(side) && side.median >= nish.median / (1 + band))
  const tied = ties.length === 0 ? "" : `, tied with ${ties.map((side) => side.label).join(", ")}`
  return `${ahead.length + 1} of ${others.length + 1}${tied}`
}

const percent = (value) => `${(value * 100).toFixed(1)}%`
const row = (cells) => `| ${cells.join(" | ")} |`
const table = (head, rows) => [row(head), row(head.map(() => "---")), ...rows.map(row)]

/** What to call a side in a cell that has no column for its mode. */
const nameOf = (side) => (side.mode === "standard" ? side.label : `${side.label}, ${side.mode}`)

const summaryRow = (profile, found) => {
  const { kind, sides, nish, best, band } = found
  const fewest = Math.min(...sides.map((side) => heldRounds(side.rounds)))
  return [
    `\`${profile}\``,
    kind.name,
    nish === undefined ? "none" : kind.show(nish.median),
    `${kind.show(best.median)} (${nameOf(best)})`,
    nish === undefined || best.median === 0 ? "none" : (nish.median / best.median).toFixed(2),
    Number.isFinite(band) ? percent(band) : "none",
    `${placeOf(found)}${fewest < ROUNDS ? ` (a side has ${fewest} of ${ROUNDS} rounds)` : ""}`,
  ]
}

/** One column's median over a side's rounds, and what the rounds spread over. */
const partCell = (part, median, results) => {
  if (median === null) {
    return "none"
  }
  const values = results.map(part.of).filter((value) => Number.isFinite(value))
  return `${part.show(median)} (${part.show(Math.min(...values))} to ${part.show(Math.max(...values))})`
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
          ...parts.map(([key, part]) => partCell(part, side.parts[key], side.results)),
        ]
      })
    ),
  ]
}

/** What a reader must know before trusting the table above it. */
const notes = (profile, samples, gaps) => {
  const out = SIDES.filter((side) => side.skips.includes(profile)).map(
    (side) => `- ${side.label}: its own meta.json does not list this profile.`
  )
  // Sides short in the same way for the same reason share a line.
  const short = new Map()
  for (const side of sidesOf(profile)) {
    const byRound = goodByRound(samples, side.label)
    if (heldRounds(byRound) < ROUNDS) {
      const reason = gaps.get(`${profile} / ${side.label}`) ?? "no reason in GAPS.md"
      const text = `good rounds: ${heldRounds(byRound)} of ${ROUNDS}: ${reason}`
      short.set(text, [...(short.get(text) ?? []), side.label])
    }
  }
  out.push(...[...short].map(([text, labels]) => `- ${labels.join(", ")}: ${text}`))
  for (const side of sidesOf(profile)) {
    const results = [...goodByRound(samples, side.label).values()]
    const failed = samples.filter((sample) => sample.side === side.label && !sample.ok)
    const missed = results.filter((result) => result.rate_ratio < 0.98)
    for (const sample of failed) {
      out.push(`- ${side.label}: round ${sample.round}, attempt ${sample.attempt} failed: ${sample.error}`)
    }
    if (missed.length > 0) {
      const worst = Math.min(...missed.map((result) => result.rate_ratio))
      out.push(
        `- ${side.label}: missed the offered rate in ${missed.length} of ${results.length} rounds (at worst ${percent(worst)} of it).`
      )
    }
  }
  return out.length === 0 ? [] : ["", ...out]
}

const machineText = (identity) =>
  `${identity.cpu}, ${identity.cores} CPUs, ${identity.memoryGib} GiB, HttpArena \`${identity.arena.slice(0, 12)}\`, Nish ${identity.release} with the entry of \`${identity.commit.slice(0, 12)}\`, harness \`${identity.harness.slice(0, 8)}\`, machine \`${identity.machine.slice(0, 8)}\`.`

/** One line for each framework whose files setup.sh changed, so its numbers are not its board entry's. */
const patchedLines = (samples) => {
  const patched = new Map()
  const bumps = new Map()
  const measured = new Map()
  for (const { framework, identity, profile } of samples) {
    measured.set(framework, (measured.get(framework) ?? new Set()).add(profile))
    if (identity.bump !== undefined) {
      const { package: name, pinned, built } = identity.bump
      const text = `no longer exactly its pinned commit: ${name} ${pinned} is ${built} here.`
      const texts = bumps.get(framework) ?? new Map()
      bumps.set(framework, texts.set(text, (texts.get(text) ?? new Set()).add(profile)))
    }
    for (const file of identity.patched ?? []) {
      patched.set(framework, (patched.get(framework) ?? new Set()).add(`\`${file}\``))
    }
  }
  // A group may hold profiles from before and after a bump, so a bump that is
  // not in all of them names the ones it is in.
  const bumpText = (framework) =>
    [...(bumps.get(framework) ?? [])]
      .map(([text, profiles]) =>
        profiles.size === measured.get(framework).size
          ? ` It is ${text}`
          : ` For ${[...profiles].map((name) => `\`${name}\``).join(", ")} it is ${text}`
      )
      .join("")
  return [...patched].map(
    ([framework, files]) =>
      `- ${framework}: not as the board runs it, because setup.sh changed ${[...files].join(", ")}.${bumpText(framework)}`
  )
}

/** The reason a group's GAPS.md gives for each "profile / side" it names. */
export const readGaps = (dir, group) => {
  const file = path.join(dir, group, "GAPS.md")
  const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""
  return new Map(
    [...text.matchAll(/^- ([\w-]+) \/ ([\w-]+): (\S.*)$/gm)].map(([, profile, side, reason]) => [
      `${profile} / ${side}`,
      reason,
    ])
  )
}

/**
 * The markdown for the groups asked for, or the reasons not to print it. A
 * profile may come from another machine than the next one, never from two. A
 * group with samples or gaps shows all its profiles, so one that could not be
 * measured is a row with its reasons and not a silence.
 */
export const render = (dir, groups) => {
  const refusals = []
  const lines = []
  for (const group of groups) {
    const gaps = readGaps(dir, group)
    const machines = new Map()
    const held = []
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
      held.push(...samples)
      const found = standing(profile, samples)
      if (found === null) {
        const kind = kindOf(profile).name
        const why = samples.length === 0 ? "not measured" : "every run failed"
        summary.push([`\`${profile}\``, kind, "none", "none", "none", "none", why])
        tables.push("", `**\`${profile}\`** (${kind}): ${why}`, ...notes(profile, samples, gaps))
        continue
      }
      const machine = machineText(samples.at(-1).identity)
      machines.set(machine, [...(machines.get(machine) ?? []), `\`${profile}\``])
      summary.push(summaryRow(profile, found))
      tables.push("", ...profileTable(profile, found), ...notes(profile, samples, gaps))
    }
    if (held.length > 0 || gaps.size > 0) {
      lines.push(
        ...(lines.length === 0 ? [] : [""]),
        `### Profiles of the ${group} group`,
        "",
        ...[...machines].map(([machine, profiles]) => `- ${profiles.join(", ")}: ${machine}`),
        ...patchedLines(held),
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

/**
 * Every profile and side without a good sample in each of the ROUNDS rounds
 * and with no GAPS.md line, and every GAPS.md line that explains nothing: a
 * misspelt name, or a side measured since.
 */
export const shortfalls = (dir, group, profiles = GROUPS[group]) => {
  const gaps = readGaps(dir, group)
  const short = GROUPS[group].flatMap((profile) => {
    const { samples } = readSamples(sampleFile(dir, group, profile))
    return sidesOf(profile)
      .map((side) => ({
        profile,
        name: `${profile} / ${side.label}`,
        good: heldRounds(goodByRound(samples, side.label)),
      }))
      .filter(({ good }) => good < ROUNDS)
  })
  return [
    ...short
      .filter(({ profile, name }) => profiles.includes(profile) && !gaps.has(name))
      .map(
        ({ name, good }) => `${group}: ${name}: ${good} good samples of ${ROUNDS}, and no line in GAPS.md`
      ),
    ...[...gaps.keys()]
      .filter((gap) => !short.some(({ name }) => name === gap))
      .map((gap) => `${group}: ${gap}: a line in GAPS.md, and no such side is short of samples`),
  ]
}

/** Every profile whose samples are of another HttpArena commit or Nish release than `pins` names. */
export const outdated = (dir, group, pins) =>
  GROUPS[group].flatMap((profile) => {
    const { samples } = readSamples(sampleFile(dir, group, profile))
    return Object.entries(pins)
      .filter(([field, pin]) => samples.some((sample) => sample.identity[field] !== pin))
      .map(([field, pin]) => `${group}/${profile}: samples of another ${field} than ${pin}`)
  })
