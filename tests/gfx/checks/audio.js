// WP101 S3's checks: nish/gfx/audio's game sound. The native side runs
// PROGRAM, which this file writes and builds, and checks its lines one rule
// at a time: gfxAddSound's caps (no samples, a rate out of range, a sound
// past the pool, a 65th sound), gfxPlaySound's clamps, a full voice table
// and an unknown sound answering GFX_NO_VOICE, and gfxStopSound's refusals.
// Then an offscreen runApp whose step hook plays, stops, mutes and replays
// over a few turns, a voice freed when its sound ends, and the counts
// nish-gfx.c's SDL audio reached: under SDL's dummy driver every unmuted play
// is heard, and under a driver that does not exist none is. The page side
// drives runtime/page-gfx-audio.mjs's createGfxAudio over a stubbed AudioContext
// and clock: the same plays started from their sound's own samples with their
// gain and pan, silent before the first gesture, before the context runs and
// while muted, a buffer made once a sound, a stop reaching its source, a
// voice freed when its sound ends, an unknown sound or a refused buffer
// starting nothing, one context resumed once, and a close stopping what
// sounds; then startGfx over stand-ins, where a key, a pointer press, a
// pointer release and a pad press each unlock the audio. Each guard a check
// reaches has a mutant that drops it (docs/security/gfx.md's GFX-29 names the
// page guards none reaches): NATIVE_MUTANTS relinks PROGRAM
// against one edited copy of std/gfx/audio.ts, the edit picked at run time,
// and checks the run still ends at 0 but lacks its line; PAGE_MUTANTS write an
// edited page-gfx-audio.mjs and GESTURE_MUTANTS an edited page-gfx.mjs, and
// each checks, in a process of its own, that the named check answers false. docs/security/gfx.md cites each
// check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"
import { createGfxAudio } from "../../../runtime/page-gfx-audio.mjs"
import { demoKit } from "../demo-kit.js"
import { gfxPrefix } from "./game.js"

const PROGRAM = `// tests/gfx/checks/audio.js writes and runs this program: nish/gfx/audio's
// rules, one line a rule, then the counts an offscreen run reached.
import { App, GFX_EXIT_NO_ADAPTER, runApp, stopApp } from "nish/gfx"
import {
  GFX_VOICE_TABLE,
  gfxAddSound,
  gfxMute,
  gfxMuted,
  gfxPlaySound,
  gfxSoundsPlayed,
  gfxSoundsSilent,
  gfxSoundsStopped,
  gfxStopSound,
} from "nish/gfx/audio"
import { SYNTH_SQUARE, synthSilence, synthTone } from "nish/synth"

// The step hook's phase, then the voices and flags it read on the way.
const STATE = new Float64Array(8)

/** The frame: nothing is drawn but the clear. */
const blank = (alpha: f64): void => {}

/** One step of the run: each phase waits for the counts the last one's turn reached. */
const step = (): void => {
  const phase: f64 = STATE[0]
  if (phase === 0.0 && gfxSoundsPlayed() >= 16) {
    gfxStopSound(3)
    gfxStopSound(5)
    STATE[0] = 1.0
  } else if (phase === 1.0 && gfxSoundsStopped() >= 3) {
    STATE[1] = toF64(gfxPlaySound(0, 0.5, 0.0))
    STATE[0] = 2.0
  } else if (phase === 2.0 && gfxSoundsPlayed() >= 17) {
    gfxMute(true)
    STATE[2] = toF64(gfxPlaySound(0, 0.5, 0.0))
    STATE[3] = gfxMuted() ? 1.0 : 0.0
    STATE[0] = 3.0
  } else if (phase === 3.0 && gfxSoundsPlayed() >= 18) {
    gfxMute(false)
    let stopped: f64 = 0.0
    for (let v: i32 = 0; v < 16; v++) {
      stopped = gfxStopSound(v) ? stopped + 1.0 : stopped
    }
    STATE[4] = stopped
    STATE[0] = 4.0
  } else if (phase === 4.0 && gfxSoundsStopped() >= 19) {
    // Sound 1 is one sample: its voice frees itself a turn or two later.
    STATE[5] = toF64(gfxPlaySound(1, 0.5, 0.0))
    STATE[0] = 5.0
  } else if (phase === 5.0 && gfxSoundsPlayed() >= 19 && GFX_VOICE_TABLE[5] === 0.0) {
    STATE[6] = 1.0
    STATE[0] = 6.0
    stopApp()
  }
}

export const main = (): i32 => {
  console.log(\`sound empty \${gfxAddSound([], 8000)}\`)
  const one = synthSilence(0.0, 8000)
  console.log(\`sound rate low \${gfxAddSound(one, 7999)}\`)
  console.log(\`sound rate high \${gfxAddSound(one, 96001)}\`)
  // Ten seconds, so a voice stays busy past every turn of the run.
  const long = synthSilence(10.0, 8000)
  synthTone(long, 8000, 0.0, 10.0, 440.0, 440.0, SYNTH_SQUARE, 0.2, 0.0)
  console.log(\`sound long \${gfxAddSound(long, 8000)} \${long.length}\`)
  // One sample past the pool's room after the long sound's 80000.
  const past = new Array<f64>(968577)
  past.fill(0.0)
  console.log(\`sound past total \${gfxAddSound(past, 8000)}\`)
  let last: i32 = 0
  for (let i: i32 = 0; i < 63; i++) {
    last = gfxAddSound(one, 8000)
  }
  console.log(\`sound last \${last} over count \${gfxAddSound(one, 8000)}\`)
  console.log(\`play unknown \${gfxPlaySound(99, 0.5, 0.0)} \${gfxPlaySound(-1, 0.5, 0.0)}\`)
  const first = gfxPlaySound(0, 2.0, -5.0)
  const second = gfxPlaySound(0, -1.0, 0.0 / 0.0)
  const third = gfxPlaySound(0, 0.25, 5.0)
  console.log(\`clamp \${first} \${GFX_VOICE_TABLE[2]} \${GFX_VOICE_TABLE[3]} \${second} \${GFX_VOICE_TABLE[10]} \${GFX_VOICE_TABLE[11]} \${third} \${GFX_VOICE_TABLE[18]} \${GFX_VOICE_TABLE[19]}\`)
  for (let v: i32 = 3; v < 16; v++) {
    gfxPlaySound(0, 0.5, 0.0)
  }
  console.log(\`voices full \${gfxPlaySound(0, 0.5, 0.0)}\`)
  console.log(\`stop refused \${gfxStopSound(16)} \${gfxStopSound(-1)}\`)
  const once = gfxStopSound(15)
  console.log(\`stop twice \${once} \${gfxStopSound(15)}\`)
  console.log(\`reuse \${gfxPlaySound(0, 0.5, 0.0)}\`)

  const app = new App(blank)
  app.offscreen = true
  app.width = 16
  app.height = 9
  app.frames = 120
  app.fakeFrameMs = 1000.0 / 60.0
  app.step = step
  const status = runApp(app)
  console.log(\`ran \${status}\`)
  if (status === GFX_EXIT_NO_ADAPTER) {
    return 0
  }
  console.log(\`phase \${STATE[0]}\`)
  console.log(\`replay \${STATE[1]} muted play \${STATE[2]} \${STATE[3]} stops all \${STATE[4]} after \${STATE[5]}\`)
  console.log(\`freed \${STATE[6]}\`)
  console.log(\`plays \${gfxSoundsPlayed()} stops \${gfxSoundsStopped()} silent \${gfxSoundsSilent()}\`)
  return status
}
`

// The rules PROGRAM prints before its run, whatever the audio device.
const NATIVE_LINES = [
  ["gfxAddSound refuses a sound of no samples", "sound empty -1"],
  ["gfxAddSound refuses a rate under 8000 Hz", "sound rate low -1"],
  ["gfxAddSound refuses a rate over 96000 Hz", "sound rate high -1"],
  ["gfxAddSound answers id 0 for a 10 s sound at 8000 Hz", "sound long 0 80000"],
  ["gfxAddSound refuses a sound one sample past the 1048576-sample pool", "sound past total -1"],
  ["gfxAddSound gives 64 sounds and refuses the 65th", "sound last 63 over count -1"],
  ["gfxPlaySound answers GFX_NO_VOICE for a sound id past the last and for -1", "play unknown -1 -1"],
  [
    "gfxPlaySound holds a volume of 2 to 1 and a pan of -5 to -1, a volume of -1 to 0 and a NaN pan to the middle, and a pan of 5 to 1 while keeping a volume of 0.25",
    "clamp 0 1 -1 1 0 0 2 0.25 1",
  ],
  ["gfxPlaySound answers GFX_NO_VOICE with all 16 voices busy", "voices full -1"],
  ["gfxStopSound refuses voice 16 and voice -1", "stop refused false false"],
  ["gfxStopSound frees a busy voice once and refuses it free", "stop twice true false"],
  ["gfxPlaySound gives the voice a stop freed", "reuse 15"],
]

// The run's lines: the same under any driver but the heard count.
const RUN_LINES = [
  ["the step hook reaches its last phase", "phase 6"],
  [
    "a stop frees voices 3 and 5 for the next plays, a muted play still takes a voice, and stopping all 16 counts 16",
    "replay 3 muted play 5 1 stops all 16 after 0",
  ],
  ["a voice whose one-sample sound has ended is free again with no stop", "freed 1"],
]

const GFX_SKIP =
  "gfx: SDL3 and wgpu-native are not installed, so nish/gfx/audio is not checked natively: run scripts/fetch-gfx.sh"

const nativeChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang")) {
    skip("gfx: clang is not on PATH, so nish/gfx/audio is not checked natively")
    return
  }
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(GFX_SKIP)
    return
  }
  const dir = path.join(buildDir, "gfx-audio")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const file = path.join(dir, "audio.ts")
  fs.writeFileSync(file, PROGRAM)
  const exe = path.join(dir, "audio")
  const linked = spawnSync(nish, [file, "--allow-panics", "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })
  const run = (driver) =>
    linked.status === 0
      ? spawnSync(exe, [], {
          encoding: "utf8",
          timeout: 30000,
          env: { ...process.env, SDL_AUDIO_DRIVER: driver },
        })
      : linked
  const dummy = run("dummy")
  check(
    "gfx audio: the native audio program links and runs to 0 under SDL's dummy driver",
    dummy.status === 0,
    shown(dummy)
  )
  const lines = (dummy.stdout ?? "").split("\n")
  for (const [rule, line] of NATIVE_LINES) {
    check(`gfx audio: ${rule}`, lines.includes(line), `want ${line}\ngot: ${lines.join(" | ")}`)
  }
  if (lines.includes("ran 77")) {
    skip("gfx: no GPU adapter answers, so nish/gfx/audio's offscreen run is not checked")
    return
  }
  const none = run("nish-no-such-driver")
  const noneLines = (none.stdout ?? "").split("\n")
  check("gfx audio: the native audio program runs to 0 with no audio device", none.status === 0, shown(none))
  for (const [rule, line] of RUN_LINES) {
    check(`gfx audio: under the dummy driver, ${rule}`, lines.includes(line), `got: ${lines.join(" | ")}`)
    check(
      `gfx audio: with no audio device, ${rule}`,
      noneLines.includes(line),
      `got: ${noneLines.join(" | ")}`
    )
  }
  check(
    "gfx audio: under the dummy driver, 19 plays and 19 stops reach SDL and only the muted play is silent",
    lines.includes("plays 19 stops 19 silent 1"),
    `got: ${lines.join(" | ")}`
  )
  check(
    "gfx audio: with no audio device, the same 19 plays and 19 stops are counted and all 19 are silent",
    noneLines.includes("plays 19 stops 19 silent 19"),
    `got: ${noneLines.join(" | ")}`
  )
}

// One mutant of std/gfx/audio.ts whose edits each act only when
// NISH_GFX_MUTANT names its entry's index, so one link covers every guard.
// An entry's edits all act under its one index: gfxAddSound's two tests of
// the room left in the pool are dropped together, as either alone is backed
// by the other. The cap of a sound's length at the pool's stays, so the
// checker still proves start + length fits i32 with them gone; the
// past-total sound is under that cap, so only the dropped tests refuse it.
// The cap, gfxAddSound's count of sounds and gfxStopSound's voice range have
// no mutant: each is backed by a bound after it, so dropping one changes no
// answer.
const NATIVE_MUTANTS = [
  {
    guard: "gfxAddSound's test for no samples",
    edits: [["if (length < 1 ||", "if ((!PICKED && length < 1) ||"]],
    line: "sound empty -1",
  },
  {
    guard: "gfxAddSound's lowest rate",
    edits: [["rate < GFX_SOUND_RATE_MIN ||", "(!PICKED && rate < GFX_SOUND_RATE_MIN) ||"]],
    line: "sound rate low -1",
  },
  {
    guard: "gfxAddSound's highest rate",
    edits: [["rate > GFX_SOUND_RATE_MAX) {", "(!PICKED && rate > GFX_SOUND_RATE_MAX)) {"]],
    line: "sound rate high -1",
  },
  {
    guard: "gfxAddSound's two tests of the room left in the pool",
    edits: [
      [
        "    length > GFX_SOUND_SAMPLES_MAX - start\n",
        "    (!PICKED && length > GFX_SOUND_SAMPLES_MAX - start)\n",
      ],
      [
        "|| length > toI32(GFX_SOUND_POOL.length) - start) {",
        "|| (!PICKED && length > toI32(GFX_SOUND_POOL.length) - start)) {",
      ],
    ],
    line: "sound past total -1",
  },
  {
    guard: "gfxPlaySound's test for a sound it holds",
    edits: [
      [
        "if (id < 0 || id >= toI32(GFX_AUDIO[0])) {",
        "if (id < 0 || (!PICKED && id >= toI32(GFX_AUDIO[0]))) {",
      ],
    ],
    line: "play unknown -1 -1",
  },
  {
    guard: "gfxPlaySound's test for a free voice",
    edits: [
      [
        "    if (GFX_VOICE_TABLE[at + 5] === 0.0) {\n      GFX_VOICE_TABLE[at] =",
        "    if (PICKED || GFX_VOICE_TABLE[at + 5] === 0.0) {\n      GFX_VOICE_TABLE[at] =",
      ],
    ],
    line: "voices full -1",
  },
  {
    guard: "gfxStopSound's test for a busy voice",
    edits: [
      [
        "|| GFX_VOICE_TABLE[at + 5] === 0.0) {\n    return false",
        "|| (!PICKED && GFX_VOICE_TABLE[at + 5] === 0.0)) {\n    return false",
      ],
    ],
    line: "stop twice true false",
  },
  {
    guard: "gfxPlaySound's highest volume",
    edits: [["Math.min(volume, 1.0)", "Math.min(volume, PICKED ? 99.0 : 1.0)"]],
    line: "clamp 0 1 -1 1 0 0 2 0.25 1",
  },
  {
    guard: "gfxPlaySound's lowest volume",
    edits: [["volume > 0.0 ?", "volume > (PICKED ? -99.0 : 0.0) ?"]],
    line: "clamp 0 1 -1 1 0 0 2 0.25 1",
  },
  {
    guard: "gfxPlaySound's leftmost pan",
    edits: [["Math.max(pan, -1.0)", "Math.max(pan, PICKED ? -99.0 : -1.0)"]],
    line: "clamp 0 1 -1 1 0 0 2 0.25 1",
  },
  {
    guard: "gfxPlaySound's rightmost pan",
    edits: [["-1.0), 1.0) : 0.0", "-1.0), PICKED ? 99.0 : 1.0) : 0.0"]],
    line: "clamp 0 1 -1 1 0 0 2 0.25 1",
  },
  {
    guard: "gfxPlaySound's NaN pan",
    edits: [["pan === pan ?", "(PICKED || pan === pan) ?"]],
    line: "clamp 0 1 -1 1 0 0 2 0.25 1",
  },
]

const nativeMutants = (helpers) => {
  const { has, check, root, buildDir } = helpers
  const prefix = gfxPrefix(root)
  if (!has("clang") || prefix === null) {
    return
  }
  const from = path.join(buildDir, "gfx-audio-mutants")
  fs.rmSync(from, { recursive: true, force: true })
  fs.mkdirSync(from, { recursive: true })
  // The rules only: one frame of the run is enough to reach "ran".
  const main = PROGRAM.replaceAll('"nish/gfx/audio"', '"./audio"').replace(
    "app.frames = 120",
    "app.frames = 1"
  )
  fs.writeFileSync(path.join(from, "main.ts"), main)
  fs.copyFileSync(path.join(root, "std", "gfx", "audio.ts"), path.join(from, "audio.ts"))
  const kit = demoKit(helpers, "audio.js")
  const edits = NATIVE_MUTANTS.flatMap((m, i) =>
    m.edits.map(([was, to]) => [
      was,
      to.replaceAll("PICKED", `((getenv("NISH_GFX_MUTANT") ?? "") === "${i}")`),
    ])
  )
  const { exe, why } = kit.mutant(
    "audio",
    { from, program: "main.ts", target: "audio.ts", edits },
    { NISH_GFX_PREFIX: prefix }
  )
  const pick = (which) =>
    exe === null
      ? null
      : spawnSync(exe, [], {
          encoding: "utf8",
          timeout: 120000,
          env: { ...process.env, NISH_GFX_MUTANT: which, SDL_AUDIO_DRIVER: "dummy" },
        })
  const baseline = pick("none")
  const none = (baseline?.stdout ?? "").split("\n")
  const missing = NATIVE_LINES.filter(([, line]) => !none.includes(line)).map(([, line]) => line)
  check(
    "gfx audio: the audio mutant with no edit picked runs to 0 and prints every line",
    exe !== null && baseline?.status === 0 && missing.length === 0,
    exe === null ? why : `status ${baseline?.status}, missing: ${missing.join(" | ")}`
  )
  NATIVE_MUTANTS.forEach((m, i) => {
    const ran = pick(String(i))
    const lines = (ran?.stdout ?? "").split("\n")
    // A kill is a run that ends at 0 and reaches its run, so the line is
    // missing because the guard is gone, not because the program died.
    check(
      `gfx audio: a mutant that drops ${m.guard} loses "${m.line}"`,
      exe !== null && ran?.status === 0 && lines.some((l) => l.startsWith("ran ")) && !lines.includes(m.line),
      exe === null ? why : `status ${ran?.status}, got: ${lines.join(" | ")}`
    )
  })
  kit.done()
}

// A stubbed AudioContext that records what the page asked of it: the nodes
// it made, by kind and order (the first gain is the master), each connection
// as [from, to], and each buffer's samples. Its resume is counted but never
// runs it: a check sets `state` itself.
const stubContext = (log) =>
  class {
    constructor() {
      this.state = "suspended"
      this.destination = { name: "destination" }
      this.made = { gain: 0, panner: 0, source: 0 }
      log.contexts++
      log.context = this
    }
    resume() {
      log.resumes++
      return Promise.resolve()
    }
    close() {
      return Promise.resolve()
    }
    node(kind, fields) {
      const name = `${kind}${this.made[kind]++}`
      return {
        name,
        ...fields,
        connect(to) {
          log.edges.push([name, to?.name])
        },
      }
    }
    createGain() {
      const node = this.node("gain", { gain: { value: 1 } })
      log.gains.push(node)
      return node
    }
    createStereoPanner() {
      const node = this.node("panner", { pan: { value: 0 } })
      log.panners.push(node)
      return node
    }
    createBuffer(channels, length, rate) {
      if (log.refuse) {
        throw new Error("NotSupportedError")
      }
      const buffer = {
        channels,
        length,
        rate,
        samples: null,
        copyToChannel(data, channel) {
          buffer.samples = channel === 0 ? Array.from(data) : null
        },
      }
      log.buffers.push(buffer)
      return buffer
    }
    createBufferSource() {
      const node = this.node("source", {
        buffer: null,
        started: 0,
        stopped: 0,
        start() {
          node.started++
        },
        stop() {
          node.stopped++
        },
      })
      log.sources.push(node)
      return node
    }
  }

// The module's tables as the page's storage views hold them, with two
// sounds at 8000 Hz: sound 0, 1 s of 0.25 from sample 0, and sound 1, 2 s of
// 0.5 from sample 8000.
const tables = () => {
  const s = {
    GFX_AUDIO: new Float64Array(8),
    GFX_VOICE_TABLE: new Float64Array(16 * 8),
    GFX_SOUND_TABLE: new Float64Array(64 * 3),
    GFX_SOUND_POOL: new Float32Array(1048576),
  }
  s.GFX_SOUND_TABLE.set([0, 8000, 8000, 8000, 16000, 8000])
  s.GFX_SOUND_POOL.fill(0.25, 0, 8000)
  s.GFX_SOUND_POOL.fill(0.5, 8000, 24000)
  s.GFX_AUDIO[0] = 2
  s.GFX_AUDIO[1] = 24000
  return s
}

// What gfxPlaySound and gfxStopSound write, done on the page's tables.
const playOn = (s, voice, id, volume, pan) => {
  const at = voice * 8
  s.GFX_VOICE_TABLE[at] += 1
  s.GFX_VOICE_TABLE.set([id, volume, pan], at + 1)
  s.GFX_VOICE_TABLE[at + 5] = 1
}
const stopOn = (s, voice) => {
  const at = voice * 8
  s.GFX_VOICE_TABLE[at + 4] = s.GFX_VOICE_TABLE[at]
  s.GFX_VOICE_TABLE[at + 5] = 0
  s.GFX_AUDIO[7] += 1
}

// The page checks, under `create`, reported to `check`. Each check reads
// only what it names, so one that answers false leaves the rest to run.
const pageRun = (create, check) => {
  const log = {
    contexts: 0,
    resumes: 0,
    context: null,
    gains: [],
    panners: [],
    buffers: [],
    sources: [],
    edges: [],
    refuse: false,
  }
  const s = tables()
  let clock = 1000
  const audio = create({
    storage: () => s,
    // biome-ignore lint/style/useNamingConvention: createGfxAudio's own option, a constructor
    Context: stubContext(log),
    now: () => clock,
  })
  const counts = () => [...s.GFX_AUDIO.slice(3, 6)]
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const shown = () =>
    JSON.stringify({ counts: counts(), ...log, context: log.context?.state, buffers: log.buffers.length })

  playOn(s, 0, 0, 0.5, -0.25)
  audio.play()
  check(
    "gfx audio: a page play before the first gesture is counted, silent, and makes no context",
    same(counts(), [1, 0, 1]) && log.contexts === 0 && log.sources.length === 0,
    shown()
  )
  check(
    "gfx audio: a page play records every added sound as loaded",
    s.GFX_AUDIO[6] === 2,
    JSON.stringify([...s.GFX_AUDIO])
  )
  audio.unlock()
  playOn(s, 1, 1, 0.75, 0.5)
  audio.play()
  check(
    "gfx audio: a page play after the first gesture but before the context runs is counted, silent, and starts nothing",
    log.contexts === 1 &&
      log.resumes === 1 &&
      same(counts(), [2, 0, 2]) &&
      log.sources.length === 0 &&
      log.buffers.length === 0,
    shown()
  )
  if (log.context !== null) {
    log.context.state = "running"
  }
  playOn(s, 2, 1, 0.75, 0.5)
  audio.play()
  const first = log.sources[0]
  const buffer = log.buffers[0]
  check(
    "gfx audio: once the context runs, a page play starts its own sound's samples with its gain and pan through the master gain",
    same(counts(), [3, 0, 2]) &&
      log.sources.length === 1 &&
      first?.started === 1 &&
      first?.buffer === buffer &&
      buffer?.channels === 1 &&
      buffer?.length === 16000 &&
      buffer?.rate === 8000 &&
      buffer?.samples?.length === 16000 &&
      buffer.samples.every((v) => v === 0.5) &&
      log.gains[1]?.gain.value === 0.75 &&
      log.panners[0]?.pan.value === 0.5 &&
      same(log.edges, [
        ["gain0", "destination"],
        ["source0", "gain1"],
        ["gain1", "panner0"],
        ["panner0", "gain0"],
      ]),
    shown()
  )
  const master = log.gains[0]
  s.GFX_AUDIO[2] = 1
  playOn(s, 3, 0, 1, 0)
  audio.play()
  check(
    "gfx audio: a page play while muted is counted and silent, and the master gain is 0",
    same(counts(), [4, 0, 3]) && log.sources.length === 1 && master?.gain.value === 0,
    shown()
  )
  s.GFX_AUDIO[2] = 0
  stopOn(s, 2)
  audio.play()
  check(
    "gfx audio: a page stop is counted and stops its source, and unmuting sets the master gain to 1",
    same(counts(), [4, 1, 3]) && first?.stopped === 1 && master?.gain.value === 1,
    shown()
  )
  playOn(s, 2, 1, 1, 0)
  audio.play()
  const second = log.sources[1]
  check(
    "gfx audio: a page replay of a sound reuses the buffer made for it",
    same(counts(), [5, 1, 3]) &&
      second?.started === 1 &&
      log.buffers.length === 1 &&
      second?.buffer === buffer,
    shown()
  )
  playOn(s, 2, 0, 1, 0)
  audio.play()
  const third = log.sources[2]
  check(
    "gfx audio: a page play on a busy voice stops the source the voice played",
    same(counts(), [6, 1, 3]) && second?.stopped === 1 && third?.started === 1 && log.buffers.length === 2,
    shown()
  )
  stopOn(s, 2)
  playOn(s, 2, 0, 1, 0)
  stopOn(s, 2)
  audio.play()
  check(
    "gfx audio: a page play and stop of one voice in one turn starts nothing, silences what the voice played, and counts both stops",
    same(counts(), [6, 3, 3]) && log.sources.length === 3 && third?.stopped === 1,
    shown()
  )
  // Sound -1 and sound 2 with two sounds held, then sound 64 with the count
  // past the 64-row table.
  playOn(s, 4, -1, 1, 0)
  playOn(s, 5, 2, 1, 0)
  audio.play()
  s.GFX_AUDIO[0] = 65
  playOn(s, 6, 64, 1, 0)
  audio.play()
  s.GFX_AUDIO[0] = 2
  check(
    "gfx audio: a page play of sound -1, of a sound past the count, or of one past the sound table is counted, silent, and starts nothing",
    same(counts(), [9, 3, 6]) && log.sources.length === 3 && log.buffers.length === 2,
    shown()
  )
  // A third sound whose buffer the browser refuses to make.
  s.GFX_SOUND_TABLE.set([0, 4000, 8000], 6)
  s.GFX_AUDIO[0] = 3
  log.refuse = true
  playOn(s, 7, 2, 1, 0)
  audio.play()
  log.refuse = false
  s.GFX_AUDIO[0] = 2
  check(
    "gfx audio: a page play whose buffer the browser refuses is counted, silent, and starts nothing",
    same(counts(), [10, 3, 7]) && log.sources.length === 3,
    shown()
  )
  audio.unlock()
  check(
    "gfx audio: a page gesture after the context runs makes no new context and asks no resume",
    log.contexts === 1 && log.resumes === 1,
    shown()
  )
  // Voice 0's 1 s sound was played at 1000 ms: it ends at 2001.
  clock = 1999
  audio.play()
  const busyBefore = s.GFX_VOICE_TABLE[0 * 8 + 5]
  clock = 2002
  audio.play()
  check(
    "gfx audio: a page voice stays busy until its 1 s sound ends and is freed after",
    busyBefore === 1 && s.GFX_VOICE_TABLE[0 * 8 + 5] === 0,
    JSON.stringify({ busyBefore, after: s.GFX_VOICE_TABLE[5] })
  )
  playOn(s, 8, 1, 1, 0)
  audio.play()
  const sounding = log.sources[3]
  audio.close()
  audio.unlock()
  check(
    "gfx audio: closing the page audio stops every sounding source, and a later gesture makes a new context",
    sounding?.started === 1 && sounding.stopped === 1 && log.contexts === 2,
    shown()
  )
  audio.close()
}

// The page mutants: runtime/page-gfx-audio.mjs with one guard dropped, and the page
// check each must answer false.
const UNKNOWN_SOUNDS =
  "gfx audio: a page play of sound -1, of a sound past the count, or of one past the sound table is counted, silent, and starts nothing"
const CLOSED =
  "gfx audio: closing the page audio stops every sounding source, and a later gesture makes a new context"
const PAGE_MUTANTS = [
  {
    guard: "the page play's mute test",
    was: 'if (muted || context === null || context.state !== "running") {',
    to: 'if (context === null || context.state !== "running") {',
    fails: "gfx audio: a page play while muted is counted and silent, and the master gain is 0",
  },
  {
    guard: "the page play's test that the context runs",
    was: 'if (muted || context === null || context.state !== "running") {',
    to: "if (muted || context === null) {",
    fails:
      "gfx audio: a page play after the first gesture but before the context runs is counted, silent, and starts nothing",
  },
  {
    guard: "the page's master gain under mute",
    was: "master.gain.value = muted ? 0 : 1;",
    to: "master.gain.value = 1;",
    fails: "gfx audio: a page play while muted is counted and silent, and the master gain is 0",
  },
  {
    guard: "the page's count of silent plays",
    was: "audio[AUDIO_SILENT] += heard ? 0 : 1;",
    to: "audio[AUDIO_SILENT] += 0;",
    fails: "gfx audio: a page play before the first gesture is counted, silent, and makes no context",
  },
  {
    guard: "the page's buffer made once a sound",
    was: "if (buffers[id] !== undefined) {",
    to: "if (false) {",
    fails: "gfx audio: a page replay of a sound reuses the buffer made for it",
  },
  {
    guard: "the page play's test for a stereo panner",
    was: 'if (typeof context.createStereoPanner === "function") {',
    to: "if (false) {",
    fails:
      "gfx audio: once the context runs, a page play starts its own sound's samples with its gain and pan through the master gain",
  },
  {
    guard: "the page buffer's start in the pool",
    was: "buffer.copyToChannel(s.GFX_SOUND_POOL.subarray(start, start + length), 0);",
    to: "buffer.copyToChannel(s.GFX_SOUND_POOL.subarray(0, length), 0);",
    fails:
      "gfx audio: once the context runs, a page play starts its own sound's samples with its gain and pan through the master gain",
  },
  {
    guard: "the page play's stop of what its voice played",
    was: "const start = (s, voice, id, volume, pan, muted) => {\n    halt(voice);",
    to: "const start = (s, voice, id, volume, pan, muted) => {",
    fails: "gfx audio: a page play on a busy voice stops the source the voice played",
  },
  {
    guard: "the page voice's end time",
    was: "!(ends[voice] > now())",
    to: "true",
    fails: "gfx audio: a page voice stays busy until its 1 s sound ends and is freed after",
  },
  {
    guard: "the page's stop",
    was: "if (stopped && table[at + 7] !== seq) {",
    to: "if (false) {",
    fails: "gfx audio: a page stop is counted and stops its source, and unmuting sets the master gain to 1",
  },
  {
    guard: "the page's count of the stops asked",
    was: "audio[AUDIO_STOPS] += audio[AUDIO_ASKED];",
    to: "audio[AUDIO_STOPS] += 0;",
    fails: "gfx audio: a page stop is counted and stops its source, and unmuting sets the master gain to 1",
  },
  {
    guard: "the page's silencing of a voice played and stopped in one turn",
    was: "          table[at + 7] = seq;\n          halt(voice);\n",
    to: "          table[at + 7] = seq;\n",
    fails:
      "gfx audio: a page play and stop of one voice in one turn starts nothing, silences what the voice played, and counts both stops",
  },
  {
    guard: "the page's one context",
    was: "if (context === null) {",
    to: "if (true) {",
    fails: "gfx audio: a page gesture after the context runs makes no new context and asks no resume",
  },
  {
    guard: "the page's resume only of a context that is not running",
    was: 'if (context.state !== "running") {',
    to: "if (true) {",
    fails: "gfx audio: a page gesture after the context runs makes no new context and asks no resume",
  },
  {
    guard: "the page play's test for a negative sound id",
    was: "if (!(id >= 0 && id < s.GFX_AUDIO[AUDIO_SOUNDS] && at + 2 < s.GFX_SOUND_TABLE.length)) {",
    to: "if (!(id < s.GFX_AUDIO[AUDIO_SOUNDS] && at + 2 < s.GFX_SOUND_TABLE.length)) {",
    fails: UNKNOWN_SOUNDS,
  },
  {
    guard: "the page play's test against the sound count",
    was: "if (!(id >= 0 && id < s.GFX_AUDIO[AUDIO_SOUNDS] && at + 2 < s.GFX_SOUND_TABLE.length)) {",
    to: "if (!(id >= 0 && at + 2 < s.GFX_SOUND_TABLE.length)) {",
    fails: UNKNOWN_SOUNDS,
  },
  {
    guard: "the page play's test against the sound table's length",
    was: "if (!(id >= 0 && id < s.GFX_AUDIO[AUDIO_SOUNDS] && at + 2 < s.GFX_SOUND_TABLE.length)) {",
    to: "if (!(id >= 0 && id < s.GFX_AUDIO[AUDIO_SOUNDS])) {",
    fails: UNKNOWN_SOUNDS,
  },
  {
    guard: "the page play's test for a refused buffer",
    was: "if (buffer === null) {",
    to: "if (false) {",
    fails: "gfx audio: a page play whose buffer the browser refuses is counted, silent, and starts nothing",
  },
  {
    guard: "the page's record of the sounds loaded",
    was: "audio[AUDIO_LOADED] = audio[AUDIO_SOUNDS];",
    to: "",
    fails: "gfx audio: a page play records every added sound as loaded",
  },
  {
    guard: "the page close's stop of every voice",
    was: "    for (let voice = 0; voice < AUDIO_VOICES; voice++) {\n      halt(voice);\n    }\n    Promise.resolve(context?.close?.())",
    to: "    Promise.resolve(context?.close?.())",
    fails: CLOSED,
  },
  {
    guard: "the page close's drop of the context",
    was: "    context = null;\n    master = null;\n  };\n  return { unlock, play, close };",
    to: "  };\n  return { unlock, play, close };",
    fails: CLOSED,
  },
]

// The first-gesture wiring in startGfx: each site's `audio.unlock()`, and the
// resume count the gesture script reports for it.
const GESTURE_MUTANTS = [
  {
    site: "key",
    guard: "a key's unlock",
    was: '  on(canvas, "keydown", (e) => {\n    audio.unlock();\n',
    to: '  on(canvas, "keydown", (e) => {\n',
  },
  {
    site: "down",
    guard: "a pointer press's unlock",
    was: "    audio.unlock();\n    canvas.focus",
    to: "    canvas.focus",
  },
  {
    site: "up",
    guard: "a pointer release's unlock",
    was: "    audio.unlock();\n    input.pointerUp(e);",
    to: "    input.pointerUp(e);",
  },
  {
    site: "pad",
    guard: "a pad press's unlock",
    was: "if (input.anyPad() && padPressed()) {\n        audio.unlock();",
    to: "if (input.anyPad() && padPressed()) {\n        void 0;",
  },
]

const GESTURE_NAMES = {
  key: "a key press",
  down: "a pointer press",
  up: "a pointer release",
  pad: "a pad button pressed while the loop polls",
}

// startGfx over stand-ins, as tests/gfx/start-resize.mjs runs it, with an
// AudioContext that counts its resumes and never runs. It fires a keydown, a
// pointerdown and a pointerup at the canvas's own listeners, then connects a
// pad with a button down and runs the frames the loop asked for, and prints
// one JSON line: the resumes each gesture asked for. argv: the page module,
// then tests/gfx/checks/web.js.
const GESTURE_SCRIPT = `const [page, web] = process.argv.slice(2)
const { startGfx } = await import(page)
const { fakeDevice } = await import(web)
const EMPTY_WASM = new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0])
globalThis.fetch = async () => new Response(EMPTY_WASM, { headers: { "content-type": "application/wasm" } })
globalThis.devicePixelRatio = 1
let frames = []
globalThis.requestAnimationFrame = (f) => {
  frames.push(f)
  return frames.length
}
globalThis.cancelAnimationFrame = () => {}
globalThis.ResizeObserver = class {
  observe() {}
  disconnect() {}
}
let pads = []
Object.defineProperty(globalThis, "navigator", { value: { getGamepads: () => pads }, configurable: true })
let resumes = 0
class Context {
  constructor() {
    this.state = "suspended"
    this.destination = {}
  }
  resume() {
    resumes++
    return Promise.resolve()
  }
  close() {
    return Promise.resolve()
  }
  createGain() {
    return { gain: { value: 1 }, connect: () => undefined }
  }
}
const memory = new WebAssembly.Memory({ initial: 1 })
const field = (i) => ({ at: i * 64, length: 16 })
const layout = Object.fromEntries(
  ["GFX_APP", "GFX_INSTANCES", "GFX_RUNS", "GFX_FRAME", "GFX_TEXELS", "GFX_TEXTURES", "GFX_FRAMEBUFFER_WINDOW"].map(
    (n, i) => [n, field(i + 1)]
  )
)
layout.GFX_INPUT = { at: 1024, length: 226 }
// What has startGfx fetch the audio half, which owns the context.
layout.GFX_AUDIO = { at: 2048, length: 8 }
const game = {
  start: () => {},
  draw: () => {},
  memory,
  layout,
  views: () => ({
    storage: { GFX_APP: [60, 8, 2, 0, 0, 1, 0, 64, 40], GFX_RUNS: new Int32Array(16), GFX_FRAME: new Int32Array(16) },
  }),
}
const device = fakeDevice()
const gpu = { requestAdapter: async () => ({ requestDevice: async () => device }), getPreferredCanvasFormat: () => "rgba8unorm" }
const context = { configure: () => {}, getCurrentTexture: () => ({ createView: () => ({}) }) }
const listeners = new Map()
const canvas = {
  width: 64,
  height: 40,
  tabIndex: 0,
  style: { width: "", height: "" },
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 64, height: 40 }),
  getContext: () => context,
  setPointerCapture() {},
  releasePointerCapture() {},
  focus() {},
  addEventListener(type, f) {
    listeners.set(type, f)
  },
  removeEventListener() {},
}
const out = { failed: null }
const running = await startGfx(canvas, "http://page.test/main.wasm", {
  loader: { load: async () => game },
  gpu,
  // biome-ignore lint/style/useNamingConvention: startGfx's own option, a constructor
  AudioContext: Context,
  onError: (e) => {
    out.failed = String(e?.message ?? e)
  },
})
const event = (fields) => ({
  preventDefault() {},
  stopPropagation() {},
  pointerId: 1,
  pointerType: "mouse",
  button: 0,
  buttons: 1,
  clientX: 1,
  clientY: 1,
  key: "a",
  code: "KeyA",
  repeat: false,
  ...fields,
})
const fire = (type, fields) => {
  const before = resumes
  try {
    listeners.get(type)?.(event(fields))
  } catch {
    // The unlock comes first; what the input does after is not this script's.
  }
  return resumes - before
}
out.key = fire("keydown", {})
out.down = fire("pointerdown", {})
out.up = fire("pointerup", { buttons: 0 })
pads = [{ connected: true, index: 0, mapping: "standard", buttons: [{ pressed: true, value: 1 }], axes: [0, 0, 0, 0] }]
const before = resumes
running.request?.()
for (let i = 0; i < 4 && frames.length > 0; i++) {
  const now = frames
  frames = []
  for (const f of now) {
    try {
      f(1000 + i * 16)
    } catch {
      // A frame's own failure goes to onError.
    }
  }
}
out.pad = resumes - before
running.stop?.()
console.log(JSON.stringify(out))
`

const RUNTIME = path.join(import.meta.dirname, "..", "..", "..", "runtime")

/** A page file's import of a sibling, static or on demand. */
const SIBLING = /(from |import\()"\.\/(page[\w-]*\.mjs)"/g

/** The text of runtime/`source` with `edits` applied, or why one could not be. */
const edit = (edits, source) => {
  let text = fs.readFileSync(path.join(RUNTIME, source), "utf8")
  for (const [was, to] of edits) {
    if (text.split(was).length !== 2) {
      return { text: null, why: `${JSON.stringify(was)} is not in ${source} exactly once` }
    }
    text = text.replace(was, () => to)
  }
  return { text, why: "" }
}

/**
 * The text of runtime/`source` with `edits` applied and its sibling imports
 * made absolute, so it loads from anywhere; or why it could not be. An edit
 * names the file's own text, imports included.
 */
export const pageText = (edits, source = "page-gfx.mjs") => {
  const { text, why } = edit(edits, source)
  if (text === null) {
    return { text, why }
  }
  const linked = text.replace(
    SIBLING,
    (_, lead, file) => `${lead}${JSON.stringify(pathToFileURL(path.join(RUNTIME, file)).href)}`
  )
  return { text: linked, why: "" }
}

/** `pageText` written to `dir` as `name`.mjs; the file, or why it could not be. */
export const writePage = (dir, name, edits, source) => {
  const { text, why } = pageText(edits, source)
  if (text === null) {
    return { file: null, why }
  }
  const file = path.join(dir, `${name}.mjs`)
  fs.writeFileSync(file, text)
  return { file, why: "" }
}

/**
 * Every page file copied to `dir`/`name`, with `edits` applied to `source`:
 * the page-gfx.mjs there, or why it could not be. The copies import each
 * other, so an edit to one file reaches what another reads from it.
 */
export const writePages = (dir, name, edits, source = "page-gfx.mjs") => {
  const at = path.join(dir, name)
  fs.mkdirSync(at, { recursive: true })
  for (const file of fs.readdirSync(RUNTIME).filter((f) => /^page[\w-]*\.mjs$/.test(f))) {
    fs.copyFileSync(path.join(RUNTIME, file), path.join(at, file))
  }
  const { text, why } = edit(edits, source)
  if (text === null) {
    return { file: null, why }
  }
  fs.writeFileSync(path.join(at, source), text)
  return { file: path.join(at, "page-gfx.mjs"), why: "" }
}

// The page run in a process of its own over the module at argv[2]: one JSON
// line, each check's answer by name, or what threw.
const pageScript = () => `const { createGfxAudio } = await import(process.argv[2])
const stubContext = ${stubContext.toString()}
const tables = ${tables.toString()}
const playOn = ${playOn.toString()}
const stopOn = ${stopOn.toString()}
const pageRun = ${pageRun.toString()}
const got = {}
try {
  pageRun(createGfxAudio, (name, ok) => {
    got[name] = ok
  })
} catch (e) {
  got.threw = String(e)
}
console.log(JSON.stringify(got))
`

/** The JSON line `script` printed run over `args`, or null with why. */
export const runScript = (script, args) => {
  const ran = spawnSync(process.execPath, [script, ...args], { encoding: "utf8", timeout: 60000 })
  try {
    return { got: JSON.parse(ran.stdout.trim().split("\n").at(-1)), why: "" }
  } catch {
    return { got: null, why: `status ${ran.status}: ${ran.stdout}${ran.stderr}` }
  }
}

const pageChecks = ({ check, buildDir }) => {
  pageRun(createGfxAudio, check)
  const dir = path.join(buildDir, "gfx-audio-page")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const script = path.join(dir, "page-run.mjs")
  fs.writeFileSync(script, pageScript())
  const base = writePage(dir, "page-none", [], "page-gfx-audio.mjs")
  const baseline = base.file === null ? { got: null, why: base.why } : runScript(script, [base.file])
  const names = Object.keys(baseline.got ?? {})
  check(
    "gfx audio: the page run over an unedited copy of page-gfx-audio.mjs, in a process of its own, answers every check true",
    baseline.got !== null && names.length === 14 && names.every((n) => baseline.got[n] === true),
    baseline.got === null ? baseline.why : JSON.stringify(baseline.got)
  )
  PAGE_MUTANTS.forEach((m, i) => {
    const page = writePage(dir, `page-${i}`, [[m.was, m.to]], "page-gfx-audio.mjs")
    const { got, why } = page.file === null ? { got: null, why: page.why } : runScript(script, [page.file])
    // A kill is the named check answering false, not a throw or a missing answer.
    check(
      `gfx audio: a page mutant that drops ${m.guard} fails "${m.fails.replace("gfx audio: ", "")}"`,
      got !== null && got[m.fails] === false,
      got === null ? why : JSON.stringify(got)
    )
  })
}

const gestureChecks = ({ check, buildDir }) => {
  const dir = path.join(buildDir, "gfx-audio-gesture")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const script = path.join(dir, "gesture.mjs")
  fs.writeFileSync(script, GESTURE_SCRIPT)
  const web = pathToFileURL(path.join(import.meta.dirname, "web.js")).href
  const run = (name, edits) => {
    const page = writePage(dir, name, edits)
    return page.file === null
      ? { got: null, why: page.why }
      : runScript(script, [pathToFileURL(page.file).href, web])
  }
  const base = run("page-none", [])
  for (const [site, what] of Object.entries(GESTURE_NAMES)) {
    check(
      `gfx audio: on the page, ${what} resumes the audio context`,
      base.got !== null && base.got[site] === 1,
      base.got === null ? base.why : JSON.stringify(base.got)
    )
  }
  GESTURE_MUTANTS.forEach((m, i) => {
    const { got, why } = run(`page-${i}`, [[m.was, m.to]])
    // A kill is this site's gesture resuming nothing while the run reaches it.
    check(
      `gfx audio: a page mutant that drops ${m.guard} leaves ${GESTURE_NAMES[m.site]} resuming nothing`,
      got !== null && got[m.site] === 0,
      got === null ? why : JSON.stringify(got)
    )
  })
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  nativeChecks(helpers)
  nativeMutants(helpers)
  pageChecks(helpers)
  gestureChecks(helpers)
}
