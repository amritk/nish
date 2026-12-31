#!/usr/bin/env node
/**
 * Check the stable diagnostic-code registry: the `code` field of `--json`.
 *
 *   node scripts/gen-diagnostic-codes.mjs --check    exit 1 if the registry or a reservation is malformed
 *   node scripts/gen-diagnostic-codes.mjs            the same, then the next free code per band
 *   node scripts/gen-diagnostic-codes.mjs --check F  check the registry in file F instead
 *   ... --plans=DIR                                  read the plans of DIR, not `.claude/plans`
 *
 * The last two forms are for `tests/run.js`, which hands it a copy of the registry
 * with one line broken, or plans of its own, to show that each rule below is
 * really enforced.
 *
 * **The registry is kept by hand now.** It used to be generated: this script
 * scanned stage0's `src/` for every diagnostic message, cut each at its interpolations,
 * and wrote the same table into stage0's `src/codes.ts` and this compiler's `self/codes.ts`
 * (now `src/diagnostics/codes.ts`). That scan
 * read stage0's source, and stage0 is deleted (wp19 §5 R6), so the generator
 * was frozen with the table it last wrote and `src/diagnostics/codes.ts` became the
 * registry. A new diagnostic gets its code by hand: append a fragment and the
 * next number in its band that is neither used nor reserved (the second mode
 * above prints those on its last line), at the position the ordering rule
 * below puts it. `tests/diagnostic-coverage.js` is what notices a diagnostic
 * that has no code, by counting `NL0000`.
 *
 * What `--check` still holds, because each is what makes a code worth keying
 * on:
 *
 *   - **Every number is well-formed and in its band.** `NL1xxx` Phase 0,
 *     `NL2xxx` the checker, `NL3xxx` the driver, `NL4xxx` the interop
 *     sidecars, `NL7xxx` a deprecation warning, `NL8xxx` a WP33 portability
 *     warning, `NL9xxx` a WP15 section 8 performance warning. Band 0 is not
 *     in the tables: `NL0000` (no rule matched), `NL0001` (a syntax error),
 *     `NL0002` (the toolchain) and `NL0003` (an internal error) are
 *     constants. A performance fragment is in
 *     `performanceRules` and nowhere else, a portability fragment is in
 *     `portabilityRules` and nowhere else, and a deprecation fragment is in
 *     `deprecationRules` and nowhere else.
 *   - **Nothing is used twice.** A number handed out once is never handed to a
 *     different rule, and a retired rule keeps its entry -- it matches nothing,
 *     so carrying it costs a string -- precisely so that its number stays
 *     reserved. Two entries for one fragment would make the second dead.
 *   - **Longest fragment first**, ties in `localeCompare` order, the order the
 *     generator wrote: the compilers take the first fragment the message
 *     contains, so a specific rule has to come before a general one it
 *     contains ("Cannot assign to `length` of " before "Cannot assign ").
 *   - **No fragment too short to identify a rule** (ten characters, trimmed),
 *     which would match half the suite.
 *   - **Every string in a table is half of a pair.** `codeFor` in
 *     `src/diagnostics/codes.ts` reads each table as one flat array and steps through it
 *     by two, so a fragment added without its code line -- or a code without
 *     its fragment -- shifts every pairing after it, and from there on
 *     messages get their neighbour's code. The pair reader cannot see that:
 *     it matches a fragment line followed by a code line, and a stray line is
 *     simply not a match. So each table's strings are counted on their own
 *     and have to come to twice its pairs ([#107](https://github.com/amritk/nish/issues/107)).
 *   - **The `NL9xxx` codes run from `NL9001` with no gap**, one per WP15
 *     section 8 rule, so a missing number is a rule that lost its code; and
 *     the `NL8xxx` codes run from `NL8001` the same way, one per WP33 row,
 *     and the `NL7xxx` codes from `NL7001`, one per deprecation, retired ones
 *     included.
 *   - **`RULE_COUNT` is the number of entries.**
 *   - **No code is reserved twice.** A plan holds the codes its stages will add
 *     on a line of its own, `**Reserves codes:** NL2956, NL2957 (stage id)`, so
 *     two stages built at the same time do not take one number. Every such
 *     line of `.claude/plans/` counts, whatever the plan's status, and one that
 *     does not have that form is an error rather than a reservation nobody
 *     sees. A reserved code that is in the registry has been used, which is
 *     no error.
 *
 * A fragment is the longest literal run of its message's template -- the rule
 * in words, with every interpolated name, type and count removed -- matched as
 * a substring. Cutting at the interpolations is also what keeps the project's
 * name out of the table: "... is forbidden in ${LANGUAGE}" contributes the run
 * before the name, never the name, so `branding.ts` stays the only place it is
 * spelled (rule 5 in `.claude/orientation.md`). Keep to that when adding one.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseCodesRegistry, STRING_LITERAL } from "./codes-registry.js"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const ARGS = process.argv.slice(2)
const REGISTRY = ARGS.find((arg) => !arg.startsWith("--")) ?? path.join(ROOT, "src", "diagnostics/codes.ts")

const PLANS =
  ARGS.find((arg) => arg.startsWith("--plans="))?.slice("--plans=".length) ??
  path.join(ROOT, ".claude", "plans")

/** The bands a table entry may use. Band 0 is constants, never a table row. */
const BANDS = new Set(["1", "2", "3", "4", "7", "8", "9"])

/** Shorter than this, a fragment would match half the suite. */
const MIN_FRAGMENT = 10

/**
 * The four tables, the band each warning table owns alone, and that warning
 * class's name: a warning table holds only its band's codes and its band's
 * codes live only there, because `codeFor` matches a warning's message against
 * its own table and nothing else. `null` is the table of errors, which takes
 * every other band.
 */
const TABLES = [
  ["diagnosticRules", null, null],
  ["deprecationRules", "7", "deprecation"],
  ["portabilityRules", "8", "portability"],
  ["performanceRules", "9", "performance"],
]

/**
 * The text of one table in `src/diagnostics/codes.ts`: from its `name = (): string[] => [`
 * to the `];` that closes it. Parsed per table, because the table a fragment
 * sits in is part of what it means -- a performance rule is matched only
 * against a performance message.
 */
const tableText = (text, name) => {
  const header = new RegExp(`^(?:export )?const ${name} = \\(\\): string\\[\\] => \\[`, "m").exec(text)
  const open = header === null ? -1 : header.index
  if (open < 0) {
    return null
  }
  const close = text.indexOf("\n]", open)
  return close < 0 ? null : text.slice(open, close + 1)
}

/**
 * How many strings one table holds: every literal after the line that opens
 * it. That is what `codeFor` steps through two at a time, so it is counted on
 * its own rather than read off the pairs -- a stray literal is exactly what
 * the pair reader skips.
 */
const literalCount = (body) => body.slice(body.indexOf("\n")).match(STRING_LITERAL)?.length ?? 0

/** The order the compilers rely on: longest fragment first, then `localeCompare`. */
const inOrder = (a, b) => b.fragment.length - a.fragment.length || a.fragment.localeCompare(b.fragment)

/** Every rule of `src/diagnostics/codes.ts` it breaks, as a line each; empty when it holds. */
const problems = (text) => {
  const found = []
  const tables = []
  for (const [name, owns, kind] of TABLES) {
    const body = tableText(text, name)
    if (body === null) {
      found.push(`src/diagnostics/codes.ts has no \`${name}\` table`)
      continue
    }
    try {
      const pairs = parseCodesRegistry(body, `src/diagnostics/codes.ts ${name}`)
      const literals = literalCount(body)
      if (literals !== 2 * pairs.length) {
        found.push(
          `\`${name}\` holds ${literals} strings and ${pairs.length} fragment/code pairs: a string ` +
            "without its other half shifts every later pairing `codeFor` makes"
        )
      }
      tables.push({ name, owns, kind, pairs })
    } catch (err) {
      found.push(err.message)
    }
  }
  const all = tables.flatMap((t) => t.pairs)

  // The tables are the whole registry: a pair the reader finds outside them is
  // one the compilers never match, and one of theirs the reader misses is one
  // `tests/diagnostic-coverage.js` never asks about.
  let whole = []
  try {
    whole = parseCodesRegistry(text, "src/diagnostics/codes.ts")
  } catch (err) {
    found.push(err.message)
  }
  if (whole.length !== all.length) {
    found.push(
      `src/diagnostics/codes.ts holds ${whole.length} pairs, ${all.length} of them inside the four tables`
    )
  }

  const warningBands = TABLES.map(([, owns]) => owns).filter((band) => band !== null)
  for (const { name, owns, pairs } of tables) {
    for (let i = 0; i < pairs.length; i++) {
      const { fragment, code } = pairs[i]
      const band = code[2]
      if (!BANDS.has(band)) {
        found.push(`${code} is not in a table band (1, 2, 3, 4, 7, 8 or 9): ${JSON.stringify(fragment)}`)
      }
      if (owns !== null && band !== owns) {
        found.push(`${code} is in \`${name}\`, which holds only NL${owns}xxx codes`)
      }
      if (owns === null && warningBands.includes(band)) {
        found.push(`${code} is in \`${name}\`, which holds no NL${band}xxx codes`)
      }
      if (fragment.trim().length < MIN_FRAGMENT) {
        found.push(`${code}'s fragment ${JSON.stringify(fragment)} is under ${MIN_FRAGMENT} characters`)
      }
      if (i > 0 && inOrder(pairs[i - 1], pairs[i]) > 0) {
        found.push(`${code} is out of order in \`${name}\`: it has to come before ${pairs[i - 1].code}`)
      }
    }
  }

  // A warning band is gap-free from its first number, so a missing one is a
  // rule that lost its code rather than a number nobody took yet.
  for (const { name, owns, kind, pairs } of tables) {
    if (owns === null) {
      continue
    }
    const numbers = pairs.map((p) => Number(p.code.slice(3))).sort((a, b) => a - b)
    const gap = numbers.findIndex((n, i) => n !== i + 1)
    if (gap >= 0) {
      const base = Number(owns) * 1000
      found.push(
        `\`${name}\` has no NL${base + gap + 1} in its place: its ${kind} codes run from NL${base + 1} with no gap`
      )
    }
  }

  const seen = (key) => {
    const counts = new Map()
    for (const pair of all) {
      counts.set(pair[key], (counts.get(pair[key]) ?? 0) + 1)
    }
    return [...counts].filter(([, n]) => n > 1).map(([value]) => value)
  }
  for (const code of seen("code")) {
    found.push(`${code} names two rules`)
  }
  for (const fragment of seen("fragment")) {
    found.push(`${JSON.stringify(fragment)} has two entries`)
  }

  const count = /export const RULE_COUNT: i32 = (\d+);?$/m.exec(text)
  if (count === null) {
    found.push("src/diagnostics/codes.ts has no `RULE_COUNT`")
  } else if (Number(count[1]) !== all.length) {
    found.push(`RULE_COUNT is ${count[1]} and the tables hold ${all.length} rules`)
  }

  return { found, all }
}

/**
 * A line that means to reserve codes, however it is marked up: it opens with the
 * words and has a code or a colon after them. Prose with neither is not one.
 */
const RESERVING =
  /^(?:[\s>*+_#|`\d.)-]|\[[ x]?\])*(?:reserve[sd]?\s+(?:diagnostic\s+)?codes?|(?:diagnostic\s+)?codes?\s+reserved)\b.*(?:NL|:)/i

/** The one form such a line takes: the codes, then the stage that will add them. */
const RESERVATION = /^\*\*Reserves codes:\*\* (NL\d{4,}(?:, NL\d{4,})*) \([^()]+\)$/

/** The codes the plans in `dir` reserve, each with its place, and every line that reserves one badly. */
const reservations = (dir) => {
  const found = []
  const reserved = new Map()
  for (const name of fs.readdirSync(dir).sort()) {
    if (!name.endsWith(".plan.md")) {
      continue
    }
    for (const [i, line] of fs.readFileSync(path.join(dir, name), "utf8").split(/\r?\n/).entries()) {
      if (!RESERVING.test(line)) {
        continue
      }
      const place = `${name}:${i + 1}`
      const codes = RESERVATION.exec(line.trimEnd())?.[1].split(", ")
      if (codes === undefined) {
        found.push(
          `${place} is not a line of the form \`**Reserves codes:** NL2956, NL2957 (stage id)\`: ${JSON.stringify(line)}`
        )
        continue
      }
      for (const code of codes) {
        if (!BANDS.has(code[2])) {
          found.push(`${place} reserves ${code}, which is not in a table band (1, 2, 3, 4, 7, 8 or 9)`)
        }
        if (reserved.has(code)) {
          found.push(`${code} is reserved twice: ${reserved.get(code)} and ${place}`)
        } else {
          reserved.set(code, place)
        }
      }
    }
  }
  return { found, reserved }
}

/**
 * The next number per band that no rule has held and `taken` does not hold --
 * what a hand-added rule takes. It fills a hole between two reservations,
 * because a warning band has to stay gap-free.
 */
const nextFree = (pairs, taken = new Map()) => {
  const highest = new Map()
  for (const { code } of pairs) {
    const band = code[2]
    highest.set(band, Math.max(highest.get(band) ?? 0, Number(code.slice(3))))
  }
  return [...BANDS].map((band) => {
    const codeAt = (number) => `NL${band}${String(number).padStart(3, "0")}`
    let next = (highest.get(band) ?? 0) + 1
    while (taken.has(codeAt(next))) {
      next++
    }
    return codeAt(next)
  })
}

const { found: broken, all } = problems(fs.readFileSync(REGISTRY, "utf8"))
const { found: misreserved, reserved } = reservations(PLANS)
const found = [...broken, ...misreserved]
for (const problem of found) {
  console.error(`error: ${problem}`)
}
if (found.length === 0 && !ARGS.includes("--check")) {
  console.log(
    `src/diagnostics/codes.ts: ${all.length} rules, well-formed; next free: ${nextFree(all).join(" ")}`
  )
  console.log(`next free that no plan reserves: ${nextFree(all, reserved).join(" ")}`)
}
process.exit(found.length > 0 ? 1 : 0)
