// Runs HttpArena's own benchmark.sh over the six sides of the placement table,
// one profile, one side and one repeat at a time, and saves each sample as it
// lands. It measures and does not judge: report.mjs reads what it saved.
//
//   bench/httparena/placement/setup.sh <directory>
//   node bench/httparena/placement/run.mjs --arena <directory>
//       [--group plain|tls] [--profile <name>] [--rounds 5]
//       [--smoke] [--retry-failed] [--local] [--results <dir>]
//     --rounds        repeats of each side; report.mjs quotes nothing under 5
//     --smoke         one round, saved under build/bench/httparena/smoke: it
//                     shows that everything runs and is no measurement, so
//                     it is never saved among the results, and the next one
//                     there starts afresh
//     --local         the Nish image is setup.sh --local's: its rows name the
//                     commit it was built from and are saved under
//                     results/local/<commit>, never beside a release's. A
//                     build of uncommitted changes takes --smoke only.
//                     A profile measured a second time, for a band too wide
//                     to rank by, takes --results <that directory>/again, a
//                     path from where the command runs
//     --retry-failed  takes a failed run again, beside the record of the first
//
// The sides take turns inside a round and each round starts one side later, so
// a machine that slows down slows every side. A rerun of the same command
// carries on where the files stop. On another machine, or after setup.sh
// changed what is measured, an unfinished profile starts again from round 1,
// its old samples set aside in a .dropped file, and a finished one is left as
// it is. The exit status is 1 while a profile has a failed run no attempt made
// good.
import { execFileSync, spawn, spawnSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { setTimeout as sleep } from "node:timers/promises"

import {
  BUMP,
  buildProblem,
  entryDir,
  GROUPS,
  here,
  isCommitted,
  localDir,
  localDirOf,
  mismatch,
  pendingRuns,
  ROUNDS,
  readPins,
  readSamples,
  releaseOf,
  releasesIn,
  resultsDir,
  SIDES,
  sampleFile,
  sidesOf,
} from "./board.mjs"
import { LOCK, takeLock } from "./lock.mjs"

const HOST = "nish4"
const MACHINE_ID = "/var/tmp/nish-httparena-machine-id"
const smokeDir = path.resolve(here, "../../../build/bench/httparena/smoke")

const stop = (message) => {
  console.error(`bench/httparena/placement/run.mjs: ${message}`)
  process.exit(2)
}

const options = {
  arena: null,
  group: null,
  profile: null,
  rounds: null,
  results: null,
  smoke: false,
  local: false,
  retry: false,
}
const argv = process.argv.slice(2)
while (argv.length > 0) {
  const option = argv.shift()
  if (option === "--smoke") {
    options.smoke = true
  } else if (option === "--local") {
    options.local = true
  } else if (option === "--retry-failed") {
    options.retry = true
  } else if (
    ["--arena", "--group", "--profile", "--rounds", "--results"].includes(option) &&
    argv.length > 0 &&
    argv[0] !== "" &&
    !argv[0].startsWith("--")
  ) {
    options[option.slice(2)] = argv.shift()
  } else {
    stop(`unknown option, or no value for ${option}`)
  }
}
if (options.arena === null) {
  stop("--arena <directory> is required: the directory setup.sh prepared")
}
if (options.smoke && options.rounds !== null) {
  stop("--smoke is one round, so it takes no --rounds")
}
const rounds = options.smoke ? 1 : Number(options.rounds ?? ROUNDS)
if (!Number.isInteger(rounds) || rounds < 1) {
  stop("--rounds takes a whole number of 1 or more")
}
if (options.group !== null && GROUPS[options.group] === undefined) {
  stop(`no group ${options.group}`)
}
const runs = Object.keys(GROUPS)
  .filter((group) => options.group === null || group === options.group)
  .flatMap((group) => GROUPS[group].map((profile) => ({ group, profile })))
  .filter(({ profile }) => options.profile === null || profile === options.profile)
if (runs.length === 0) {
  stop(`no profile ${options.profile}${options.group === null ? "" : ` in group ${options.group}`}`)
}
const arena = path.resolve(options.arena)
if (options.smoke && options.results !== null && isCommitted(path.resolve(options.results))) {
  stop(`--smoke measures nothing, so it does not save under ${resultsDir}`)
}
if (!(await takeLock(LOCK))) {
  stop("another run.mjs is measuring on this machine")
}

const read = (command, args) => {
  try {
    return execFileSync(command, args, { encoding: "utf8", timeout: 60_000, maxBuffer: 1 << 26 }).trim()
  } catch (error) {
    return stop(`${command} ${args.join(" ")}: ${String(error.stderr || error.message).trim()}`)
  }
}

// -- What is measured, and on what --------------------------------------------

const SHIPPED = ["main.ts", "server.ts", "db.ts", "meta.json", "nish.dockerfile"]

if (!fs.existsSync(path.join(arena, ".git/nish-placement-ready"))) {
  stop(`${arena} is not ready: run setup.sh ${options.arena} to its end`)
}
const copies = [
  [path.join(here, "host-nish4.sh"), `scripts/lib/hosts/${HOST}.sh`],
  ...SHIPPED.map((name) => [
    path.join(entryDir, name),
    `frameworks/nish/${name === "nish.dockerfile" ? "Dockerfile" : name}`,
  ]),
]
for (const [ours, theirs] of copies) {
  const copy = path.join(arena, theirs)
  if (!fs.existsSync(copy) || !fs.readFileSync(ours).equals(fs.readFileSync(copy))) {
    stop(`${copy} is not this repository's copy: run setup.sh ${options.arena} again`)
  }
}
// A sample names the entry by its last commit, which says nothing of an edit
// made since.
const edited = read("git", [
  "-C",
  entryDir,
  "status",
  "--porcelain",
  "--",
  "placement/host-nish4.sh",
  "placement/setup.sh",
  ...SHIPPED,
])
if (edited !== "" && !options.smoke) {
  stop(`commit these first, so that a sample names what it measured:\n${edited}`)
}
for (const side of SIDES) {
  const meta = JSON.parse(
    fs.readFileSync(path.join(arena, "frameworks", side.framework, "meta.json"), "utf8")
  )
  const missing = Object.values(GROUPS)
    .flat()
    .filter((profile) => !meta.tests.includes(profile))
  if (meta.mode !== side.mode) {
    stop(`${side.framework} is no longer a ${side.mode} entry: correct SIDES in board.mjs`)
  }
  if (missing.sort().join() !== [...side.skips].sort().join()) {
    stop(`${side.framework} does not list ${missing.join(", ") || "nothing"}: correct its skips in board.mjs`)
  }
}
if (!fs.existsSync(MACHINE_ID)) {
  fs.writeFileSync(MACHINE_ID, `${crypto.randomUUID()}\n`)
}
const harness = crypto.createHash("sha256")
harness.update(fs.readFileSync(path.join(here, "host-nish4.sh")))
harness.update(read("git", ["-C", arena, "diff", "--", "scripts"]))
/** The image ids, one a line. */
const imageIds = (names) => read("docker", ["image", "inspect", "-f", "{{.Id}}", ...names])
// Every image benchmark.sh takes a load generator or a database from. A
// rebuilt one measures differently, so its samples do not join the old ones.
const TOOLS = ["gcannon:latest", "h2load:1.69.0", "h2load-h3:local", "wrk:local", "zrk:local", "postgres:18"]
const label = '{{index .Config.Labels "nish.placement.local"}}'
const build = releaseOf(read("docker", ["image", "inspect", "-f", label, "httparena-nish"]), {
  ...options,
  release: readPins().release,
})
if (build.problem !== undefined) {
  stop(build.problem)
}
let ownDir = options.smoke ? smokeDir : resultsDir
if (options.local) {
  ownDir = localDirOf(build.release, options.smoke ? `${smokeDir}-local` : localDir)
}
const out = options.results === null ? ownDir : path.resolve(options.results)
const shared = {
  machine: fs.readFileSync(MACHINE_ID, "utf8").trim(),
  cpu: os.cpus()[0].model,
  cores: os.availableParallelism(),
  memoryGib: Math.round(os.totalmem() / 2 ** 30),
  arena: read("git", ["-C", arena, "rev-parse", "HEAD"]),
  harness: harness.digest("hex"),
  tools: crypto.createHash("sha256").update(imageIds(TOOLS)).digest("hex"),
  commit: read("git", [
    "-C",
    here,
    "log",
    "-1",
    "--format=%H",
    "--",
    ...SHIPPED.map((name) => path.join(entryDir, name)),
  ]),
  release: build.release,
}
/** Another entry's files that setup.sh changed; ours are copied over its old ones. */
const patchedFiles = (framework) =>
  framework === "nish"
    ? []
    : read("git", ["-C", arena, "diff", "--name-only", "--", `frameworks/${framework}`])
        .split("\n")
        .filter((file) => file !== "")
const buildOf = (framework) => {
  const patched = patchedFiles(framework)
  const image = imageIds([`httparena-${framework}`])
  return patched.includes(BUMP.file) ? { image, patched, bump: BUMP } : { image, patched }
}
const builds = Object.fromEntries(
  [...new Set(SIDES.map((side) => side.framework))].map((framework) => [framework, buildOf(framework)])
)
const identityOf = (side) => ({ ...shared, ...builds[side.framework] })

// -- One run -------------------------------------------------------------------

// SIGHUP is what a closed terminal or a dropped ssh session sends.
const ENDINGS = ["SIGINT", "SIGTERM", "SIGHUP"]

/** Every HttpArena process of a call sits in one group, so a timeout ends them all. */
const call = (args, log, timeout) =>
  new Promise((resolve) => {
    const file = fs.openSync(log, "w")
    const child = spawn(path.join(arena, "scripts/benchmark.sh"), args, {
      cwd: arena,
      detached: true,
      env: { ...process.env, HOST_PROFILE: HOST },
      stdio: ["ignore", file, file],
    })
    const end = (signal) => {
      try {
        process.kill(-child.pid, signal)
      } catch {
        // The group is gone already.
      }
    }
    let expired = false
    let interrupted = false
    let hard
    const halt = () => {
      end("SIGTERM")
      hard ??= setTimeout(() => end("SIGKILL"), 30_000)
    }
    const soft = setTimeout(() => {
      expired = true
      halt()
    }, timeout)
    // benchmark.sh still has its containers to remove, and a rerun started
    // before it finishes would have its own removed with them.
    const interrupt = () => {
      interrupted = true
      halt()
    }
    for (const signal of ENDINGS) {
      process.on(signal, interrupt)
    }
    const finish = async (code) => {
      clearTimeout(soft)
      clearTimeout(hard)
      fs.closeSync(file)
      // The handlers stay until here, so a Ctrl-C does not cut the removal short.
      if (expired || interrupted) {
        await removeContainers()
      }
      if (interrupted) {
        process.exit(130)
      }
      for (const signal of ENDINGS) {
        process.off(signal, interrupt)
      }
      resolve({ code, expired })
    }
    child.once("error", () => finish(null))
    child.once("exit", finish)
  })

/**
 * Stops the server and the load generator of a call that was cut short, which
 * never reached benchmark.sh's own clean-up. httparena.patch names the load
 * generator, or it would run on under a name Docker made up. It is a --rm
 * container, so it may be going already, and rm then fails; and a Ctrl-C reaches
 * docker too, so either command may be cut short. What counts is that none is left.
 */
const removeContainers = async () => {
  for (let tries = 0; tries < 10; tries++) {
    const listed = spawnSync("docker", ["ps", "-aq", "--filter", "name=httparena-"], {
      encoding: "utf8",
      timeout: 60_000,
    })
    if (listed.status === 0) {
      const ids = listed.stdout.trim()
      if (ids === "") {
        return
      }
      spawnSync("docker", ["rm", "-f", ...ids.split("\n")], { timeout: 60_000 })
    }
    await sleep(500)
  }
  stop("containers named httparena- may still be running: remove them before the next run")
}

// biome-ignore lint/suspicious/noControlCharactersInRegex: the logs hold terminal colours.
const plain = (text) => text.replace(/\u001b\[[0-9;]*m/g, "")

/** What a failed call printed last, short enough to sit in the sample. */
const lastWords = (log) =>
  plain(fs.readFileSync(log, "utf8"))
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /[a-z]/i.test(line))
    .slice(-3)
    .join(" | ")
    .slice(-400)

/**
 * Waits for the ports the last call used to come back: every load generator
 * leaves its closed connections in TIME_WAIT for a minute, and the next side
 * must not find fewer than the first one did.
 */
const settle = async () => {
  const waiting = () => Number(/ tw (\d+)/.exec(fs.readFileSync("/proc/net/sockstat", "utf8"))?.[1] ?? 0)
  for (let waited = 0; waited < 75 && waiting() >= 1000; waited++) {
    await sleep(1000)
  }
  if (waiting() >= 1000) {
    console.log(`${waiting()} connections are still in TIME_WAIT after 75 seconds; measuring anyway`)
  }
  await sleep(2000)
}

const measure = async (profile, side) => {
  const base = path.join(arena, "results-hosts", HOST)
  const saved = path.join(base, profile)
  const logs = path.join(base, "_placement")
  // A result left by an earlier call must not pass for this one's.
  fs.rmSync(saved, { recursive: true, force: true })
  fs.mkdirSync(logs, { recursive: true })
  await settle()
  const log = path.join(logs, `${profile}-${side.label}.log`)
  const minutes = profile === "connections-1m" ? 30 : 15
  const { code, expired } = await call([side.framework, profile, "--save"], log, minutes * 60_000)
  if (expired) {
    return { ok: false, error: `no end after ${minutes} minutes` }
  }
  const files = fs.existsSync(saved)
    ? fs
        .readdirSync(saved)
        .map((connections) => path.join(saved, connections, `${side.framework}.json`))
        .filter((file) => fs.existsSync(file))
    : []
  if (code !== 0 || files.length !== 1) {
    return { ok: false, error: `exit ${code}, ${files.length} results: ${lastWords(log)}` }
  }
  const result = JSON.parse(fs.readFileSync(files[0], "utf8"))
  return result.rps > 0 ? { ok: true, result } : { ok: false, error: "the result has no requests", result }
}

// -- The rounds ----------------------------------------------------------------

const mixed = buildProblem(out, [...releasesIn(out), build.release])
if (mixed !== null) {
  stop(mixed)
}
let failures = 0
/** Says what a profile still lacks, which a failed run counted as taken hides. */
const finished = (profile, samples, sides) => {
  const failed = pendingRuns(samples, sides, rounds, true).length
  failures += failed
  console.log(
    `${profile}: ${failed === 0 ? "complete" : `${failed} failed; --retry-failed takes them again`}`
  )
}
for (const { group, profile } of runs) {
  const file = sampleFile(out, group, profile)
  const sides = sidesOf(profile)
  // A smoke run asks whether everything runs now, which old samples would answer for it.
  if (options.smoke && out === ownDir) {
    fs.rmSync(file, { force: true })
  }
  let { samples, torn, broken } = readSamples(file)
  if (broken !== null) {
    stop(`${file}: line ${broken} is not a sample; correct or remove it`)
  }
  if (torn !== null) {
    console.log(`${profile}: the last sample was cut short and is taken again`)
    fs.truncateSync(file, torn)
  }
  if (pendingRuns(samples, sides, rounds, options.retry).length === 0) {
    finished(profile, samples, sides)
    continue
  }
  const other = sides
    .map((side) => ({ framework: side.framework, identity: identityOf(side) }))
    .flatMap((now) => samples.map((sample) => mismatch(sample, now)))
    .find((field) => field !== null)
  if (other !== undefined) {
    const aside = `${file}.${Date.now()}.dropped`
    console.log(
      `${profile}: ${samples.length} samples of another ${other} are set aside in ${aside}; starting from round 1`
    )
    fs.renameSync(file, aside)
    samples = []
  }
  fs.mkdirSync(path.dirname(file), { recursive: true })
  for (const { side, round, attempt } of pendingRuns(samples, sides, rounds, options.retry)) {
    const at = new Date().toISOString()
    const outcome = await measure(profile, side)
    const sample = {
      profile,
      side: side.label,
      framework: side.framework,
      round,
      attempt,
      at,
      identity: identityOf(side),
      ...outcome,
    }
    fs.appendFileSync(file, `${JSON.stringify(sample)}\n`)
    samples.push(sample)
    const said = outcome.ok ? `${outcome.result.rps} requests/s` : `FAILED: ${outcome.error}`
    console.log(`${profile} round ${round} ${side.label}: ${said}`)
  }
  finished(profile, samples, sides)
}
console.log(`samples in ${out}${failures === 0 ? "" : `; ${failures} failed runs to retry`}`)
process.exitCode = failures === 0 ? 0 : 1
