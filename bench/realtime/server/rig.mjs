// Builds the echo, its load generator and the relay, and runs one candidate of
// them. The server has CPU 0 to itself, whatever it is made of, and the
// generator has the others, so every candidate is held to one core.

import { execFile, spawn, spawnSync } from "node:child_process"
import { mkdirSync, readFileSync, rmSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"

const run = promisify(execFile)
const root = fileURLToPath(new URL("../../../", import.meta.url))
const out = resolve(root, "build/realtime-server")

/** The clients an echo answers together, as `wire.ts` has it. */
export const GROUP = 16
const SERVER_CPU = 0
const ECHO_PORT = 24100
const RELAY_PORT = 24099
const SECRET = "bench-realtime-server"
/** Past this much of a core, a generator's own queue is in what it times. */
const GENERATOR_LIMIT = 0.8
const BUILD_MS = 100_000
/** One tick at 64 Hz, in microseconds. */
const TICK_MICROS = 15_625

/**
 * What each row races, one change at a time from the first. `build` names an
 * entry of `BUILDS`.
 */
export const CANDIDATES = {
  "straight, one process, speed": { build: "speed" },
  "through a relay": { build: "speed", relay: true },
  "a process a group": { build: "speed", split: true },
  "x86-64-v3": { build: "v3" },
  "profile-guided": { build: "pgo" },
}

/** A `quick` run times nothing, so it links without the optimiser, which takes most of a build. */
const compile = (source, name, quick, ...flags) =>
  run(
    process.env.NISH ?? "build/nish",
    [
      source,
      "--allow-panics",
      "--profile",
      quick ? "debug" : "speed",
      ...flags,
      "--link",
      resolve(out, name),
    ],
    {
      cwd: root,
      timeout: BUILD_MS,
      maxBuffer: 1 << 26,
    }
  )

const compileEcho = (name, quick, ...flags) => compile("bench/realtime/server/echo.ts", name, quick, ...flags)

const once = (make) => {
  let made
  return (...args) => {
    made ??= make(...args)
    return made
  }
}

const load = once((quick) => compile("bench/realtime/server/load.ts", "load", quick))
const recorder = once(() => compileEcho("echo-recorder", false, "--pgo-generate"))

/** What the first of three runs of `make` to pass `good` answered, or undefined when none did. */
export const firstThat = async (good, make) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    const result = await make()
    if (good(result)) {
      return result
    }
  }
  return undefined
}

/** Each answers why it cannot be built here, or undefined once it is. */
const BUILDS = {
  speed: once(async (quick) => {
    await compileEcho("echo-speed", quick)
  }),
  v3: once(async () => {
    if (!/^flags.* avx2 .*bmi2/m.test(readFileSync("/proc/cpuinfo", "utf8"))) {
      return "this CPU does not run x86-64-v3"
    }
    await compileEcho("echo-v3", false, "--cpu", "x86-64-v3")
  }),
  pgo: once(async () => {
    const profdata = [process.env.LLVM_PROFDATA, "llvm-profdata", "llvm-profdata-18"].find(
      (tool) => tool !== undefined && spawnSync(tool, ["--version"], { timeout: 10_000 }).error === undefined
    )
    if (profdata === undefined) {
      return "llvm-profdata is not installed"
    }
    await Promise.all([recorder(), load(false)])
    const raw = resolve(out, "echo.profraw")
    const record = () =>
      serve({ binary: "echo-recorder", clients: 4 * GROUP, seconds: 2, env: { LLVM_PROFILE_FILE: raw } })
    // A run that fell behind records the paths of a server that is behind.
    if ((await firstThat(kept, record)) === undefined) {
      return "no run kept its schedule while its profile was recorded"
    }
    const merged = resolve(out, "echo.profdata")
    await run(profdata, ["merge", "-o", merged, raw], { timeout: 30_000 })
    await compileEcho("echo-pgo", false, "--pgo-use", merged)
  }),
}

/** Everything a round needs, compiled before any of it is timed. */
const built = once(async (quick) => {
  rmSync(out, { recursive: true, force: true })
  mkdirSync(out, { recursive: true })
  await Promise.all([
    load(quick),
    compile("examples/relay/main.ts", "relay", quick),
    BUILDS.speed(quick),
    ...(quick ? [] : [BUILDS.v3(), recorder()]),
  ])
  // It records a run of the echo, which the other compilers would slow.
  if (!quick) {
    await BUILDS.pgo()
  }
})

/** The CPUs of a list such as `0-3,6`. */
const cpuList = (text) =>
  text
    .trim()
    .split(",")
    .flatMap((range) => {
      const [first, last = first] = range.split("-").map(Number)
      return Array.from({ length: last - first + 1 }, (_, k) => first + k)
    })

/** The CPUs the generator may use: none of them a hyperthread of the server's core. */
const generatorCpus = once(() => {
  const allowed = cpuList(/^Cpus_allowed_list:\s*(\S+)/m.exec(readFileSync("/proc/self/status", "utf8"))[1])
  if (!allowed.includes(SERVER_CPU)) {
    return []
  }
  const sharing = cpuList(
    readFileSync(`/sys/devices/system/cpu/cpu${SERVER_CPU}/topology/thread_siblings_list`, "utf8")
  )
  return allowed.filter((cpu) => cpu !== SERVER_CPU && !sharing.includes(cpu)).slice(0, 3)
})

/** The status `echo` and `load` end with when a client did not connect in time (`wire.ts`). */
export const UNCONNECTED = 3

/** A child process, what it printed, and its end as a promise that fails by name. */
const start = (children, name, args, { signal, env, command = resolve(out, name), limit }) => {
  const child = spawn(command, args, {
    cwd: out,
    env: { ...process.env, ...env },
    signal,
    killSignal: "SIGKILL",
    timeout: limit,
    stdio: ["pipe", "pipe", "pipe"],
  })
  children.push(new Promise((done) => child.on("close", done)))
  const said = { out: "", err: "" }
  const waiting = new Set()
  child.stdout.on("data", (text) => {
    said.out += text
    for (const look of waiting) {
      look()
    }
  })
  child.stderr.on("data", (text) => {
    said.err += text
  })
  // A server that has already failed closes its input under the byte that starts it.
  child.stdin.on("error", () => undefined)
  const ended = new Promise((done, fail) => {
    child.on("error", (error) => fail(new Error(`${name}: ${error.message}`)))
    child.on("close", (code, killed) => {
      if (code === 0) {
        done(said.out)
      } else {
        const why = `${name} ended with ${code ?? killed}: ${said.err.trim().slice(0, 300)}`
        fail(Object.assign(new Error(why), { status: code }))
      }
    })
  })
  // It is awaited later, or not at all when something else fails first.
  ended.catch(() => undefined)
  const saw = (word) =>
    Promise.race([
      ended.then(() => Promise.reject(new Error(`${name} ended before it said "${word}"`))),
      new Promise((done) => {
        const look = () => {
          if (said.out.includes(word)) {
            waiting.delete(look)
            done()
          }
        }
        waiting.add(look)
        look()
      }),
    ])
  return { child, ended, saw }
}

/** The fields of a line `name key value key value …`. */
const fields = (text, name) => {
  const line = new RegExp(`^${name}\\b *(.*)$`, "m").exec(text)
  if (line === null) {
    throw new Error(`no "${name}" line in: ${text.slice(0, 200)}`)
  }
  return line[1].split(" ")
}

const counters = (text, name) => {
  const words = fields(text, name)
  return Object.fromEntries(words.flatMap((word, k) => (k % 2 === 0 ? [[word, Number(words[k + 1])]] : [])))
}

const total = (lines, key) => lines.reduce((sum, line) => sum + line[key], 0)

/** Adds together the histograms several processes printed under one name. */
const histogram = (texts, name) => {
  const counts = new Map()
  for (const text of texts) {
    for (const pair of fields(text, name).filter((word) => word !== "")) {
      const [micros, count] = pair.split(":").map(Number)
      counts.set(micros, (counts.get(micros) ?? 0) + count)
    }
  }
  return [...counts].sort((a, b) => a[0] - b[0])
}

/** The nearest-rank percentile of a histogram, in microseconds. */
export const rank = (counts, percent) => {
  const all = counts.reduce((sum, [, count]) => sum + count, 0)
  let left = Math.ceil((all * percent) / 100)
  for (const [micros, count] of counts) {
    left -= count
    if (left <= 0) {
      return micros
    }
  }
  throw new Error("a percentile of nothing")
}

/** Runs one server for `seconds` with `clients` on it, and answers what both ends measured. */
const serve = async ({ binary, clients, seconds, split = false, relayed = false, env, signal }) => {
  const stop = new AbortController()
  const linked = signal === undefined ? stop.signal : AbortSignal.any([signal, stop.signal])
  const options = { signal: linked, limit: (seconds + 45) * 1000 }
  const cpus = generatorCpus()
  const children = []
  try {
    const echoes = Array.from({ length: split ? clients / GROUP : 1 }, (_, k) =>
      start(
        children,
        binary,
        [ECHO_PORT + k, SERVER_CPU, split ? GROUP : clients, seconds, relayed ? "plain" : "quic"].map(String),
        { ...options, env }
      )
    )
    const front = relayed
      ? start(
          children,
          "relay",
          [
            // Unlike the other two it never ends by itself, so it must not outlive the rig.
            "--pdeathsig",
            "KILL",
            "taskset",
            "-c",
            SERVER_CPU,
            resolve(out, "relay"),
            "--port",
            RELAY_PORT,
            "--bind",
            "127.0.0.1",
            "--secret",
            SECRET,
          ].map(String),
          { ...options, command: "setpriv" }
        )
      : undefined
    await Promise.all([...echoes.map((echo) => echo.saw("listening")), front?.saw("listening")])

    const groups = clients / GROUP
    const loads = cpus.flatMap((cpu, k) => {
      const first = Math.floor((groups * k) / cpus.length) * GROUP
      const count = Math.floor((groups * (k + 1)) / cpus.length) * GROUP - first
      const phase = Math.floor((TICK_MICROS * k) / clients)
      const port = relayed ? RELAY_PORT : ECHO_PORT
      const path = relayed ? ["relay", SECRET, ECHO_PORT] : ["direct"]
      return count === 0
        ? []
        : [
            start(
              children,
              "load",
              [port, split ? 1 : 0, cpu, first, count, phase, ...path].map(String),
              options
            ),
          ]
    })
    // A client that cannot connect says so sooner than the echo that waits for it.
    const failed = Promise.race(
      [...loads, ...echoes].map((each) => each.ended.then(() => new Promise(() => undefined)))
    )
    await Promise.race([Promise.all(echoes.map((echo) => echo.saw("connected"))), failed])
    for (const echo of echoes) {
      echo.child.stdin.end("go\n")
    }
    const served = await Promise.race([Promise.all(echoes.map((echo) => echo.ended)), failed])
    const loaded = await Promise.all(loads.map((each) => each.ended))
    const relayKb =
      front === undefined
        ? 0
        : Number(/^VmHWM:\s*(\d+)/m.exec(readFileSync(`/proc/${front.child.pid}/status`, "utf8"))[1])

    const ticked = served.map((text) => counters(text, "echo"))
    // The echoes are one program, whose own pages are in memory once.
    const sharedKb = total(ticked.slice(1), "files")
    const generator = loaded.map((text) => counters(text, "load"))
    return {
      sent: total(ticked, "sent"),
      refused: total(ticked, "refused"),
      missed: total(ticked, "missed"),
      overrun: total(ticked, "overrun") > 0,
      received: total(generator, "answers"),
      peakMb: (total(ticked, "peak") + relayKb - sharedKb) / 1024,
      late: histogram(served, "late"),
      answer: histogram(served, "answer"),
      trip: histogram(loaded, "trip"),
      unsent: total(generator, "unsent"),
      unread: generator.some((each) => each.cpu < 0),
      generator: Math.max(...generator.map((each) => (each.wall > 0 ? each.cpu / each.wall : 0))),
    }
  } finally {
    stop.abort()
    // The next run binds the same ports.
    await Promise.all(children)
  }
}

/**
 * Runs `candidate` once. It answers what was measured, or `notMeasured` with
 * the reason when this machine or this run cannot say.
 */
export const measure = async (candidate, { clients, seconds, quick, signal }) => {
  if (process.platform !== "linux" || process.arch !== "x64") {
    return { notMeasured: "the rig pins its processes, and reads their time, on x64 Linux only" }
  }
  if (generatorCpus().length === 0) {
    return { notMeasured: "there is no second core for the load generator" }
  }
  const { build, relay: relayed, split } = CANDIDATES[candidate]
  if (quick && build !== "speed") {
    return { notMeasured: "--quick builds the first candidate's profile only" }
  }
  await built(quick)
  const missing = await BUILDS[build]()
  if (missing !== undefined) {
    return { notMeasured: missing }
  }
  const result = await serve({ binary: `echo-${build}`, clients, seconds, relayed, split, signal })
  const trouble = generatorTrouble(result)
  return trouble === undefined ? result : { notMeasured: trouble }
}

/** Why the generator of a run cannot be trusted, or undefined when it can. */
export const generatorTrouble = (result) => {
  if (result.unread) {
    return "Linux did not say how busy a generator core was"
  }
  if (result.generator > GENERATOR_LIMIT) {
    return `a generator core was past ${GENERATOR_LIMIT * 100}% busy`
  }
  return result.unsent > 0 ? "the generator could not send every input" : undefined
}

/** How many answers were to a new input: only those are timed. */
const timed = (result) => result.trip.reduce((sum, [, count]) => sum + count, 0)

/** The share of a run's answers with no new input to time. */
export const untimed = (result) => 1 - timed(result) / result.sent

/**
 * Whether a run is one of a server that answers at all, however slowly. One
 * that does not is a broken echo, which no row may read as a slow one.
 */
export const works = (result) => timed(result) > 0 && result.received >= result.sent / 2

/**
 * Whether what a run timed is all of what happened: it neither gave up nor lost
 * answers, and nineteen answers in twenty were to a new input. Only those are
 * timed, so a server that drops inputs would otherwise be measured by the ones
 * it was quick with.
 */
export const kept = (result) =>
  !result.overrun && result.refused === 0 && result.received >= result.sent * 0.99 && untimed(result) <= 0.05

/**
 * Whether the core can hold that many: the run kept its schedule and its answers
 * arrived, each within a tick. The schedule is each group's, so the last group
 * of one process is as late as the ones before it made it. It does not say that
 * answers arrived in time behind a relay, which can be far behind while the echo
 * it feeds is on time.
 */
export const held = (result) =>
  kept(result) && rank(result.late, 99) <= 1000 && rank(result.trip, 99) <= TICK_MICROS
