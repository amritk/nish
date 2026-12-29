// Prints the placement tables from the samples run.mjs saved: per profile each
// side's median and spread on the number HttpArena ranks it by, the band two
// runs of the same image give, and where Nish places.
//
//   node bench/httparena/placement/report.mjs [--group plain|tls] [--results <dir>]
//   node bench/httparena/placement/report.mjs --check [--group ...] [--complete] [--verify <file>]
//     --results <dir>  another directory of samples, such as a smoke run's or
//                      a local build's under results/local. One that holds a
//                      local build beside any other build is refused
//     --check          prints no table: checks the arithmetic and the refusals
//                      over fixtures/, that meta.json, the host file and the
//                      groups name the same profiles, and that no profile
//                      mixes machines, there and in results/local, a
//                      build's second measurements (again/) included
//     --complete       also fails unless every profile has five good samples
//                      of each side that lists it, or a reason in the group's
//                      GAPS.md, and every reason there is still needed
//     --verify <file>  also fails unless the file's section between the
//                      httparena-placement markers is what this prints
//                      Both also fail on samples of another HttpArena commit
//                      or Nish release than setup.sh and nish.dockerfile name
//     --update-fixtures  rewrites what the fixtures expect; read the diff
//
// The band is the largest gap, over the rounds, between the two Nish sides of
// one round. bench/httparena/README.md has the rule for a place.
import fs from "node:fs"
import path from "node:path"

import { GROUPS, localDir, localRelease, readPins, releasesIn, resultsDir } from "./board.mjs"
import { checkHarness, localProblems, report } from "./check.mjs"
import { outdated, shortfalls } from "./render.mjs"
import { sectionProblem } from "./section.mjs"

const stop = (message) => {
  console.error(`bench/httparena/placement/report.mjs: ${message}`)
  process.exit(2)
}

const options = {
  check: false,
  complete: false,
  updateFixtures: false,
  group: null,
  results: null,
  verify: null,
}
const argv = process.argv.slice(2)
while (argv.length > 0) {
  const option = argv.shift()
  if (option === "--check") {
    options.check = true
  } else if (option === "--complete") {
    options.complete = true
  } else if (option === "--update-fixtures") {
    options.updateFixtures = true
  } else if (
    ["--group", "--results", "--verify"].includes(option) &&
    argv.length > 0 &&
    argv[0] !== "" &&
    !argv[0].startsWith("--")
  ) {
    options[option.slice(2)] = argv.shift()
  } else {
    stop(`unknown option, or no value for ${option}`)
  }
}
if (options.group !== null && GROUPS[options.group] === undefined) {
  stop(`no group ${options.group}`)
}
if (options.verify !== null && !fs.existsSync(options.verify)) {
  stop(`no file ${options.verify}`)
}

const dir = options.results === null ? resultsDir : path.resolve(options.results)
const groups = options.group === null ? Object.keys(GROUPS) : [options.group]
const problems = options.check || options.updateFixtures ? await checkHarness(options.updateFixtures) : []
const { refusals, text } = report(dir, groups)
problems.push(...refusals)
if (options.check && options.results === null) {
  problems.push(...localProblems(localDir, groups))
}
if (options.complete) {
  problems.push(...groups.flatMap((group) => shortfalls(dir, group)))
}
if (options.complete || options.verify !== null) {
  // A local build is of its own commit, not of the release nish.dockerfile names.
  const pins = readPins()
  const release = localRelease(releasesIn(dir)) ?? pins.release
  problems.push(...groups.flatMap((group) => outdated(dir, group, { ...pins, release })))
}
if (options.verify !== null) {
  const problem = sectionProblem(fs.readFileSync(options.verify, "utf8"), text)
  if (problem !== null) {
    problems.push(`${options.verify}: ${problem}`)
  }
}

if (problems.length > 0) {
  for (const problem of problems) {
    console.error(problem)
  }
  process.exit(1)
}
if (options.check || options.updateFixtures) {
  console.log("placement: the checks pass")
} else if (text === "") {
  stop(`no samples in ${dir}`)
} else {
  process.stdout.write(text)
}
