// WP101 S3's and WP111 S10's checks: nish/gfx/audio's game sound. The native side runs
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
//
// WP111 S10 adds the clamps of gfxPlaySoundWith's rate and cutoff and of
// gfxMasterVolume to PROGRAM. MIX_PROGRAM plays tones through SDL's dummy
// driver one phase at a time and reads the highest sample the shim's limit
// wrote: a low-passed high tone all but gone, the master volume, the limit's
// straight part and its bend, a mute, and 24 voices at full volume below 0.99.
// The page's side is checked twice: over the stubs, for the nodes 1000 plays
// make and the values they are set to, and in headless Chromium, where
// tests/gfx/audio-page.mjs renders the page's own graph and reads the tones
// back. No mutant edits the shim, which the suite builds once.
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
  GFX_AUDIO,
  GFX_SOUND_POOL,
  GFX_VOICE_TABLE,
  gfxAddSound,
  gfxAddSound32,
  gfxMasterVolume,
  gfxMute,
  gfxMuted,
  gfxPlaySound,
  gfxPlaySoundWith,
  gfxSoundsPlayed,
  gfxSoundsSilent,
  gfxSoundsStopped,
  gfxStopSound,
} from "nish/gfx/audio"
import { SYNTH_SQUARE, synthSilence, synthTone } from "nish/synth"

// The step hook's phase, then the voices and flags it read on the way.
const STATE = new Float64Array(8)

/** The pool's sample \`i\` after \`from\`, or 9 outside it. */
const pooled = (from: i32, i: i32): f64 =>
  from >= 0 && from < 1048000 && i >= 0 && i < 16 ? toF64(GFX_SOUND_POOL[from + i]) : 9.0

/** The frame: nothing is drawn but the clear. */
const blank = (alpha: f64): void => {}

/** One step of the run: each phase waits for the counts the last one's turn reached. */
const step = (): void => {
  const phase: f64 = STATE[0]
  if (phase === 0.0 && gfxSoundsPlayed() >= 24) {
    gfxStopSound(3)
    gfxStopSound(5)
    STATE[0] = 1.0
  } else if (phase === 1.0 && gfxSoundsStopped() >= 3) {
    STATE[1] = toF64(gfxPlaySound(0, 0.5, 0.0))
    STATE[0] = 2.0
  } else if (phase === 2.0 && gfxSoundsPlayed() >= 25) {
    gfxMute(true)
    STATE[2] = toF64(gfxPlaySound(0, 0.5, 0.0))
    STATE[3] = gfxMuted() ? 1.0 : 0.0
    STATE[0] = 3.0
  } else if (phase === 3.0 && gfxSoundsPlayed() >= 26) {
    gfxMute(false)
    let stopped: f64 = 0.0
    for (let v: i32 = 0; v < 24; v++) {
      stopped = gfxStopSound(v) ? stopped + 1.0 : stopped
    }
    STATE[4] = stopped
    STATE[0] = 4.0
  } else if (phase === 4.0 && gfxSoundsStopped() >= 27) {
    // Sound 1 is one sample: its voice frees itself a turn or two later.
    STATE[5] = toF64(gfxPlaySound(1, 0.5, 0.0))
    STATE[0] = 5.0
  } else if (phase === 5.0 && gfxSoundsPlayed() >= 27 && GFX_VOICE_TABLE[5] === 0.0) {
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
  const past32 = new Float32Array(968577)
  const one32 = new Float32Array(1)
  console.log(\`sound32 refused \${gfxAddSound32([], 8000)} \${gfxAddSound32(one32, 7999)} \${gfxAddSound32(one32, 96001)} \${gfxAddSound32(past32, 8000)}\`)
  let last: i32 = 0
  for (let i: i32 = 0; i < 61; i++) {
    last = gfxAddSound(one, 8000)
  }
  // The same six samples both ways, one after the other in the pool: too
  // loud, too low, not a number, and three kept as they are.
  const wide: f64[] = [0.1, -2.0, 3.0, 0.0 / 0.0, -0.7, 1.0]
  const narrow = new Float32Array(6)
  for (let i: i32 = 0; i < 6; i++) {
    narrow[i] = toF32(wide[i])
  }
  const from: i32 = toI32(GFX_AUDIO[1])
  gfxAddSound(wide, 8000)
  last = gfxAddSound32(narrow, 8000)
  let same: f64 = 0.0
  for (let i: i32 = 0; i < 6; i++) {
    same = pooled(from, i) === pooled(from, 6 + i) ? same + 1.0 : same
  }
  console.log(\`sound32 same \${same} of 6\`)
  console.log(\`sound32 held \${pooled(from, 7)} \${pooled(from, 8)} \${pooled(from, 9)}\`)
  console.log(\`sound last \${last} over count \${gfxAddSound(one, 8000)} \${gfxAddSound32(one32, 8000)}\`)
  console.log(\`play unknown \${gfxPlaySound(99, 0.5, 0.0)} \${gfxPlaySound(-1, 0.5, 0.0)}\`)
  const first = gfxPlaySound(0, 2.0, -5.0)
  const second = gfxPlaySound(0, -1.0, 0.0 / 0.0)
  const third = gfxPlaySound(0, 0.25, 5.0)
  console.log(\`clamp \${first} \${GFX_VOICE_TABLE[2]} \${GFX_VOICE_TABLE[3]} \${second} \${GFX_VOICE_TABLE[12]} \${GFX_VOICE_TABLE[13]} \${third} \${GFX_VOICE_TABLE[22]} \${GFX_VOICE_TABLE[23]}\`)
  const nan: f64 = 0.0 / 0.0
  gfxPlaySoundWith(0, 0.5, 0.0, 9.0, 5.0)
  gfxPlaySoundWith(0, 0.5, 0.0, 0.1, 99999.0)
  gfxPlaySoundWith(0, 0.5, 0.0, nan, nan)
  gfxPlaySoundWith(0, 0.5, 0.0, 1.5, 800.0)
  console.log(\`plain \${GFX_VOICE_TABLE[28]} \${GFX_VOICE_TABLE[29]}\`)
  console.log(\`high low \${GFX_VOICE_TABLE[38]} \${GFX_VOICE_TABLE[39]}\`)
  console.log(\`low high \${GFX_VOICE_TABLE[48]} \${GFX_VOICE_TABLE[49]}\`)
  console.log(\`not numbers \${GFX_VOICE_TABLE[58]} \${GFX_VOICE_TABLE[59]}\`)
  console.log(\`kept \${GFX_VOICE_TABLE[68]} \${GFX_VOICE_TABLE[69]}\`)
  gfxMasterVolume(0.75)
  const kept: f64 = GFX_AUDIO[8]
  gfxMasterVolume(-1.0)
  const under: f64 = GFX_AUDIO[8]
  gfxMasterVolume(nan)
  const none: f64 = GFX_AUDIO[8]
  gfxMasterVolume(5.0)
  console.log(\`master \${kept} \${under} \${none} \${GFX_AUDIO[8]}\`)
  for (let v: i32 = 7; v < 24; v++) {
    gfxPlaySound(0, 0.5, 0.0)
  }
  console.log(\`voices full \${gfxPlaySound(0, 0.5, 0.0)}\`)
  console.log(\`stop refused \${gfxStopSound(24)} \${gfxStopSound(-1)}\`)
  const once = gfxStopSound(23)
  console.log(\`stop twice \${once} \${gfxStopSound(23)}\`)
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
  [
    "gfxAddSound gives 64 sounds, and refuses the 65th as gfxAddSound32 does",
    "sound last 63 over count -1 -1",
  ],
  [
    "gfxAddSound32 refuses what gfxAddSound does: no samples, a rate out of range and a sound past the pool",
    "sound32 refused -1 -1 -1 -1",
  ],
  ["gfxAddSound32 stores the samples gfxAddSound does", "sound32 same 6 of 6"],
  ["gfxAddSound32 holds -2 to -1 and 3 to 1, and takes NaN as 0", "sound32 held -1 1 0"],
  ["gfxPlaySound answers GFX_NO_VOICE for a sound id past the last and for -1", "play unknown -1 -1"],
  [
    "gfxPlaySound holds a volume of 2 to 1 and a pan of -5 to -1, a volume of -1 to 0 and a NaN pan to the middle, and a pan of 5 to 1 while keeping a volume of 0.25",
    "clamp 0 1 -1 1 0 0 2 0.25 1",
  ],
  ["gfxPlaySound answers GFX_NO_VOICE with all 24 voices busy", "voices full -1"],
  ["gfxStopSound refuses voice 24 and voice -1", "stop refused false false"],
  ["gfxStopSound frees a busy voice once and refuses it free", "stop twice true false"],
  ["gfxPlaySound gives the voice a stop freed", "reuse 23"],
  ["gfxPlaySound plays at rate 1 with no filter", "plain 1 20000"],
  ["gfxPlaySoundWith holds a rate of 9 to 4 and a cutoff of 5 Hz to 20", "high low 4 20"],
  ["gfxPlaySoundWith holds a rate of 0.1 to 0.25 and a cutoff of 99999 Hz to 20000", "low high 0.25 20000"],
  ["gfxPlaySoundWith takes a NaN rate as 1 and a NaN cutoff as no filter", "not numbers 1 20000"],
  ["gfxPlaySoundWith keeps a rate of 1.5 and a cutoff of 800 Hz", "kept 1.5 800"],
  ["gfxMasterVolume keeps 0.75, takes -1 and NaN as 0 and holds 5 to 1", "master 0.25 1 1 0"],
]

// The run's lines: the same under any driver but the heard count.
const RUN_LINES = [
  ["the step hook reaches its last phase", "phase 6"],
  [
    "a stop frees voices 3 and 5 for the next plays, a muted play still takes a voice, and stopping all 24 counts 24",
    "replay 3 muted play 5 1 stops all 24 after 0",
  ],
  ["a voice whose one-sample sound has ended is free again with no stop", "freed 1"],
]

// What the SDL mix comes to, one tone at a time. Each step blocks for its
// slice, as SDL's audio thread keeps real time and an offscreen run does not.
// The peak nishgfx_audio_peak answers only rises, so the tones run from the
// quietest to the loudest.
const MIX_PROGRAM = `// tests/gfx/checks/audio.js writes and runs this program.
import { App, runApp, stopApp } from "nish/gfx"
import {
  GFX_VOICES,
  GFX_VOICE_TABLE,
  gfxAddSound,
  gfxMasterVolume,
  gfxMute,
  gfxPlaySoundWith,
  gfxSoundsPlayed,
  gfxSoundsSilent,
  gfxSoundsStopped,
  gfxStopSound,
} from "nish/gfx/audio"
import { synthSilence } from "nish/synth"

declare function nishgfx_audio_peak(): f64

// The phase, where in it the run is, two clock readings, and the plays and
// stops the runner is to reach before the phase moves on.
const STATE = new Float64Array(6)

/** Two seconds of a full-height sine at hz, silent for the first from seconds. */
const sine = (hz: f64, rate: i32, from: f64): f64[] => {
  const out = synthSilence(2.0, rate)
  for (let i: i32 = 0; i < toI32(out.length); i++) {
    const at: f64 = toF64(i) / toF64(rate) - from
    out[i] = at > 0.0 ? Math.sin(2.0 * Math.PI * hz * at) : 0.0
  }
  return out
}

const blank = (alpha: f64): void => {}

/** Milliseconds since some moment before the run. */
const clock = (): f64 => toF64(monotonicNanos()) / 1000000.0

const wait = (ms: f64): void => {
  const until: f64 = clock() + ms
  while (clock() < until) {
  }
}

const addSounds = (): void => {
  gfxAddSound(sine(6000.0, 48000, 0.0), 48000)
  gfxAddSound(sine(100.0, 48000, 0.0), 48000)
  // A second of silence, then a tone: at rate 4 it is heard in a quarter of one.
  gfxAddSound(sine(100.0, 8000, 1.0), 8000)
  gfxAddSound(synthSilence(0.1, 8000), 8000)
  gfxAddSound(synthSilence(0.1, 96000), 96000)
}

/** Starts the phase's tone. */
const play = (phase: f64): void => {
  gfxMute(false)
  gfxMasterVolume(phase === 0.0 ? 0.0 : phase === 4.0 ? 0.5 : 1.0)
  if (phase === 0.0) {
    // Added here, so the device opens in the turn that first plays on it.
    addSounds()
    gfxPlaySoundWith(1, 0.6, 0.0, 1.0, 20000.0)
  } else if (phase === 1.0) {
    // Silent for its first 400 ms, and muted in the step after it starts.
    gfxPlaySoundWith(2, 0.6, 0.0, 2.5, 20000.0)
  } else if (phase === 2.0) {
    gfxPlaySoundWith(0, 0.4, 0.0, 1.0, 200.0)
  } else if (phase === 3.0) {
    gfxPlaySoundWith(2, 0.2, 0.0, 4.0, 20000.0)
  } else if (phase === 4.0) {
    gfxPlaySoundWith(1, 0.6, 0.0, 1.0, 20000.0)
  } else if (phase === 5.0) {
    gfxPlaySoundWith(0, 0.4, 0.0, 1.0, 20000.0)
  } else if (phase === 6.0) {
    gfxPlaySoundWith(1, 0.6, 0.0, 1.0, 2000.0)
  } else if (phase === 7.0) {
    gfxPlaySoundWith(1, 0.75, 0.0, 1.0, 20000.0)
  } else if (phase === 8.0) {
    gfxPlaySoundWith(1, 1.0, 0.0, 1.0, 20000.0)
  } else {
    for (let v: i32 = 0; v < GFX_VOICES; v++) {
      gfxPlaySoundWith(1, 1.0, 0.0, 1.0, 20000.0)
    }
  }
}

const step = (): void => {
  const phase: f64 = STATE[0]
  if (phase < 10.0 && STATE[1] === 0.0) {
    play(phase)
    STATE[4] = STATE[4] + (phase === 9.0 ? toF64(GFX_VOICES) : 1.0)
    STATE[1] = 1.0
  } else if (phase < 10.0 && STATE[1] === 1.0 && toF64(gfxSoundsPlayed()) >= STATE[4]) {
    // The mute reaches the device after this step, and the next one listens.
    gfxMute(phase === 1.0)
    STATE[1] = 2.0
  } else if (phase < 10.0 && STATE[1] === 2.0) {
    wait(600.0)
    console.log(\`mix \${phase} \${nishgfx_audio_peak()}\`)
    for (let v: i32 = 0; v < GFX_VOICES; v++) {
      STATE[5] = gfxStopSound(v) ? STATE[5] + 1.0 : STATE[5]
    }
    STATE[1] = 3.0
  } else if (phase < 10.0 && STATE[1] === 3.0 && toF64(gfxSoundsStopped()) >= STATE[5]) {
    STATE[0] = phase + 1.0
    STATE[1] = 0.0
  } else if (phase === 10.0) {
    // Voice 0 at its own speed and voice 1 at twice it, then the lowest and
    // the highest rate a stream is given: 2,000 Hz and 384,000 Hz.
    gfxPlaySoundWith(1, 0.1, 0.0, 1.0, 20000.0)
    gfxPlaySoundWith(1, 0.1, 0.0, 2.0, 20000.0)
    gfxPlaySoundWith(3, 0.1, 0.0, 0.25, 20000.0)
    gfxPlaySoundWith(4, 0.1, 0.0, 4.0, 20000.0)
    STATE[2] = clock()
    STATE[0] = 11.0
  } else if (phase === 11.0) {
    wait(5.0)
    const now: f64 = clock() - STATE[2]
    if (STATE[3] === 0.0 && GFX_VOICE_TABLE[15] === 0.0) {
      STATE[3] = now
    }
    if (GFX_VOICE_TABLE[5] === 0.0) {
      console.log(\`ends \${now} \${STATE[3]}\`)
      console.log(\`silent \${gfxSoundsSilent()}\`)
      stopApp()
    }
  }
}

export const main = (): i32 => {
  const app = new App(blank)
  app.offscreen = true
  app.width = 16
  app.height = 9
  app.frames = 100000
  app.fakeFrameMs = 1000.0 / 60.0
  app.step = step
  const status = runApp(app)
  console.log(\`ran \${status}\`)
  return status
}
`

// What nishgfx_audio_peak answers after each phase of MIX_PROGRAM: within
// 0.01 of the tone's own height wherever the limit is to leave it alone.
const MIX_PEAKS = [
  ["a tone at a master volume of 0, set in the step that opens the device, is silent", 0, 0],
  ["a mute silences a tone that already plays", 0, 0],
  ["a 6,000 Hz tone at 0.4 through a 200 Hz low-pass stays under 0.05", 0, 0.05],
  ["a tone a second into its sound is heard within 600 ms at rate 4", 0.19, 0.21],
  ["a master volume of 0.5 halves a tone at 0.6", 0.29, 0.31],
  ["the 6,000 Hz tone with no filter reaches 0.4", 0.39, 0.41],
  ["a 100 Hz tone at 0.6 passes a 2,000 Hz low-pass whole", 0.59, 0.61],
  ["a tone at 0.75 passes the limit unchanged", 0.74, 0.76],
  ["a tone at 1 is bent to 0.9, not cut off", 0.89, 0.91],
  ["24 voices at full volume peak over 0.95 and below 0.99", 0.95, 0.99],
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
  const link = (source, to) =>
    spawnSync(nish, [source, "--allow-panics", "--link", to], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, NISH_GFX_PREFIX: prefix },
    })
  const linked = link(file, exe)
  const run = (built, program, driver, timeout) =>
    built.status === 0
      ? spawnSync(program, [], {
          encoding: "utf8",
          timeout,
          env: { ...process.env, SDL_AUDIO_DRIVER: driver },
        })
      : built
  const dummy = run(linked, exe, "dummy", 30000)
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
  const none = run(linked, exe, "nish-no-such-driver", 30000)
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
    "gfx audio: under the dummy driver, 27 plays and 27 stops reach SDL and only the muted play is silent",
    lines.includes("plays 27 stops 27 silent 1"),
    `got: ${lines.join(" | ")}`
  )
  check(
    "gfx audio: with no audio device, the same 27 plays and 27 stops are counted and all 27 are silent",
    noneLines.includes("plays 27 stops 27 silent 27"),
    `got: ${noneLines.join(" | ")}`
  )
  const mix = path.join(dir, "mix")
  fs.writeFileSync(`${mix}.ts`, MIX_PROGRAM)
  const mixed = run(link(`${mix}.ts`, mix), mix, "dummy", 120000)
  check("gfx audio: the native mix program links and runs to 0", mixed.status === 0, shown(mixed))
  const heard = (mixed.stdout ?? "").split("\n").map((line) => line.split(" "))
  const words = (name) =>
    heard
      .find((line) => line[0] === name)
      ?.slice(1)
      .map(Number) ?? []
  MIX_PEAKS.forEach(([rule, low, high], phase) => {
    const line = heard.find(([name, at]) => name === "mix" && at === String(phase))
    const peak = Number(line?.[2] ?? Number.NaN)
    check(`gfx audio: in SDL's mix, ${rule}`, peak >= low && peak <= high, `peak ${peak}`)
  })
  const [whole, half] = words("ends")
  check(
    "gfx audio: natively a 2 s sound at rate 2 frees its voice after 1 s, with the same sound at rate 1 still busy",
    half >= 1000 && half < 1900 && whole >= 2000,
    `rate 1 after ${whole} ms, rate 2 after ${half} ms`
  )
  check(
    "gfx audio: SDL takes every play, one at 2,000 Hz and one at 384,000 Hz among them",
    words("silent")[0] === 0,
    shown(mixed)
  )
}

// One mutant of std/gfx/audio.ts whose edits each act only when
// NISH_GFX_MUTANT names its entry's index, so one link covers every guard.
// An entry's edits all act under its one index: each gfxAddSound's two tests of
// the room left in the pool are dropped together, as either alone is backed
// by the other. The cap of a sound's length at the pool's stays, so the
// checker still proves start + length fits i32 with them gone; the
// past-total sound is under that cap, so only the dropped tests refuse it.
// The cap, gfxAddSound's count of sounds and gfxStopSound's voice range have
// no mutant: each is backed by a bound after it, so dropping one changes no
// answer.
const NATIVE_MUTANTS = [
  ...["gfxAddSound", "gfxAddSound32"].flatMap((within, k) =>
    [
      ["test for no samples", "sound empty -1", [["length < 1 ||", "(!PICKED && length < 1) ||"]]],
      [
        "lowest rate",
        "sound rate low -1",
        [["rate < GFX_SOUND_RATE_MIN ||", "(!PICKED && rate < GFX_SOUND_RATE_MIN) ||"]],
      ],
      [
        "highest rate",
        "sound rate high -1",
        [["rate > GFX_SOUND_RATE_MAX) {", "(!PICKED && rate > GFX_SOUND_RATE_MAX)) {"]],
      ],
      [
        "two tests of the room left in the pool",
        "sound past total -1",
        [
          [
            "    length > GFX_SOUND_SAMPLES_MAX - start\n",
            "    (!PICKED && length > GFX_SOUND_SAMPLES_MAX - start)\n",
          ],
          [
            "|| length > toI32(GFX_SOUND_POOL.length) - start) {",
            "|| (!PICKED && length > toI32(GFX_SOUND_POOL.length) - start)) {",
          ],
        ],
      ],
    ].map(([guard, line, edits]) => ({
      guard: `${within}'s ${guard}`,
      within,
      edits,
      line: k === 0 ? line : "sound32 refused -1 -1 -1 -1",
    }))
  ),
  {
    guard: "gfxAddSound32's hold of a sample to -1 to 1",
    edits: [
      ["toF32(gfxSample(toF64(samples[i])))", "(PICKED ? samples[i] : toF32(gfxSample(toF64(samples[i]))))"],
    ],
    line: "sound32 same 6 of 6",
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
    edits: [
      [
        "at + 2] = volume > 0.0 ? Math.min(volume, 1.0)",
        "at + 2] = volume > 0.0 ? Math.min(volume, PICKED ? 99.0 : 1.0)",
      ],
    ],
    line: "clamp 0 1 -1 1 0 0 2 0.25 1",
  },
  {
    guard: "gfxPlaySound's lowest volume",
    edits: [["at + 2] = volume > 0.0 ?", "at + 2] = volume > (PICKED ? -99.0 : 0.0) ?"]],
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
  {
    guard: "gfxPlaySoundWith's highest rate",
    edits: [["0.25), 4.0)", "0.25), PICKED ? 99.0 : 4.0)"]],
    line: "high low 4 20",
  },
  {
    guard: "gfxPlaySoundWith's lowest rate",
    edits: [["Math.max(rate, 0.25)", "Math.max(rate, PICKED ? 0.0 : 0.25)"]],
    line: "low high 0.25 20000",
  },
  {
    guard: "gfxPlaySoundWith's NaN rate",
    edits: [["rate === rate ?", "(PICKED || rate === rate) ?"]],
    line: "not numbers 1 20000",
  },
  {
    guard: "gfxPlaySoundWith's lowest cutoff",
    edits: [["Math.max(cutoffHz, 20.0)", "Math.max(cutoffHz, PICKED ? 0.0 : 20.0)"]],
    line: "high low 4 20",
  },
  {
    guard: "gfxPlaySoundWith's highest and NaN cutoff",
    edits: [["cutoffHz < GFX_CUTOFF_OPEN ?", "(PICKED || cutoffHz < GFX_CUTOFF_OPEN) ?"]],
    line: "low high 0.25 20000",
  },
  {
    guard: "gfxMasterVolume's highest volume",
    edits: [
      [
        "kept: f64 = volume > 0.0 ? Math.min(volume, 1.0)",
        "kept: f64 = volume > 0.0 ? Math.min(volume, PICKED ? 99.0 : 1.0)",
      ],
    ],
    line: "master 0.25 1 1 0",
  },
  {
    guard: "gfxMasterVolume's lowest and NaN volume",
    edits: [["kept: f64 = volume > 0.0 ?", "kept: f64 = PICKED || volume > 0.0 ?"]],
    line: "master 0.25 1 1 0",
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
  const picked = (to, i) => to.replaceAll("PICKED", `((getenv("NISH_GFX_MUTANT") ?? "") === "${i}")`)
  const source = fs.readFileSync(path.join(from, "audio.ts"), "utf8")
  // gfxAddSound and gfxAddSound32 spell their guards alike, so an entry with a
  // `within` edits that function's text, and each function is one edit. A text
  // it lacks is left for kit.mutant to refuse.
  const edits = NATIVE_MUTANTS.flatMap((m, i) =>
    m.within === undefined ? m.edits.map(([was, to]) => [was, picked(to, i)]) : []
  )
  for (const within of ["gfxAddSound", "gfxAddSound32"]) {
    const start = source.indexOf(`export const ${within} = `)
    const whole = source.slice(start, source.indexOf("\n}\n", start))
    let text = whole
    for (const [i, m] of NATIVE_MUTANTS.entries()) {
      for (const [was, to] of m.within === within ? m.edits : []) {
        if (text.split(was).length !== 2) {
          edits.push([`${within}: ${was}`, was])
        }
        text = text.replace(was, () => picked(to, i))
      }
    }
    edits.unshift([whole, text])
  }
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
      this.made = { gain: 0, panner: 0, source: 0, filter: 0, shaper: 0 }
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
        // The names of what it is joined to now; log.edges keeps every join.
        to: [],
        connect(to) {
          this.to.push(to?.name)
          log.edges.push([name, to?.name])
        },
        disconnect() {
          this.to = []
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
    createBiquadFilter() {
      const node = this.node("filter", { type: "", frequency: { value: 350 }, Q: { value: 1 } })
      log.filters.push(node)
      return node
    }
    createWaveShaper() {
      const node = this.node("shaper", { curve: null })
      log.shapers.push(node)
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
        playbackRate: { value: 1 },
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

/** What a stubbed context records, empty. */
const emptyLog = () => ({
  contexts: 0,
  resumes: 0,
  context: null,
  gains: [],
  panners: [],
  filters: [],
  shapers: [],
  buffers: [],
  sources: [],
  edges: [],
  refuse: false,
})

// The module's tables as the page's storage views hold them, with two
// sounds at 8000 Hz: sound 0, 1 s of 0.25 from sample 0, and sound 1, 2 s of
// 0.5 from sample 8000.
const tables = () => {
  const s = {
    GFX_AUDIO: new Float64Array(9),
    GFX_VOICE_TABLE: new Float64Array(24 * 10),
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

// What gfxPlaySoundWith and gfxStopSound write, done on the page's tables.
const playOn = (s, voice, id, volume, pan, rate = 1, cutoff = 20000) => {
  const at = voice * 10
  s.GFX_VOICE_TABLE[at] += 1
  s.GFX_VOICE_TABLE.set([id, volume, pan], at + 1)
  s.GFX_VOICE_TABLE[at + 5] = 1
  s.GFX_VOICE_TABLE.set([rate, cutoff], at + 8)
}
const stopOn = (s, voice) => {
  const at = voice * 10
  s.GFX_VOICE_TABLE[at + 4] = s.GFX_VOICE_TABLE[at]
  s.GFX_VOICE_TABLE[at + 5] = 0
  s.GFX_AUDIO[7] += 1
}

// The page checks, under `create`, reported to `check`. Each check reads
// only what it names, so one that answers false leaves the rest to run.
const pageRun = (create, check) => {
  const log = emptyLog()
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
    JSON.stringify({
      counts: counts(),
      ...log,
      context: log.context?.state,
      buffers: log.buffers.length,
      shapers: log.shapers.length,
    })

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
        ["shaper0", "destination"],
        ["gain0", "shaper0"],
        ["panner0", "gain0"],
        ["filter0", "panner0"],
        ["gain1", "panner0"],
        ["source0", "gain1"],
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
    "gfx audio: a page stop is counted and stops its source, and unmuting sets the master gain back to a quarter",
    same(counts(), [4, 1, 3]) && first?.stopped === 1 && master?.gain.value === 0.25,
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
  const busyBefore = s.GFX_VOICE_TABLE[5]
  clock = 2002
  audio.play()
  check(
    "gfx audio: a page voice stays busy until its 1 s sound ends and is freed after",
    busyBefore === 1 && s.GFX_VOICE_TABLE[5] === 0,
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

const RATE_ENDS = "gfx audio: a page voice at rate 2 is freed in half its 2 s sound's time"
const FILTERED =
  "gfx audio: a page play below 20,000 Hz goes through its voice's low-pass filter at that cutoff, and one at 20,000 Hz goes round it"
const PLAYED_AT = "gfx audio: a page play sets its source's playback rate"
const POOLED =
  "gfx audio: 1000 page plays over 24 voices make one filter, gain and panner a voice and nothing else but sources"
const MASTERED = "gfx audio: the page's master volume scales the master gain, and mute still sets it to 0"
const LIMITED =
  "gfx audio: the page's limit is the sum itself up to 0.8, rises above it and stays below 1 at a sum of 4"
const REUSED =
  "gfx audio: a second page play on a voice sets its own volume, pan and cutoff, and leaves the filter when it has none"
const HELD = "gfx audio: a master volume in the page's table that is not finite is held to 0 to 1, a NaN as 0"
const REMADE = "gfx audio: a page voice played after a close makes its nodes in the new context"

// The page's per-voice nodes, rate, cutoff, master volume and limit, on a log
// of their own. `names` are the nine checks' names above, in order.
const pageVoices = (create, check, names) => {
  const [rateEnds, filtered, playedAt, pooled, mastered, limited, remade, reused, held] = names
  const log = emptyLog()
  const s = tables()
  let clock = 1000
  const audio = create({
    storage: () => s,
    // biome-ignore lint/style/useNamingConvention: createGfxAudio's own option, a constructor
    Context: stubContext(log),
    now: () => clock,
  })
  audio.unlock()
  log.context.state = "running"
  // Voice 0's volume, pan and cutoff now, and where its gain leads.
  const voice0 = () => [
    log.gains[1]?.gain.value,
    log.panners[0]?.pan.value,
    log.filters[0]?.frequency.value,
    log.gains[1]?.to.join(),
  ]

  playOn(s, 0, 1, 1, 0, 2, 500)
  audio.play()
  const through = voice0()[3]
  const filter = log.filters[0]
  const cutoff = filter?.frequency.value
  clock = 1999
  audio.play()
  const busyBefore = s.GFX_VOICE_TABLE[5]
  clock = 2002
  audio.play()
  check(
    rateEnds,
    busyBefore === 1 && s.GFX_VOICE_TABLE[5] === 0,
    JSON.stringify({ busyBefore, after: s.GFX_VOICE_TABLE[5] })
  )
  playOn(s, 0, 1, 1, 0, 0.5, 20000)
  audio.play()
  check(
    filtered,
    filter?.type === "lowpass" &&
      cutoff === 500 &&
      through === "filter0" &&
      voice0()[3] === "panner0" &&
      log.sources.every((source) => source.to.join() === "gain1"),
    JSON.stringify({ type: filter?.type, cutoff, edges: log.edges })
  )
  const rates = log.sources.map((source) => source.playbackRate.value)
  check(playedAt, rates.join() === "2,0.5", JSON.stringify(rates))

  // Each differs from the play before it in all three, and the last has no filter.
  const second = [
    [0.25, -0.5, 900],
    [0.75, 0.5, 300],
    [0.5, 0.25, 20000],
  ].map(([volume, pan, hz]) => {
    playOn(s, 0, 1, volume, pan, 1, hz)
    audio.play()
    return voice0().join()
  })
  check(
    reused,
    second[0] === "0.25,-0.5,900,filter0" &&
      second[1] === "0.75,0.5,300,filter0" &&
      second[2] === "0.5,0.25,300,panner0",
    JSON.stringify(second)
  )

  for (let i = 0; i < 1000; i++) {
    playOn(s, i % 24, i % 2, 1, 0, 1, i % 3 === 0 ? 20000 : 800)
    audio.play()
  }
  const made = {
    sources: log.sources.length,
    filters: log.filters.length,
    gains: log.gains.length,
    panners: log.panners.length,
    shapers: log.shapers.length,
    buffers: log.buffers.length,
    edges: log.edges.length,
  }
  // The master's two edges, two a voice, and two a play.
  check(
    pooled,
    made.sources === 1005 &&
      made.filters === 24 &&
      made.gains === 25 &&
      made.panners === 24 &&
      made.shapers === 1 &&
      made.buffers === 2 &&
      made.edges === 2 + 24 * 2 + 2 * 1005,
    JSON.stringify(made)
  )

  const master = log.gains[0]
  s.GFX_AUDIO[8] = 0.5
  audio.play()
  const half = master?.gain.value
  s.GFX_AUDIO[2] = 1
  audio.play()
  const muted = master?.gain.value
  s.GFX_AUDIO[2] = 0
  // What gfxMasterVolume never writes, but a program can.
  const odd = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY].map((lowered) => {
    s.GFX_AUDIO[8] = lowered
    audio.play()
    return master?.gain.value
  })
  s.GFX_AUDIO[8] = 0
  check(mastered, half === 0.125 && muted === 0, JSON.stringify({ half, muted }))
  check(held, odd.join() === "0,0,0.25", JSON.stringify(odd.map(String)))

  // The curve's first point is a sum of -4 and its last a sum of 4.
  const curve = Array.from(log.shapers[0]?.curve ?? [])
  const sumOf = (i) => (8 * i) / (curve.length - 1) - 4
  const straight = curve.filter((v, i) => Math.abs(sumOf(i)) <= 0.8 && Math.abs(v - sumOf(i)) > 1e-6).length
  const falls = curve.filter((v, i) => i > 0 && !(v > curve[i - 1])).length
  check(
    limited,
    curve.length > 100 &&
      curve.length % 2 === 1 &&
      straight === 0 &&
      falls === 0 &&
      curve.at(-1) > 0.95 &&
      curve.at(-1) < 1 &&
      curve[0] === -curve.at(-1),
    JSON.stringify({ points: curve.length, bent: straight, falls, first: curve[0], last: curve.at(-1) })
  )

  audio.close()
  audio.unlock()
  log.context.state = "running"
  playOn(s, 0, 0, 1, 0)
  audio.play()
  check(
    remade,
    log.contexts === 2 && log.filters.length === 25 && log.panners.length === 25,
    JSON.stringify({ contexts: log.contexts, filters: log.filters.length, panners: log.panners.length })
  )
  audio.close()
}
const VOICE_CHECKS = [RATE_ENDS, FILTERED, PLAYED_AT, POOLED, MASTERED, LIMITED, REMADE, REUSED, HELD]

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
    was: "audio[AUDIO_MUTED] !== 0 ? 0 : ",
    to: "",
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
    guard: "the page voice's stereo panner",
    was: "const panner = context.createStereoPanner?.();",
    to: "const panner = undefined;",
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
    was: "const start = (s, voice, id, volume, pan, rate, cutoff, muted) => {\n    halt(voice);",
    to: "const start = (s, voice, id, volume, pan, rate, cutoff, muted) => {",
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
    fails:
      "gfx audio: a page stop is counted and stops its source, and unmuting sets the master gain back to a quarter",
  },
  {
    guard: "the page's count of the stops asked",
    was: "audio[AUDIO_STOPS] += audio[AUDIO_ASKED];",
    to: "audio[AUDIO_STOPS] += 0;",
    fails:
      "gfx audio: a page stop is counted and stops its source, and unmuting sets the master gain back to a quarter",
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
    was: "    for (let voice = 0; voice < AUDIO_VOICES; voice++) {\n      halt(voice);\n    }\n    output.close();",
    to: "    output.close();",
    fails: CLOSED,
  },
  {
    guard: "the page close's drop of the context",
    was: "    context = null;\n    master = null;\n  };\n  return",
    to: "  };\n  return",
    fails: CLOSED,
  },
  {
    guard: "the page close's drop of the voices' nodes",
    was: "    voices.length = 0;\n",
    to: "",
    fails: REMADE,
  },
  {
    guard: "the page voice's nodes made once",
    was: "if (voices[voice] === undefined) {",
    to: "if (true) {",
    fails: POOLED,
  },
  {
    guard: "the rate in the page voice's end time",
    was: "(s.GFX_SOUND_TABLE[at + 2] * rate)",
    to: "s.GFX_SOUND_TABLE[at + 2]",
    fails: RATE_ENDS,
  },
  {
    guard: "the page source's rate",
    was: "      source.playbackRate.value = rate;\n",
    to: "",
    fails: PLAYED_AT,
  },
  {
    guard: "the page play's route round the filter",
    was: "if (cutoff < AUDIO_OPEN) {",
    to: "if (true) {",
    fails: FILTERED,
  },
  {
    guard: "the page filter's cutoff",
    was: "        filter.frequency.value = cutoff;\n",
    to: "",
    fails: FILTERED,
  },
  {
    guard: "the page's master volume",
    was: ": 1 - audio[AUDIO_LOWERED];",
    to: ": 1;",
    fails: MASTERED,
  },
  {
    guard: "the hold on the page's master volume",
    was: "wanted > 0 ? Math.min(wanted, 1) / AUDIO_SUM : 0;",
    to: "wanted / AUDIO_SUM;",
    fails: HELD,
  },
  {
    guard: "a reused page voice's own volume",
    was: "gain.gain.value = volume;",
    to: "gain.gain.value = gain.first ??= volume;",
    fails: REUSED,
  },
  {
    guard: "a reused page voice's own pan",
    was: "out.pan.value = pan;",
    to: "out.pan.value = out.first ??= pan;",
    fails: REUSED,
  },
  {
    guard: "a reused page voice's own cutoff",
    was: "filter.frequency.value = cutoff;",
    to: "filter.frequency.value = filter.first ??= cutoff;",
    fails: REUSED,
  },
  {
    guard: "a reused page voice's leaving of its last route",
    was: "      gain.disconnect();\n",
    to: "",
    fails: REUSED,
  },
  {
    guard: "the bend of the page's limit",
    was: "return over > 0 ? Math.sign(sum) * (AUDIO_KNEE + (AUDIO_ROOM * over) / (over + AUDIO_ROOM)) : sum;",
    to: "return sum;",
    fails: LIMITED,
  },
  {
    guard: "the page limit's straight part",
    was: "const AUDIO_KNEE = 0.8;",
    to: "const AUDIO_KNEE = 0.7;",
    fails: LIMITED,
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
    was: "    audio.unlock();\n    if (text?.hold() !== true) {",
    to: "    if (text?.hold() !== true) {",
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
  createWaveShaper() {
    return { curve: null, connect: () => undefined }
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
layout.GFX_AUDIO = { at: 2048, length: 9 }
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
const emptyLog = ${emptyLog.toString()}
const pageRun = ${pageRun.toString()}
const pageVoices = ${pageVoices.toString()}
const got = {}
const check = (name, ok) => {
  got[name] = ok
}
try {
  pageRun(createGfxAudio, check)
  pageVoices(createGfxAudio, check, ${JSON.stringify(VOICE_CHECKS)})
} catch (e) {
  got.threw = String(e)
}
console.log(JSON.stringify(got))
`

/** The JSON line `script` printed run over `args`, or null with why. */
export const runScript = (script, args) => {
  const ran = spawnSync(process.execPath, [script, ...args], { encoding: "utf8", timeout: 120000 })
  try {
    return { got: JSON.parse(ran.stdout.trim().split("\n").at(-1)), why: "" }
  } catch {
    return { got: null, why: `status ${ran.status}: ${ran.stdout}${ran.stderr}` }
  }
}

const pageChecks = ({ check, buildDir }) => {
  pageRun(createGfxAudio, check)
  pageVoices(createGfxAudio, check, VOICE_CHECKS)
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
    baseline.got !== null &&
      names.length === 14 + VOICE_CHECKS.length &&
      names.every((n) => baseline.got[n] === true),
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

// runtime/page-gfx-audio.mjs over a real browser's WebAudio, and copies of it
// with one edit, rendered by tests/gfx/audio-page.mjs. Each edit names the
// check its copy must answer false.
const HEARD_LOW = "gfx audio: in Chromium, a 500 Hz cutoff keeps a sound's 200 Hz and takes its 6,000 Hz"
const HEARD_OPEN = "gfx audio: in Chromium, a sound at 20,000 Hz keeps both its tones"
const HEARD_FAST = "gfx audio: in Chromium, a 0.5 s sound at rate 2 is over in 0.25 s"
const HEARD_PEAK = "gfx audio: in Chromium, 24 voices at full volume peak above 0.95 and below 0.99"
const HEARD_ONE =
  "gfx audio: in Chromium, a centred voice at 0.5 is heard at 0.354, as the limit leaves it alone"
const HEARD_TAIL =
  "gfx audio: in Chromium, a filtered sound at 0.01 replaced by silence at 1 leaves nothing above 0.02"
const HEARD = [
  // Something is left, so the voice did play up to its replacement.
  [HEARD_TAIL, (h) => h.tail > 0.0001 && h.tail < 0.02],
  [HEARD_OPEN, (h) => h.open.low > 0.1 && h.open.high > 0.1],
  [HEARD_LOW, (h) => h.shut.low > 0.9 * h.open.low && h.shut.high < 0.02 * h.open.high],
  [
    HEARD_FAST,
    (h) => h.length.plain > 0.49 && h.length.plain < 0.51 && h.length.fast > 0.24 && h.length.fast < 0.26,
  ],
  [HEARD_PEAK, (h) => h.crowd > 0.95 && h.crowd < 0.99],
  // Its samples' 0.5 over the panner's equal-power centre.
  [HEARD_ONE, (h) => Math.abs(h.one - 0.5 * Math.SQRT1_2) < 0.002],
]
const HEARD_MUTANTS = [
  {
    guard: "the page play's filter",
    was: "gain.connect(filter);",
    to: "gain.connect(out);",
    fails: HEARD_LOW,
  },
  {
    guard: "the page volume's place before the filter",
    was: "        gain.connect(filter);\n      } else {\n        gain.connect(out);\n      }\n      source.connect(gain);\n",
    to: "        filter.disconnect();\n        filter.connect(gain);\n        source.connect(filter);\n      } else {\n        source.connect(gain);\n      }\n      gain.connect(out);\n",
    fails: HEARD_TAIL,
  },
  {
    guard: "the page source's rate",
    was: "      source.playbackRate.value = rate;\n",
    to: "",
    fails: HEARD_FAST,
  },
  {
    guard: "the page's limit",
    was: "master.connect(limit);",
    to: "master.connect(made.destination);",
    fails: HEARD_ONE,
  },
  {
    guard: "the bend of the page's limit",
    was: "return over > 0 ? Math.sign(sum) * (AUDIO_KNEE + (AUDIO_ROOM * over) / (over + AUDIO_ROOM)) : sum;",
    to: "return Math.max(-1, Math.min(1, sum));",
    fails: HEARD_PEAK,
  },
]

const browserChecks = ({ check, skip, buildDir }) => {
  const dir = path.join(buildDir, "gfx-audio-browser")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const pages = [
    writePage(dir, "page-none", [], "page-gfx-audio.mjs"),
    ...HEARD_MUTANTS.map((m, i) => writePage(dir, `page-${i}`, [[m.was, m.to]], "page-gfx-audio.mjs")),
  ]
  const files = pages.map((page) => page.file)
  const { got, why } = files.includes(null)
    ? { got: null, why: pages.map((page) => page.why).join(" ") }
    : runScript(path.join(import.meta.dirname, "..", "audio-page.mjs"), files)
  if (got?.skip !== undefined) {
    skip(`gfx audio: ${got.skip}, so the page's sounds are not rendered in a browser`)
    return
  }
  const heard = got?.value ?? []
  const shown = (i) => (got === null ? why : JSON.stringify(heard[i] ?? got))
  for (const [name, holds] of HEARD) {
    check(name, heard[0] !== undefined && holds(heard[0]), shown(0))
  }
  HEARD_MUTANTS.forEach((m, i) => {
    const answer = heard[i + 1]
    const holds = HEARD.find(([name]) => name === m.fails)[1]
    check(
      `gfx audio: a copy of the page without ${m.guard} fails "${m.fails.replace("gfx audio: ", "")}"`,
      answer !== undefined && !holds(answer),
      shown(i + 1)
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
  browserChecks(helpers)
  gestureChecks(helpers)
}
