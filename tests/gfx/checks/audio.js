// WP101 S3's checks: nish/gfx/audio's game sound. The native side runs
// PROGRAM, which this file writes and builds, and checks its lines one rule
// at a time: gfxAddSound's caps (no samples, a rate out of range, a sound
// past the pool, a 65th sound), gfxPlaySound's clamps, a full voice table
// and an unknown sound answering GFX_NO_VOICE, and gfxStopSound's refusals.
// Then an offscreen runApp whose step hook plays, stops, mutes and replays
// over a few turns, and the counts nish-gfx.c's SDL audio reached: under
// SDL's dummy driver every unmuted play is heard, and under a driver that
// does not exist none is. The page side drives runtime/page-gfx.mjs's
// createGfxAudio over a stubbed AudioContext and clock: the same plays
// started with their gain and pan, silent before the first gesture and while
// muted, a stop reaching its source, and a voice freed when its sound ends.
// Each guard has a mutant that drops it: NATIVE_MUTANTS relinks PROGRAM
// against one edited copy of std/gfx/audio.ts, the edit picked at run time,
// and checks it loses its line; PAGE_MUTANTS loads an edited page-gfx.mjs
// and checks it fails its page check. docs/security/gfx.md cites each check
// by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"
import { createGfxAudio } from "../../../runtime/page-gfx.mjs"
import { demoKit } from "../demo-kit.js"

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
  } else if (phase === 1.0 && gfxSoundsStopped() >= 2) {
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
  } else if (phase === 4.0 && gfxSoundsStopped() >= 18) {
    STATE[5] = toF64(gfxPlaySound(0, 0.5, 0.0))
    STATE[0] = 5.0
  } else if (phase === 5.0 && gfxSoundsPlayed() >= 19) {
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
  console.log(\`clamp \${first} \${GFX_VOICE_TABLE[2]} \${GFX_VOICE_TABLE[3]} \${second} \${GFX_VOICE_TABLE[10]} \${GFX_VOICE_TABLE[11]}\`)
  for (let v: i32 = 2; v < 16; v++) {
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
  app.frames = 40
  app.fakeFrameMs = 1000.0 / 60.0
  app.step = step
  const status = runApp(app)
  console.log(\`ran \${status}\`)
  if (status === GFX_EXIT_NO_ADAPTER) {
    return 0
  }
  console.log(\`phase \${STATE[0]}\`)
  console.log(\`replay \${STATE[1]} muted play \${STATE[2]} \${STATE[3]} stops all \${STATE[4]} after \${STATE[5]}\`)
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
    "gfxPlaySound holds a volume of 2 to 1 and a pan of -5 to -1, a volume of -1 to 0 and a NaN pan to the middle",
    "clamp 0 1 -1 1 0 0",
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
]

const nativeChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang")) {
    skip("gfx: clang is not on PATH, so nish/gfx/audio is not checked natively")
    return
  }
  const dir = path.join(buildDir, "gfx-audio")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const file = path.join(dir, "audio.ts")
  fs.writeFileSync(file, PROGRAM)
  const exe = path.join(dir, "audio")
  const linked = spawnSync(nish, [file, "--allow-panics", "--link", exe], { cwd: root, encoding: "utf8" })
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
    "gfx audio: under the dummy driver, 19 plays and 18 stops reach SDL and only the muted play is silent",
    lines.includes("plays 19 stops 18 silent 1"),
    `got: ${lines.join(" | ")}`
  )
  check(
    "gfx audio: with no audio device, the same 19 plays and 18 stops are counted and all 19 are silent",
    noneLines.includes("plays 19 stops 18 silent 19"),
    `got: ${noneLines.join(" | ")}`
  )
}

// One mutant of std/gfx/audio.ts whose edits each act only when
// NISH_GFX_MUTANT names its index, so one link covers every guard. Three
// guards have none: gfxAddSound's room left in the pool and its count of
// sounds, and gfxStopSound's voice range, each backed by the table bound
// after it, so dropping one changes no answer.
const NATIVE_MUTANTS = [
  {
    guard: "gfxAddSound's test for no samples",
    was: "    length < 1 ||\n",
    to: "    (!PICKED && length < 1) ||\n",
    line: "sound empty -1",
  },
  {
    guard: "gfxAddSound's lowest rate",
    was: "    rate < GFX_SOUND_RATE_MIN ||\n",
    to: "    (!PICKED && rate < GFX_SOUND_RATE_MIN) ||\n",
    line: "sound rate low -1",
  },
  {
    guard: "gfxAddSound's highest rate",
    was: "    rate > GFX_SOUND_RATE_MAX\n",
    to: "    (!PICKED && rate > GFX_SOUND_RATE_MAX)\n",
    line: "sound rate high -1",
  },
  {
    guard: "gfxPlaySound's test for a sound it holds",
    was: "if (id < 0 || id >= toI32(GFX_AUDIO[0])) {",
    to: "if (id < 0 || (!PICKED && id >= toI32(GFX_AUDIO[0]))) {",
    line: "play unknown -1 -1",
  },
  {
    guard: "gfxPlaySound's test for a free voice",
    was: "    if (GFX_VOICE_TABLE[at + 5] === 0.0) {\n      GFX_VOICE_TABLE[at] =",
    to: "    if (PICKED || GFX_VOICE_TABLE[at + 5] === 0.0) {\n      GFX_VOICE_TABLE[at] =",
    line: "voices full -1",
  },
  {
    guard: "gfxStopSound's test for a busy voice",
    was: "|| GFX_VOICE_TABLE[at + 5] === 0.0) {\n    return false",
    to: "|| (!PICKED && GFX_VOICE_TABLE[at + 5] === 0.0)) {\n    return false",
    line: "stop twice true false",
  },
]

const nativeMutants = (helpers) => {
  const { has, check, root, buildDir } = helpers
  if (!has("clang")) {
    return
  }
  const from = path.join(buildDir, "gfx-audio-mutants")
  fs.rmSync(from, { recursive: true, force: true })
  fs.mkdirSync(from, { recursive: true })
  fs.writeFileSync(path.join(from, "main.ts"), PROGRAM.replaceAll('"nish/gfx/audio"', '"./audio"'))
  fs.copyFileSync(path.join(root, "std", "gfx", "audio.ts"), path.join(from, "audio.ts"))
  const kit = demoKit(helpers, "audio.js")
  const edits = NATIVE_MUTANTS.map((m, i) => [
    m.was,
    m.to.replaceAll("PICKED", `((getenv("NISH_GFX_MUTANT") ?? "") === "${i}")`),
  ])
  const { exe, why } = kit.mutant("audio", { from, program: "main.ts", target: "audio.ts", edits })
  const pick = (which) =>
    exe === null
      ? null
      : spawnSync(exe, [], {
          encoding: "utf8",
          timeout: 120000,
          env: { ...process.env, NISH_GFX_MUTANT: which, SDL_AUDIO_DRIVER: "dummy" },
        })
  const none = (pick("none")?.stdout ?? "").split("\n")
  const missing = NATIVE_LINES.filter(([, line]) => !none.includes(line)).map(([, line]) => line)
  check(
    "gfx audio: the audio mutant with no edit picked prints every line",
    exe !== null && missing.length === 0,
    exe === null ? why : `missing: ${missing.join(" | ")}`
  )
  NATIVE_MUTANTS.forEach((m, i) => {
    const lines = (pick(String(i))?.stdout ?? "").split("\n")
    check(
      `gfx audio: a mutant that drops ${m.guard} loses "${m.line}"`,
      exe !== null && lines.length > 1 && !lines.includes(m.line),
      exe === null ? why : `got: ${lines.join(" | ")}`
    )
  })
  kit.done()
}

// A stubbed AudioContext that records what the page asked of it.
const stubContext = (log) =>
  class {
    constructor() {
      this.state = "suspended"
      this.destination = { name: "destination" }
      log.contexts++
    }
    resume() {
      this.state = "running"
      return Promise.resolve()
    }
    close() {
      return Promise.resolve()
    }
    createGain() {
      const node = { gain: { value: 1 }, connect: () => undefined }
      log.gains.push(node)
      return node
    }
    createStereoPanner() {
      const node = { pan: { value: 0 }, connect: () => undefined }
      log.panners.push(node)
      return node
    }
    createBuffer(channels, length, rate) {
      log.buffers.push({ channels, length, rate })
      return { copyToChannel: () => undefined }
    }
    createBufferSource() {
      const node = {
        buffer: null,
        started: 0,
        stopped: 0,
        connect: () => undefined,
        start() {
          this.started++
        },
        stop() {
          this.stopped++
        },
      }
      log.sources.push(node)
      return node
    }
  }

// The module's tables as the page's storage views hold them, with two
// sounds: 1 s and 2 s at 8000 Hz.
const tables = () => {
  const s = {
    GFX_AUDIO: new Float64Array(8),
    GFX_VOICE_TABLE: new Float64Array(16 * 8),
    GFX_SOUND_TABLE: new Float64Array(64 * 3),
    GFX_SOUND_POOL: new Float32Array(1048576),
  }
  s.GFX_SOUND_TABLE.set([0, 8000, 8000, 8000, 16000, 8000])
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
}

// The page checks, under `create`, reported to `check`.
const pageRun = (create, check) => {
  const log = { contexts: 0, gains: [], panners: [], buffers: [], sources: [] }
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

  playOn(s, 0, 0, 0.5, -0.25)
  audio.play()
  check(
    "gfx audio: a page play before the first gesture is counted, silent, and makes no context",
    same(counts(), [1, 0, 1]) && log.contexts === 0 && log.sources.length === 0,
    JSON.stringify({ counts: counts(), log })
  )
  audio.unlock()
  playOn(s, 1, 1, 0.75, 0.5)
  audio.play()
  const source = log.sources[0]
  check(
    "gfx audio: after the first gesture, a page play starts its sound's buffer with its gain and pan",
    log.contexts === 1 &&
      same(counts(), [2, 0, 1]) &&
      log.sources.length === 1 &&
      source.started === 1 &&
      same(log.buffers, [{ channels: 1, length: 16000, rate: 8000 }]) &&
      log.gains.some((g) => g.gain.value === 0.75) &&
      log.panners.some((p) => p.pan.value === 0.5),
    JSON.stringify({ counts: counts(), log })
  )
  const master = log.gains[0]
  s.GFX_AUDIO[2] = 1
  playOn(s, 2, 0, 1, 0)
  audio.play()
  check(
    "gfx audio: a page play while muted is counted and silent, and the master gain is 0",
    same(counts(), [3, 0, 2]) && log.sources.length === 1 && master.gain.value === 0,
    JSON.stringify({ counts: counts(), master: master.gain.value })
  )
  s.GFX_AUDIO[2] = 0
  stopOn(s, 1)
  audio.play()
  check(
    "gfx audio: a page stop is counted and stops its source, and unmuting sets the master gain to 1",
    same(counts(), [3, 1, 2]) && source.stopped === 1 && master.gain.value === 1,
    JSON.stringify({ counts: counts(), stopped: source.stopped, master: master.gain.value })
  )
  playOn(s, 1, 0, 1, 0)
  audio.play()
  const replayed = log.sources[1]
  stopOn(s, 1)
  playOn(s, 1, 0, 1, 0)
  stopOn(s, 1)
  audio.play()
  check(
    "gfx audio: a page play and stop of one voice in one turn starts nothing and silences what the voice played",
    same(counts(), [4, 1, 2]) && log.sources.length === 2 && replayed?.stopped === 1,
    JSON.stringify({ counts: counts(), sources: log.sources.length, stopped: replayed?.stopped })
  )
  clock += 999
  audio.play()
  const busyBefore = s.GFX_VOICE_TABLE[0 * 8 + 5]
  clock += 3
  audio.play()
  check(
    "gfx audio: a page voice stays busy until its 1 s sound ends and is freed after",
    busyBefore === 1 && s.GFX_VOICE_TABLE[0 * 8 + 5] === 0,
    JSON.stringify({ busyBefore, after: s.GFX_VOICE_TABLE[5] })
  )
  audio.close()
}

// The page mutants: runtime/page-gfx.mjs with one guard dropped, loaded as a
// data: module whose import of page.mjs is made absolute, and the page check
// each must fail.
const PAGE_MUTANTS = [
  {
    guard: "the page play's mute test",
    was: 'if (muted || context === null || context.state !== "running") {',
    to: 'if (context === null || context.state !== "running") {',
    fails: "gfx audio: a page play while muted is counted and silent, and the master gain is 0",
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
    guard: "the page's silencing of a voice played and stopped in one turn",
    was: "          table[at + 7] = seq;\n          halt(voice);\n",
    to: "          table[at + 7] = seq;\n",
    fails:
      "gfx audio: a page play and stop of one voice in one turn starts nothing and silences what the voice played",
  },
]

const PAGE_FILE = path.join(import.meta.dirname, "..", "..", "..", "runtime", "page-gfx.mjs")
const PAGE_IMPORT = 'import { ringOver } from "./page.mjs";'

// Each page mutant's createGfxAudio, or why it could not be made.
const pageMutants = await Promise.all(
  PAGE_MUTANTS.map(async (m) => {
    const text = fs.readFileSync(PAGE_FILE, "utf8")
    if (text.split(m.was).length !== 2 || text.split(PAGE_IMPORT).length !== 2) {
      return { ...m, create: null, why: `${JSON.stringify(m.was)} is not in page-gfx.mjs exactly once` }
    }
    const absolute = pathToFileURL(path.join(path.dirname(PAGE_FILE), "page.mjs")).href
    const mutated = text
      .replace(PAGE_IMPORT, () => `import { ringOver } from ${JSON.stringify(absolute)};`)
      .replace(m.was, () => m.to)
    try {
      const mod = await import(`data:text/javascript,${encodeURIComponent(mutated)}`)
      return { ...m, create: mod.createGfxAudio, why: "" }
    } catch (e) {
      return { ...m, create: null, why: String(e) }
    }
  })
)

const pageChecks = ({ check }) => {
  pageRun(createGfxAudio, check)
  for (const m of pageMutants) {
    const got = new Map()
    if (m.create !== null) {
      try {
        pageRun(m.create, (name, ok) => got.set(name, ok))
      } catch (e) {
        got.set(m.fails, `threw ${e}`)
      }
    }
    check(
      `gfx audio: a page mutant that drops ${m.guard} fails "${m.fails.replace("gfx audio: ", "")}"`,
      m.create !== null && got.has(m.fails) && got.get(m.fails) !== true,
      m.create === null ? m.why : `that check answered ${got.get(m.fails)}`
    )
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  nativeChecks(helpers)
  nativeMutants(helpers)
  pageChecks(helpers)
}
