// nish/gfx/stream, from the module down to the samples. The queue, the lead
// and the counts are read from a program run with SDL's dummy sound driver and
// with no device at all. The samples are read by tests/gfx/stream-capture.c,
// which holds the shim's own stream, because the dummy driver keeps nothing.
// The browser's half runs in Node against a fake clock (tests/gfx/
// stream-run.mjs), and in Chromium against an OfflineAudioContext
// (tests/gfx/stream-page.mjs), whose samples are the ones a speaker would get.
// tests/gfx/stream-wiring.mjs asks when startGfx calls that half.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { demoKit } from "../demo-kit.js"
import { runScript, writePage, writePages } from "./audio.js"
import { gfxPrefix } from "./game.js"

const GFX_SKIP =
  "gfx stream: the program and the samples it plays (needs clang and the libraries: `bash scripts/fetch-gfx.sh`)"

// The lead after each of eight silences, which stops at GFX_STREAM_LEAD_MAX.
const LEADS = [2048, 2560, 3072, 3584, 4096, 4608, 4736, 4736]

const PROGRAM = `import { monotonicNanos } from "nish:process"
import { gfxMasterVolume, gfxMute } from "nish/gfx/audio"
import { gfxStreamClose, gfxStreamLead, gfxStreamNeeds, gfxStreamPush, gfxStreamRefused, gfxStreamUnderruns } from "nish/gfx/stream"

// At module level, where a game keeps the block it fills each step.
const small = new Float32Array(256)

// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_audio_peak(): f64
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_stream_open(gain: f64): i32

const clock = (): f64 => toF64(monotonicNanos()) / 1000000.0

const wait = (ms: f64): void => {
  const until = clock() + ms
  while (clock() < until) {}
}

/** Pushes a loud second in blocks as the stream asks; the loudest sample that reached the device. */
const loudest = (): f64 => {
  const block = new Float32Array(8192)
  block.fill(toF32(0.5))
  for (let i: i32 = 0; i < 40; i++) {
    gfxStreamPush(block, gfxStreamNeeds())
    wait(5.0)
  }
  return nishgfx_audio_peak()
}

export const main = (): i32 => {
  const mode = getenv("NISH_STREAM_MODE") ?? ""
  if (mode === "counted") {
    // A machine that stalls plays some of the block first, so any of 20 will do.
    let counted = false
    for (let i: i32 = 0; i < 20 && !counted; i++) {
      gfxStreamClose()
      const pushed = gfxStreamPush(new Float32Array(2048), 1024)
      const needs = gfxStreamNeeds()
      counted = pushed === 1024 && needs < gfxStreamLead() && toF64(needs) + 1024.0 >= toF64(gfxStreamLead())
    }
    console.log(\`counted \${counted}\`)
    return 0
  }
  if (mode === "muted" || mode === "unmuted") {
    gfxMute(true)
  }
  if (mode === "unmuted") {
    console.log(\`muted \${loudest() === 0.0}\`)
    gfxMute(false)
  }
  if (mode === "half") {
    gfxMasterVolume(0.5)
  }
  if (mode !== "") {
    const peak = loudest()
    console.log(\`silent \${peak === 0.0} half \${peak > 0.24 && peak < 0.26} full \${peak > 0.49 && peak < 0.51}\`)
    console.log(\`device \${nishgfx_stream_open(1.0)}\`)
    return 0
  }
  console.log(\`new needs \${gfxStreamNeeds()} lead \${gfxStreamLead()} dry \${gfxStreamUnderruns()}\`)
  const wide = new Float32Array(20000)
  console.log(\`none \${gfxStreamPush(small, 0)} \${gfxStreamPush(small, -1)}\`)
  console.log(\`past the samples \${gfxStreamPush(small, 129)}\`)
  console.log(\`past the queue \${gfxStreamPush(wide, 8193)}\`)
  console.log(\`refused \${gfxStreamRefused()} still needs \${gfxStreamNeeds()}\`)
  console.log(\`full \${gfxStreamPush(wide, 8192)} needs \${gfxStreamNeeds()}\`)
  console.log(\`over \${gfxStreamPush(wide, 8192)} refused \${gfxStreamRefused()}\`)
  gfxStreamClose()
  wait(30.0)
  console.log(\`closed needs \${gfxStreamNeeds()} dry \${gfxStreamUnderruns()}\`)
  for (let i: i32 = 1; i <= 8; i++) {
    gfxStreamPush(small, 128)
    // Two seconds is a hang; a block is gone in under 100 ms.
    for (let turn: i32 = 0; turn < 400 && gfxStreamUnderruns() < i; turn++) {
      wait(5.0)
    }
    console.log(\`silence \${i} dry \${gfxStreamUnderruns()} lead \${gfxStreamLead()} needs \${gfxStreamNeeds()}\`)
    if (gfxStreamUnderruns() !== i) {
      return 0
    }
  }
  wait(100.0)
  console.log(\`one silence is one \${gfxStreamUnderruns()}\`)
  return 0
}
`

const LINES = [
  ["a new stream asks for its whole lead, 32 ms", "new needs 1536 lead 1536 dry 0"],
  ["a push of no frames, or fewer, is refused", "none 0 0"],
  ["a push of more frames than its samples hold is refused", "past the samples 0"],
  ["a push of more frames than the queue holds is refused", "past the queue 0"],
  ["each refusal is counted and queues nothing", "refused 4 still needs 1536"],
  ["a push that fills the queue is taken and asks for no more", "full 8192 needs 0"],
  ["a push past the queue's room is refused whole", "over 0 refused 5"],
  ["a close drops the queue and counts no underrun", "closed needs 1536 dry 0"],
  ...LEADS.map((lead, i) => [
    `silence ${i + 1} is one underrun and a lead of ${lead} frames`,
    `silence ${i + 1} dry ${i + 1} lead ${lead} needs ${lead}`,
  ]),
  ["one silence is one underrun however long it lasts", "one silence is one 8"],
]

// Each drops one guard of std/gfx/stream.ts, and names the line it loses.
const NATIVE_MUTANTS = [
  {
    guard: "the count of a silence",
    line: LINES[8][1],
    edits: [["    GFX_STREAM[4] += 1.0", "    if (!PICKED) {\n      GFX_STREAM[4] += 1.0\n    }"]],
  },
  {
    guard: "the stop after the first look at a silence",
    line: "one silence is one 8",
    edits: [["!== 0.0) {\n    GFX_STREAM[3] = 0.0", "!== 0.0) {\n    GFX_STREAM[3] = PICKED ? 1.0 : 0.0"]],
  },
  {
    guard: "the longest lead",
    line: LINES[14][1],
    edits: [
      [
        "GFX_STREAM_LEAD_STEP, GFX_STREAM_LEAD_MAX)",
        "GFX_STREAM_LEAD_STEP, PICKED ? 9728 : GFX_STREAM_LEAD_MAX)",
      ],
    ],
  },
  {
    guard: "the fewest frames",
    line: "refused 4 still needs 1536",
    edits: [["    frames < 1 ||", "    (!PICKED && frames < 1) ||"]],
  },
  {
    guard: "the queue's room",
    line: "over 0 refused 5",
    edits: [
      [
        "    frames > GFX_STREAM_QUEUE_MAX - ahead ||",
        "    (!PICKED && frames > GFX_STREAM_QUEUE_MAX - ahead) ||",
      ],
    ],
  },
  {
    guard: "the count of a refusal",
    line: "refused 4 still needs 1536",
    edits: [["    GFX_STREAM[5] += 1.0", "    if (!PICKED) {\n      GFX_STREAM[5] += 1.0\n    }"]],
  },
  {
    guard: "the stop in a close",
    line: "closed needs 1536 dry 0",
    edits: [
      ["  GFX_STREAM[3] = 0.0\n  GFX_STREAM[6]", "  GFX_STREAM[3] = PICKED ? 1.0 : 0.0\n  GFX_STREAM[6]"],
    ],
  },
  {
    guard: "the queue's drop in a close",
    line: "closed needs 1536 dry 0",
    edits: [["  nishgfx_stream_close()\n}", "  if (!PICKED) {\n    nishgfx_stream_close()\n  }\n}"]],
  },
]

/** Runs `exe` with the sound driver `driver` and what else `env` sets. */
const play = (exe, driver, env = {}) =>
  spawnSync(exe, [], {
    encoding: "utf8",
    timeout: 120000,
    env: { ...process.env, SDL_AUDIO_DRIVER: driver, ...env },
  })

/** An empty directory `name` in the suite's own. */
const freshDir = (buildDir, name) => {
  const dir = path.join(buildDir, name)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  return dir
}

/** The lines of `wanted` that `ran` did not print. */
const lost = (ran) => {
  const got = (ran?.stdout ?? "").split("\n")
  return LINES.filter(([, line]) => !got.includes(line)).map(([, line]) => line)
}

const nativeChecks = (helpers, prefix) => {
  const { check, buildDir } = helpers
  const from = freshDir(buildDir, "gfx-stream-mutants")
  const env = { NISH_GFX_PREFIX: prefix }
  const program = path.join(from, "program.ts")
  fs.writeFileSync(program, PROGRAM)
  const kit = demoKit(helpers, "stream.js")
  const { exe, result } = kit.link(program, env)
  check("gfx stream: a program that streams links", exe !== null, result.stderr ?? "")
  const dummy = exe === null ? null : play(exe, "dummy")
  const got = (dummy?.stdout ?? "").split("\n")
  for (const [rule, line] of LINES) {
    check(
      `gfx stream: ${rule}`,
      got.includes(line),
      `no "${line}" in: ${got.join(" | ")} ${dummy?.stderr ?? ""}`
    )
  }
  const none = exe === null ? null : play(exe, "nish-no-such-driver")
  check(
    "gfx stream: with no sound device every line is the same",
    none?.status === 0 && lost(none).length === 0,
    `status ${none?.status}, missing: ${lost(none).join(" | ")}`
  )
  for (const [mode, rule, line] of [
    ["counted", "what is pushed is counted until it plays", "counted true"],
    [
      "full",
      "a stream with no volume set is heard at its own level",
      "silent false half false full true\ndevice 1",
    ],
    [
      "half",
      "a master volume of 0.5 halves the stream, set before its first push",
      "silent false half true full false\ndevice 1",
    ],
    [
      "muted",
      "a mute silences the stream, set before its first push",
      "silent true half false full false\ndevice 1",
    ],
    [
      "unmuted",
      "a mute lifted while the stream plays is heard in the next block",
      "muted true\nsilent false half false full true\ndevice 1",
    ],
  ]) {
    const ran = exe === null ? null : play(exe, "dummy", { NISH_STREAM_MODE: mode })
    check(`gfx stream: ${rule}`, ran?.stdout === `${line}\n`, `got: ${ran?.stdout}`)
  }

  fs.writeFileSync(path.join(from, "main.ts"), PROGRAM.replace('"nish/gfx/stream"', '"./stream"'))
  fs.copyFileSync(path.join(helpers.root, "std", "gfx", "stream.ts"), path.join(from, "stream.ts"))
  const edits = NATIVE_MUTANTS.flatMap((m, i) =>
    m.edits.map(([was, to]) => [
      was,
      to.replaceAll("PICKED", `((getenv("NISH_GFX_MUTANT") ?? "") === "${i}")`),
    ])
  )
  const mutant = kit.mutant("stream", { from, program: "main.ts", target: "stream.ts", edits }, env)
  const pick = (which) => (mutant.exe === null ? null : play(mutant.exe, "dummy", { NISH_GFX_MUTANT: which }))
  const baseline = pick("none")
  check(
    "gfx stream: the mutant with no edit picked prints every line",
    baseline?.status === 0 && lost(baseline).length === 0,
    mutant.exe === null ? mutant.why : `status ${baseline?.status}, missing: ${lost(baseline).join(" | ")}`
  )
  NATIVE_MUTANTS.forEach((m, i) => {
    const ran = pick(String(i))
    check(
      `gfx stream: a mutant that drops ${m.guard} loses "${m.line}"`,
      ran?.status === 0 && lost(ran).includes(m.line),
      mutant.exe === null ? mutant.why : `status ${ran?.status}, got: ${ran?.stdout}`
    )
  })
  kit.done()
}

const CAPTURE_RULES = [
  ["ramp", "opens", "the first push opens the stream"],
  ["ramp", "pushed", "a ramp pushed in uneven blocks is taken"],
  ["ramp", "queued", "every frame pushed is queued"],
  ["ramp", "whole", "the ramp is read back whole"],
  [
    "ramp",
    "in order at its own level",
    "the ramp is read back in order, a quarter of its level, which the limit undoes",
  ],
  ["ramp", "dry", "a queue read to its end is empty"],
  ["ramp", "bad taken", "samples that are no number, infinite or far too loud are taken"],
  ["ramp", "bad held", "such samples are played as 0, or held to the limit's edge"],
  ["ramp", "closed", "a close empties the queue"],
  ["ramp", "reopens empty", "a push after a close starts a new queue"],
  ["refused", "no samples", "a push of no samples is refused"],
  ["refused", "no frames", "a push of no frames is refused"],
  ["refused", "past the samples", "a push past its samples is refused"],
  ["refused", "nothing queued", "a refusal queues nothing"],
  ["resampled", "held back", "a device at 44,100 Hz leaves frames in SDL's queue"],
  ["resampled", "dry at 44100", "a queue such a device has read to its end is empty"],
]

const CAPTURE_MODES = ["ramp", "refused", "resampled"]

const HOLD = "v != v ? 0.0f : v > -AUDIO_SUM ? (v < AUDIO_SUM ? v : AUDIO_SUM) : -AUDIO_SUM"

// Each edits one expression of nish-gfx.c, and names the mode and the rule it
// breaks. One build holds them all, each behind its index in NISH_GFX_MUTANT.
const CAPTURE_MUTANTS = [
  ["the stream's share of the sum", "ramp", "in order at its own level", ["1.0f / AUDIO_SUM", "1.0f"]],
  ["the 0 for no number", "ramp", "bad held", [HOLD, HOLD.replace("v != v ? 0.0f : ", "")]],
  ["the hold", "ramp", "bad held", [HOLD, "v != v ? 0.0f : v"]],
  [
    "the place in a push longer than a chunk",
    "ramp",
    "in order at its own level",
    ["samples + 2 * (size_t)at", "samples"],
  ],
  [
    "the count of the samples",
    "refused",
    "past the samples",
    ["frames < 1 || (uint64_t)frames > n / 2u", "frames < 1"],
  ],
  [
    "the look for a stream with nothing to give",
    "resampled",
    "dry at 44100",
    ["SDL_GetAudioStreamAvailable(stream_out) <= 0", "false"],
  ],
]

const captureChecks = ({ check, root, buildDir }, prefix) => {
  const dir = freshDir(buildDir, "gfx-stream-capture")
  const shim = path.join(root, "runtime", "gfx")
  const source = fs.readFileSync(path.join(shim, "nish-gfx.c"), "utf8")
  // scripts/build.sh's list of what the two archives need.
  const libs =
    process.platform === "darwin"
      ? [
          ..."Cocoa CoreFoundation CoreVideo Foundation IOKit Carbon Metal QuartzCore CoreAudio AudioToolbox"
            .split(" ")
            .flatMap((f) => ["-framework", f]),
          "-weak_framework",
          "UniformTypeIdentifiers",
        ]
      : ["-pthread", "-ldl", "-lm"]
  /** The harness built over `text` as the shim; the program, or why not. */
  const buildShim = (name, text) => {
    const at = path.join(dir, name)
    fs.mkdirSync(at)
    fs.writeFileSync(path.join(at, "nish-gfx.c"), text)
    const exe = path.join(at, "capture")
    const built = spawnSync(
      "clang",
      [
        "-O1",
        ...["-I", at, "-I", shim, "-I", path.join(prefix, "include")],
        path.join(root, "tests", "gfx", "stream-capture.c"),
        ...["-L", path.join(prefix, "lib"), "-lSDL3", "-lwgpu_native", ...libs, "-o", exe],
      ],
      { encoding: "utf8", timeout: 120000 }
    )
    return built.status === 0 ? { exe, why: "" } : { exe: null, why: built.stderr }
  }
  const run = (exe, args, env = {}) =>
    exe === null
      ? null
      : spawnSync(exe, args, {
          encoding: "utf8",
          timeout: 60000,
          env: { ...process.env, SDL_AUDIO_DRIVER: "dummy", ...env },
        })
  const shimmed = buildShim("shim", source)
  const said = Object.fromEntries(CAPTURE_MODES.map((mode) => [mode, run(shimmed.exe, [mode])]))
  for (const [mode, line, rule] of CAPTURE_RULES) {
    const ran = said[mode]
    check(
      `gfx stream: ${rule}`,
      ran?.status === 0 && ran.stdout.split("\n").includes(`${line} yes`),
      shimmed.why || `status ${ran?.status}: ${ran?.stdout}`
    )
  }
  for (const [gain, low, high] of [
    ["1", 0.49, 0.52],
    ["0.5", 0.24, 0.26],
    ["0", 0, 0],
    ["nan", 0, 0],
  ]) {
    const ran = run(shimmed.exe, ["level", gain])
    const out = ran?.stdout ?? ""
    const peak = Number(/^peak (.+)$/m.exec(out)?.[1] ?? "NaN")
    check(
      `gfx stream: opened at a gain of ${gain}, a tone at 0.5 peaks at ${low} to ${high}`,
      ran?.status === 0 && peak >= low && peak <= high,
      shimmed.why || `status ${ran?.status}: ${out}`
    )
  }
  const missing = []
  const edited = CAPTURE_MUTANTS.reduce(
    (text, [, , , [was, becomes]], i) => {
      if (text.split(was).length !== 2) {
        missing.push(`"${was}" is not in nish-gfx.c once`)
      }
      return text.replace(was, () => `(mutant_is('${i}') ? (${becomes}) : (${was}))`)
    },
    `char *getenv(const char *);
static int mutant_is(char n) { const char *v = getenv("NISH_GFX_MUTANT"); return v && *v == n; }
${source}`
  )
  const mutant = missing.length === 0 ? buildShim("mutants", edited) : { exe: null, why: missing.join("; ") }
  const pick = (mode, which) => run(mutant.exe, [mode], { NISH_GFX_MUTANT: which })
  const baseline = CAPTURE_MODES.map((mode) => pick(mode, "none"))
  check(
    "gfx stream: the edited shim with no edit picked keeps every rule",
    baseline.every((ran) => ran?.status === 0),
    mutant.why || baseline.map((ran) => ran?.stdout).join("")
  )
  CAPTURE_MUTANTS.forEach(([guard, mode, line], i) => {
    const ran = pick(mode, String(i))
    check(
      `gfx stream: a shim that drops ${guard} fails "${line}"`,
      ran?.status === 1 && ran.stdout.split("\n").includes(`${line} no`),
      mutant.why || `status ${ran?.status}: ${ran?.stdout}`
    )
  })
}

// Each edits one page file, and names the case of stream-run.mjs it fails.
const PAGE_MUTANTS = [
  ["the exact end of a short block", "joined", ["next += count;", "next += STREAM_BUFFER;"]],
  ["the start time", "joined", ["source.start(at / STREAM_RATE);", "source.start();"]],
  ["the silence after a short block", "joined", ["data.fill(0, count);", ""]],
  ["the wait for a buffer to end", "joined", ["b.end <= clock", "true"]],
  ["the right side", "joined", ["(from + i) + side]", "(from + i)]"]],
  ["the ring's end", "joined", [", room - from, STREAM_BUFFER)", ", STREAM_BUFFER)"]],
  ["the longest block", "joined", [", room - from, STREAM_BUFFER)", ", room - from)"]],
  ["the master gain", "connected", ["source.connect(output.master());", ""]],
  ["the pool", "pooled", ["pool.push(block);", ""]],
  ["the count of a silence", "dry", ["stream[STREAM_UNDERRUNS] += 1;", ""]],
  [
    "the start again after a silence",
    "restarts",
    ["stream[STREAM_TAKEN] ? 1 : 0;", "stream[STREAM_TAKEN] ? 0 : 0;"],
  ],
  ["the margin before a start", "restarts", ["clock + STREAM_MARGIN", "clock"]],
  ["the stop of what a close cut", "closed", ["      halt();\n", ""]],
  ["the new start after a close", "closed", ["      halt();\n      next = 0;", "      halt();"]],
  ["the new end after a close", "reopened", ["    given = 0;\n  };", "  };"]],
  ["the note of a close acted on", "kept", ["      closes = stream[STREAM_CLOSES];\n", ""]],
  ["the let go of a cut block's source", "closed", ["      block.source = null;\n", ""]],
  ["the return of a cut block's buffer", "reused", ["      block.end = 0;\n", ""]],
  ["the switch between the two clocks", "joined", ["      heard = hears;\n", ""]],
  [
    "what a paused context still holds",
    "resumed",
    ["stream[STREAM_HELD], hears ? given : 0)", "stream[STREAM_HELD])"],
  ],
  [
    "the catch of a refused block",
    "refused",
    ["// A block the browser refuses is silence as long as itself.", "throw new Error();"],
  ],
  [
    "the catch of a source already stopped",
    "ended",
    ["// A source that never started has nothing to stop.", "throw new Error();"],
  ],
  ["the volume", "levelled", ["output.level(s.GFX_AUDIO);", ""]],
  ["the look for a game with no stream", "unstored", ["stream === undefined || ring === undefined", "false"]],
  ["the wait for a context", "contextless", ["context !== null && ", ""]],
]

const OUTPUT_MUTANTS = [
  ["the rate asked for", "rated", ["new Made({ sampleRate: rate })", "new Made()"]],
  [
    "the browser's own rate",
    "fallsBack",
    [
      "// At its own rate each block of a stream is resampled alone and may click where it joins the next.",
      "throw new Error();",
    ],
  ],
  ["the limit", "limited", ["master.connect(limit);", "master.connect(made.destination);"]],
]

const pageChecks = ({ check, buildDir }) => {
  const dir = freshDir(buildDir, "gfx-stream-pages")
  const script = path.join(import.meta.dirname, "..", "stream-run.mjs")
  for (const [source, count, mutants] of [
    ["page-gfx-stream.mjs", 18, PAGE_MUTANTS],
    ["page-gfx-audio.mjs", 5, OUTPUT_MUTANTS],
  ]) {
    const pages = [
      writePage(dir, `${source}-page`, [], source),
      ...mutants.map(([, , edit], i) => writePage(dir, `${source}-mutant-${i}`, [edit], source)),
    ]
    const { got, why } = runScript(
      script,
      pages.map((p) => p.file ?? "missing")
    )
    const cases = Object.entries(got?.[0] ?? {})
    check(
      `gfx stream: ${source} answers ${count} cases`,
      cases.length === count,
      why || JSON.stringify(got?.[0])
    )
    for (const [name, answer] of cases) {
      check(`gfx stream: ${source}: ${name}`, answer === true, String(answer))
    }
    mutants.forEach(([guard, name], i) => {
      const answer = got?.[i + 1]?.[name]
      check(
        `gfx stream: a ${source} that drops ${guard} fails "${name}"`,
        pages[i + 1].file !== null && answer !== undefined && answer !== true,
        pages[i + 1].why || why || JSON.stringify(got?.[i + 1])
      )
    })
  }
}

// Each edits page-gfx.mjs, and names the case of stream-wiring.mjs it fails.
const WIRING_MUTANTS = [
  [
    "the play after a frame",
    "a frame's sound is scheduled when the frame ends",
    ["    sound: audio.after,\n", ""],
  ],
  ["the call at a frame's end", "a frame's sound is scheduled when the frame ends", ["    sound();\n", ""]],
  ["the play before a frame", "a step finds the lead of the clock as it is", ["      stream?.play();\n", ""]],
  ["the stop of the stream", "a stopped game's stream stops", ["      stream?.close();\n", ""]],
]

const wiringChecks = ({ check, buildDir }) => {
  const dir = freshDir(buildDir, "gfx-stream-wiring")
  const script = path.join(import.meta.dirname, "..", "stream-wiring.mjs")
  const run = (name, edits) => {
    const { file, why } = writePages(dir, name, edits)
    return file === null ? { got: null, why } : runScript(script, [file])
  }
  const page = run("page", [])
  const { errors, ...cases } = page.got ?? {}
  check(
    "gfx stream: startGfx answers 3 cases of a game that streams",
    Object.keys(cases).length === 3 && errors.length === 0,
    page.why || JSON.stringify(page.got)
  )
  for (const [name, answer] of Object.entries(cases)) {
    check(`gfx stream: page-gfx.mjs: ${name}`, answer === true, String(answer))
  }
  WIRING_MUTANTS.forEach(([guard, name, edit], i) => {
    const { got, why } = run(`mutant-${i}`, [edit])
    check(
      `gfx stream: a page-gfx.mjs that drops ${guard} fails "${name}"`,
      got?.[name] === false && got.errors.length === 0,
      why || JSON.stringify(got)
    )
  })
}

// Every frame of a browser's render follows the last, on both sides.
const seamless = (heard) =>
  heard?.from === 256 && heard.joined === heard.frames && heard.heard === heard.frames && heard.dry === 0

const RENDER_MUTANTS = [
  ["the start time", ["source.start(at / STREAM_RATE);", "source.start();"]],
  ["the exact end of a short block", ["next += count;", "next += STREAM_BUFFER;"]],
  ["the wait for a buffer to end", ["b.end <= clock", "true"]],
]

const renderChecks = ({ check, skip, buildDir }) => {
  const dir = freshDir(buildDir, "gfx-stream-render")
  const pages = [[], ...RENDER_MUTANTS.map(([, edit]) => [edit])].map((edits, i) =>
    writePage(dir, `page-${i}`, edits, "page-gfx-stream.mjs")
  )
  const { got, why } = runScript(
    path.join(import.meta.dirname, "..", "stream-page.mjs"),
    pages.map((p) => p.file ?? "missing")
  )
  if (got?.skip !== undefined) {
    skip(`gfx stream: ${got.skip}, so the page's blocks are not rendered in a browser`)
    return
  }
  const heard = got?.value ?? []
  const said = (i) => pages[i].why || why || JSON.stringify(heard[i] ?? got)
  check(
    "gfx stream: in Chromium, blocks of uneven length join without a frame lost or doubled",
    seamless(heard[0]),
    said(0)
  )
  RENDER_MUTANTS.forEach(([guard], i) => {
    check(
      `gfx stream: in Chromium, a page that drops ${guard} does not join its blocks`,
      heard[i + 1] !== undefined && !seamless(heard[i + 1]),
      said(i + 1)
    )
  })
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  pageChecks(helpers)
  wiringChecks(helpers)
  renderChecks(helpers)
  const prefix = gfxPrefix(helpers.root)
  if (!helpers.has("clang") || prefix === null) {
    helpers.skip(GFX_SKIP)
    return
  }
  nativeChecks(helpers, prefix)
  captureChecks(helpers, prefix)
}
