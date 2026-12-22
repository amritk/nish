// The checks behind `report.mjs --check`: the report over small committed
// samples, and the lists that must agree before a run means anything.
import fs from "node:fs"
import path from "node:path"

import {
  entryDir,
  GROUPS,
  here,
  mixedBy,
  pendingRuns,
  readHostProfile,
  readSamples,
  SIDES,
  sidesOf,
} from "./board.mjs"
import { takeLock } from "./lock.mjs"
import { render, shortfalls } from "./render.mjs"
import { sectionProblem } from "./section.mjs"

const fixtures = path.join(here, "fixtures")

/** What report.mjs says of a fixture: its tables or refusals, then what is missing. */
const reportOf = (dir) => {
  const groups = Object.keys(GROUPS).filter((group) => fs.existsSync(path.join(dir, group)))
  const { refusals, text } = render(dir, groups)
  const missing = groups.flatMap((group) => {
    const held = fs.readdirSync(path.join(dir, group)).map((name) => path.basename(name, ".jsonl"))
    return shortfalls(
      dir,
      group,
      GROUPS[group].filter((profile) => held.includes(profile))
    )
  })
  return [
    refusals.length === 0 ? text : `Refused:\n${refusals.join("\n")}\n`,
    missing.length === 0 ? "Complete.\n" : `Not complete:\n${missing.join("\n")}\n`,
  ].join("\n")
}

const fixtureProblems = (update) =>
  fs.readdirSync(fixtures).flatMap((name) => {
    const dir = path.join(fixtures, name)
    const expected = path.join(dir, "expected.txt")
    const got = reportOf(dir)
    if (update) {
      fs.writeFileSync(expected, got)
      return []
    }
    return got === fs.readFileSync(expected, "utf8")
      ? []
      : [
          `fixtures/${name}: the report is not its expected.txt; --update-fixtures rewrites it, to read as a diff`,
        ]
  })

/** Where the entry, the host file and the groups do not name the same profiles. */
const listProblems = (tests, host, groups) => {
  const grouped = Object.values(groups).flat()
  const lists = {
    "meta.json": tests,
    "host-nish4.sh": host.listed,
    "its PROFILE_ORDER": host.order,
    GROUPS: grouped,
  }
  const every = new Set(Object.values(lists).flat())
  return Object.entries(lists).flatMap(([name, list]) => [
    ...[...every]
      .filter((profile) => !list.includes(profile))
      .map((profile) => `${name} does not name ${profile}`),
    ...list
      .filter((profile, i) => list.indexOf(profile) !== i)
      .map((profile) => `${name} names ${profile} twice`),
  ])
}

const expect = (what, got, wanted) =>
  JSON.stringify(got) === JSON.stringify(wanted)
    ? []
    : [`${what}: got ${JSON.stringify(got)}, not ${JSON.stringify(wanted)}`]

const listChecks = () => {
  const { tests } = JSON.parse(fs.readFileSync(path.join(entryDir, "meta.json"), "utf8"))
  const host = readHostProfile(fs.readFileSync(path.join(here, "host-nish4.sh"), "utf8"))
  const found = listProblems(tests, host, GROUPS)
  // Each list in turn loses or repeats a profile, which must be noticed.
  const [first, ...rest] = tests
  const broken = [
    [rest, host, GROUPS],
    [tests, { ...host, listed: rest }, GROUPS],
    [tests, { ...host, order: [...host.order, first] }, GROUPS],
    [tests, host, { ...GROUPS, tls: GROUPS.tls.slice(1) }],
    [tests, host, { ...GROUPS, tls: [...GROUPS.tls, GROUPS.plain[0]] }],
  ]
  return [
    ...found,
    ...broken.flatMap((lists, i) =>
      listProblems(...lists).length > found.length ? [] : [`list case ${i} passes`]
    ),
  ]
}

const pendingChecks = () => {
  const sides = SIDES.slice(0, 3)
  const [a, b, c] = sides.map((side) => side.label)
  const taken = (side, round, ok) => ({ side, round, ok })
  const names = (samples, rounds, retry) =>
    pendingRuns(samples, sides, rounds, retry).map(
      ({ side, round, attempt }) => `${side.label} ${round}.${attempt}`
    )
  const cut = [taken(a, 1, true), taken(b, 1, false)]
  return [
    ...expect("each round starts one side later", names([], 2, false), [
      `${a} 1.1`,
      `${b} 1.1`,
      `${c} 1.1`,
      `${b} 2.1`,
      `${c} 2.1`,
      `${a} 2.1`,
    ]),
    ...expect("a rerun carries on", names(cut, 1, false), [`${c} 1.1`]),
    ...expect("a retry takes the failed run again", names(cut, 1, true), [`${b} 1.2`, `${c} 1.1`]),
    ...expect("a retry that succeeded is done", names([...cut, taken(b, 1, true)], 1, true), [`${c} 1.1`]),
  ]
}

const sectionChecks = () => {
  const page = (body) =>
    `before\n<!-- httparena-placement:begin -->\n${body}\n<!-- httparena-placement:end -->\n`
  return [
    ...expect("a section that matches", sectionProblem(page("table\n"), "table\n"), null),
    ...expect("a section that differs", sectionProblem(page("tables"), "table\n") !== null, true),
    ...expect(
      "a page with its markers the wrong way round",
      sectionProblem("<!-- httparena-placement:end -->\n<!-- httparena-placement:begin -->\n", "") !== null,
      true
    ),
    ...expect("a page without the markers", sectionProblem("table\n", "table\n") !== null, true),
  ]
}

const sideChecks = () => {
  const setup = fs.readFileSync(path.join(here, "setup.sh"), "utf8")
  const built = /^SIDES=\(([^)]*)\)/m.exec(setup)?.[1].trim().split(/\s+/)
  return [
    ...expect("the frameworks setup.sh builds", built, [...new Set(SIDES.map((side) => side.framework))]),
    ...["unary-grpc", "unary-grpc-tls"].flatMap((profile) =>
      expect(
        `the sides of ${profile}`,
        sidesOf(profile).map((side) => side.label),
        SIDES.map((side) => side.label).filter((label) => label !== "genhttp-ioxide")
      )
    ),
  ]
}

/** Two samples that differ in any one of these must not share a table. */
const identityChecks = () => {
  const identity = {
    machine: "m",
    cpu: "c",
    cores: 4,
    memoryGib: 16,
    arena: "a",
    harness: "h",
    release: "1",
    image: "i",
  }
  const sample = (changed) => ({ framework: "nish", identity: { ...identity, ...changed } })
  return [
    ...Object.keys(identity).flatMap((field) =>
      expect(
        `samples that differ in ${field}`,
        mixedBy([sample({}), sample({ [field]: "other" })]),
        field === "image" ? "nish image" : field
      )
    ),
    ...expect("samples of two entry commits", mixedBy([sample({}), sample({ commit: "other" })]), null),
  ]
}

const lockCheck = async () => {
  // The lock is a Linux abstract socket, as is everything run.mjs measures.
  if (process.platform !== "linux") {
    return []
  }
  const name = `nish-placement-check-${process.pid}`
  return expect("a second run beside the first", [await takeLock(name), await takeLock(name)], [true, false])
}

const tornCheck = () => {
  const { samples, torn } = readSamples(path.join(fixtures, "torn/plain/baseline.jsonl"))
  const whole = samples.map((sample) => `${JSON.stringify(sample)}\n`).join("")
  return expect("the length of the whole lines before a torn one", torn, Buffer.byteLength(whole))
}

/** Every failed check, in words. */
export const checkHarness = async (updateFixtures) => [
  ...fixtureProblems(updateFixtures),
  ...listChecks(),
  ...pendingChecks(),
  ...sectionChecks(),
  ...sideChecks(),
  ...tornCheck(),
  ...identityChecks(),
  ...(await lockCheck()),
]
