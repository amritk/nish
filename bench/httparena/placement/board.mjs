// What a placement run is made of: the profiles, the sides, and the sample
// files run.mjs writes and report.mjs reads.
import fs from "node:fs"
import path from "node:path"

export const here = import.meta.dirname
export const entryDir = path.resolve(here, "..")
export const resultsDir = path.join(here, "results")
/** Where the rows of a local build go, one directory a commit, beside the released rows and never among them. */
export const localDir = path.join(resultsDir, "local")

/** Good samples a side needs in every profile before its median is quoted. */
export const ROUNDS = 5

/** The two groups split one run's hours between two sessions; no score spans them. */
export const GROUPS = {
  plain: [
    "baseline",
    "limited-conn",
    "json-comp",
    "latency-1m",
    "latency-10k",
    "async-db",
    "echo-ws",
    "echo-ws-pipeline",
    "echo-ws-limited",
    "async",
    "connections-1m",
  ],
  tls: [
    "json-tls",
    "8gbit",
    "baseline-h2",
    "static-h2",
    "baseline-h2c",
    "json-h2c",
    "baseline-h3",
    "static-h3",
    "unary-grpc",
    "unary-grpc-tls",
  ],
}

/** The second Nish side: the same image again, for the band the machine gives. */
export const AGAIN = "nish-again"

/**
 * In the order round 1 takes them. The two Nish sides stand three
 * places apart, so the band they give includes the drift within a round. `skips` are
 * the profiles the framework's own meta.json does not list; run.mjs checks
 * them, and `mode`, against the checkout.
 */
export const SIDES = [
  {"label": "nish", "framework": "nish", "skips": []},
  {"label": "viltrum-engine", "framework": "viltrum-engine", "skips": []},
  {"label": "zix", "framework": "zix", "skips": ["async", "baseline-h2", "baseline-h2c", "json-h2c", "baseline-h3", "static-h2", "static-h3", "connections-1m", "8gbit", "echo-ws", "echo-ws-pipeline", "echo-ws-limited", "unary-grpc", "unary-grpc-tls"]},
  {"label": "zix-http2", "framework": "zix-http2", "skips": ["baseline", "limited-conn", "async", "latency-1m", "latency-10k", "json-comp", "baseline-h3", "static-h3", "async-db", "connections-1m", "json-tls", "8gbit", "echo-ws", "echo-ws-pipeline", "echo-ws-limited", "unary-grpc", "unary-grpc-tls"]},
  {"label": "zix-ws", "framework": "zix-ws", "skips": ["baseline", "limited-conn", "async", "latency-1m", "latency-10k", "json-comp", "baseline-h2", "baseline-h2c", "json-h2c", "baseline-h3", "static-h2", "static-h3", "async-db", "connections-1m", "json-tls", "8gbit", "unary-grpc", "unary-grpc-tls"]},
  {"label": "zix-grpc", "framework": "zix-grpc", "skips": ["baseline", "limited-conn", "async", "latency-1m", "latency-10k", "json-comp", "baseline-h2", "baseline-h2c", "json-h2c", "baseline-h3", "static-h2", "static-h3", "async-db", "connections-1m", "json-tls", "8gbit", "echo-ws", "echo-ws-pipeline", "echo-ws-limited"]},
  {"label": "pace", "framework": "pace", "skips": ["async-db"]},
  {"label": "nish-again", "framework": "nish", "skips": []},
  {"label": "vanilla-epoll", "framework": "vanilla-epoll", "skips": ["baseline-h2", "baseline-h3", "static-h2", "static-h3", "connections-1m", "unary-grpc-tls"]},
  {"label": "cnetmod", "framework": "cnetmod", "skips": ["connections-1m"]}
]

/**
 * The package setup.sh moves off the version a side's commit pins. run.mjs
 * records it in the samples of an image built with it.
 */
export const BUMP = {
  file: "frameworks/genhttp-ioxide/Dockerfile",
  package: "YamlDotNet",
  pinned: "18.1.0",
  built: "18.1.2",
}

export const sidesOf = (profile) => SIDES.filter((side) => !side.skips.includes(profile))

/** The connections and order the host file gives, read from its text. */
export const readHostProfile = (text) => {
  const listed = [...text.matchAll(/^PROFILES\[([\w-]+)\]=/gm)].map((match) => match[1])
  const order = /^PROFILE_ORDER=\(([^)]*)\)/m.exec(text)?.[1].trim().split(/\s+/) ?? []
  return { listed, order }
}

/** The HttpArena commit and the Nish release this tree measures. */
export const readPins = () => {
  const setup = fs.readFileSync(path.join(here, "setup.sh"), "utf8")
  const dockerfile = fs.readFileSync(path.join(entryDir, "nish.dockerfile"), "utf8")
  return {
    arena: /^HTTPARENA_COMMIT=(\w+)$/m.exec(setup)[1],
    release: /^ARG NISH_VERSION=(\S+)/m.exec(dockerfile)[1],
  }
}

export const sampleFile = (dir, group, profile) => path.join(dir, group, `${profile}.jsonl`)

/** The line's sample, or null when it is not one: a hand edit can leave JSON that is something else. */
const parseSample = (line) => {
  try {
    const sample = JSON.parse(line)
    const whole = sample.identity instanceof Object && (sample.ok === false || sample.result?.rps > 0)
    return whole ? sample : null
  } catch {
    return null
  }
}

/**
 * A profile's samples in the order they landed. `torn` is the length of the
 * file up to a last line a killed run left half written, or null, and `broken`
 * the number of the first whole line that is not a sample, or null; `samples`
 * then ends before it.
 */
export const readSamples = (file) => {
  if (!fs.existsSync(file)) {
    return { samples: [], torn: null, broken: null }
  }
  const text = fs.readFileSync(file, "utf8")
  const whole = text.lastIndexOf("\n") + 1
  const lines = text.slice(0, whole).split("\n").slice(0, -1)
  const samples = []
  for (const line of lines) {
    const sample = parseSample(line)
    if (sample === null) {
      break
    }
    samples.push(sample)
  }
  return {
    samples,
    broken: samples.length === lines.length ? null : samples.length + 1,
    torn: whole === text.length ? null : Buffer.byteLength(text.slice(0, whole)),
  }
}

const LOCAL = "local-"
const DIRTY = "-dirty"

/**
 * The release a sample is stamped with, from the image's `nish.placement.local`
 * label (empty for the installed release), or why run.mjs must not measure it.
 */
export const releaseOf = (label, { local, smoke, release }) => {
  if (label === "") {
    return local
      ? { problem: "the Nish image holds the installed release: run setup.sh --local" }
      : { release }
  }
  if (!local) {
    return {
      problem: `the Nish image holds the local build of ${label}: pass --local, or run setup.sh again`,
    }
  }
  return label.endsWith(DIRTY) && !smoke
    ? { problem: `the Nish image was built from uncommitted changes to ${label.slice(0, -DIRTY.length)}` }
    : { release: `${LOCAL}${label}` }
}

const within = (parent, dir) => {
  const relative = path.relative(parent, dir)
  return relative.split(path.sep)[0] !== ".." && !path.isAbsolute(relative)
}

/** Whether a directory is the committed results, or in them. */
export const isCommitted = (dir) => within(resultsDir, dir)

/** Every release a directory's samples name, over all its profiles. */
export const releasesIn = (dir) => {
  const files = Object.entries(GROUPS).flatMap(([group, profiles]) =>
    profiles.map((profile) => sampleFile(dir, group, profile))
  )
  return [
    ...new Set(files.flatMap((file) => readSamples(file).samples.map((sample) => sample.identity.release))),
  ]
}

/** The one local build a directory holds, or null when its rows are a release's. */
export const localRelease = (releases) => releases.find((release) => release?.startsWith(LOCAL)) ?? null

/** Where a local build's rows go under a directory of local builds: the commit it was built from. */
export const localDirOf = (release, parent = localDir) => path.join(parent, release.slice(LOCAL.length))

/**
 * Where a second measurement of a local build goes, inside that build's
 * directory: a profile whose band came out too wide is measured again, and both
 * are kept.
 */
export const SECOND = "again"

/** Why a directory must not hold the rows of these releases together, or null. */
export const buildProblem = (dir, found) => {
  const releases = [...new Set(found)]
  const local = localRelease(releases)
  const name = path.relative(here, dir)
  if (local === null) {
    return releases.length > 0 && within(localDir, dir)
      ? `${name} is for local builds, and holds a release's rows`
      : null
  }
  if (releases.length > 1) {
    return `${name} would mix a local build with another: ${releases.join(", ")}`
  }
  if (!isCommitted(dir)) {
    return null
  }
  if (local.endsWith(DIRTY)) {
    return `${name} holds ${local}, a build of uncommitted changes, which nobody can build again`
  }
  const own = localDirOf(local)
  return dir === own || dir === path.join(own, SECOND)
    ? null
    : `${name} is not where ${local} goes: that is ${path.relative(here, own)}`
}

// The commit is recorded and not compared: the release names the compiler and
// the image id the build, so a new commit alone changes nothing measured.
const SHARED = ["machine", "cpu", "cores", "memoryGib", "arena", "harness", "tools", "release"]

/** What keeps two samples of one profile from being compared, or null. */
export const mismatch = (a, b) => {
  const field = SHARED.find((name) => a.identity[name] !== b.identity[name])
  if (field !== undefined) {
    return field
  }
  return a.framework === b.framework && a.identity.image !== b.identity.image ? `${a.framework} image` : null
}

/** The first mismatch in a profile's samples, or null when they compare. */
export const mixedBy = (samples) => {
  for (const [i, sample] of samples.entries()) {
    for (const earlier of samples.slice(0, i)) {
      const field = mismatch(earlier, sample)
      if (field !== null) {
        return field
      }
    }
  }
  return null
}

const turned = (list, by) => list.map((_, i) => list[(i + by) % list.length])

/**
 * The runs a profile still needs, in order: every side once a round, each
 * round starting one side later. A failed run counts as taken unless
 * `retryFailed`, which takes it again beside the record of the failure.
 */
export const pendingRuns = (samples, sides, rounds, retryFailed) => {
  const pending = []
  for (let round = 1; round <= rounds; round++) {
    for (const side of turned(sides, round - 1)) {
      const taken = samples.filter((sample) => sample.side === side.label && sample.round === round)
      if (taken.length === 0 || (retryFailed && !taken.some((sample) => sample.ok))) {
        pending.push({ side, round, attempt: taken.length + 1 })
      }
    }
  }
  return pending
}
