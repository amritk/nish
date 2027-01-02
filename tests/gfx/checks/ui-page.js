// The GPU painter on a page (runtime/page-gfx-ui.mjs). tests/ui-pixels/page.ts is an app
// for wasm32 that leaves each picture of tests/ui-pixels/gpu.ts for the page to draw, and
// headless Chromium draws them on a WebGPU canvas. Each is compared with the CPU painter's
// by the tolerance of tests/ui-pixels/compare.js. It skips where there is no browser with
// WebGPU, as tests/gfx/checks/passes.js does.
//
// tests/gfx/ui-garbage.mjs then gives the file storage that no painter writes, over a
// device that records. That needs no browser.
//
// Each mutant edits the file, and has to change the picture or the answer it names.
// docs/security/gfx.md cites these checks by name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { compareAll, LIMITS, MIXES, PAGE, readDrawn } from "../../ui-pixels/compare.js"
import { runScript, writePages } from "./audio.js"

const FILE = "page-gfx-ui.mjs"
const FONT = path.join("tests", "fonts", "roboto-subset.ttf")
// Larger than the canvas's page can read back: tests/ui-pixels/page.ts leaves it out.
const TOO_LARGE = "held-glyph"
const AT_ONCE = 3
// The page makes every picture again for each one it is asked for, so the texture that small
// pictures share is fuller here than natively when this one comes, and two more are left over.
const PAGE_LIMITS = { ...LIMITS, "shared-over": 6 }

const DRAWN = [
  {
    what: "a colour is not blended by its own alpha",
    edit: ['over("src-alpha")', 'over("one")'],
    picture: "opacity",
  },
  {
    what: "a texture that was made again is not bound again",
    edit: ["        bound = 0;\n", ""],
    picture: "most-textures",
  },
  {
    what: "a new list does not reach the buffers",
    edit: ["if (edition !== head[EDITION])", "if (edition === 0)"],
    picture: "last",
  },
]

// What tests/gfx/ui-garbage.mjs has to answer. 4 floats are the frame's size, and 12 a clip.
const WANT = {
  formats: [1, 1, 0, 0],
  shader: [1, 1, 0, 0, 0, 0],
  fits: [1, 1, 1, 1],
  slot: [0, 0, 0, 0, 0],
  negative: [0, 0, 0, 0, 0, 0, 0],
  wide: [0, 0],
  high: [0, 0],
  bytes: [0, 0, 0],
  uploads: [0, 1024, 1024, 1024],
  sizes: ["8192x1", "none", "none", "none", "none", "none", "4x4"],
  quads: [64, 524288, 0, 524288, 524288],
  clips: [4, 40, 12280, 4, 4, 4],
  batch: [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  batches: [0, 256, 256, 256],
  once: [[true, false], 1],
  waiting: [[false], 1],
  edition: [2, 4],
  destroyed: 6,
}

const GUARDS = [
  { was: "!FORMATS.includes(format) || ", to: "", moves: "formats" },
  { was: "used <= 0 || ", to: "", moves: "shader" },
  { was: " || used > storage.UI_GPU_BYTES.length", to: "", moves: "shader" },
  {
    was: "slot >= 0 && slot < TEXTURES ? textures[slot] : undefined",
    to: "textures[slot] ?? textures[1]",
    moves: "slot",
  },
  { was: "      Math.min(x, y, width - 1, height - 1, at) < 0 ||\n", to: "", moves: "negative" },
  { was: "      x + width > t.width ||\n", to: "", moves: "wide" },
  { was: "      y + height > t.height ||\n", to: "", moves: "high" },
  { was: " ||\n      at + row * height > bytes.length", to: "", moves: "bytes" },
  {
    was: "within(s.UI_GPU[UPLOAD_COUNT], UPLOADS)",
    to: "Math.min(s.UI_GPU[UPLOAD_COUNT], 1025)",
    moves: "uploads",
  },
  { was: "Math.min(width, height) > 0 && ", to: "", moves: "sizes" },
  { was: " && Math.max(width, height) <= most", to: "", moves: "sizes" },
  { was: "within(head[QUAD_COUNT], QUADS)", to: "head[QUAD_COUNT]", moves: "quads" },
  { was: "clips > 0 && clips <= CLIPS ?", to: "clips <= CLIPS ?", moves: "clips" },
  { was: "clips > 0 && clips <= CLIPS ?", to: "clips > 0 ?", moves: "clips" },
  { was: "within(head[BATCH_COUNT], BATCHES)", to: "Math.min(head[BATCH_COUNT], 257)", moves: "batches" },
  { was: "first >= 0 && ", to: "", moves: "batch" },
  { was: "many > 0 && ", to: "", moves: "batch" },
  { was: "first + many <= held && ", to: "", moves: "batch" },
  { was: "picture > 0 && ", to: "", moves: "batch" },
  { was: " && textures[picture] !== undefined", to: "", moves: "batch" },
  { was: "    head[SHOW] = 0;\n", to: "", moves: "once" },
  { was: "    s.UI_GPU[UPLOAD_COUNT] = 0;\n", to: "", moves: "once" },
  { was: "if (head[UPLOAD_COUNT] !== 0)", to: "if (false)", moves: "waiting" },
  { was: "if (edition !== head[EDITION])", to: "if (true)", moves: "edition" },
  { was: "        textures[i]?.destroy();\n", to: "", moves: "destroyed" },
  { was: "      t?.destroy();\n", to: "", moves: "destroyed" },
]

const buildPage = ({ root, nish }, dir) => {
  const said = [
    [nish, PAGE, "--target", "wasm32", "--emit-dts", path.join(dir, "main.d.ts"), "-o", `${dir}/`],
    [
      "sh",
      "-c",
      'bash scripts/build.sh "$0"/*.ll runtime/runtime-wasm.c -o "$0/main.wasm" --profile wasm-host',
      dir,
    ],
  ]
  for (const [command, ...args] of said) {
    const run = spawnSync(command, args, {
      cwd: root,
      encoding: "utf8",
      timeout: 300_000,
      maxBuffer: 64 * 1024 * 1024,
    })
    if (run.status !== 0) {
      return `${command} ${args[0]}: exit ${run.status}\n${(run.stderr + run.stdout).slice(-2000)}`
    }
  }
  return ""
}

const answerOf = (text, why) => {
  try {
    return JSON.parse(text)
  } catch {
    return { error: `${text.slice(-500)}${why}`.slice(-2000) }
  }
}

const READER = path.join("tests", "gfx", "chromium.js")

/** What tests/gfx/chromium.js answers for the app in `dir`. */
const readPage = (root, dir) => {
  const run = spawnSync(process.execPath, [READER, dir, "--ui", FONT], {
    cwd: root,
    encoding: "utf8",
    timeout: 180_000,
    maxBuffer: 64 * 1024 * 1024,
  })
  return answerOf(run.stdout ?? "", run.stderr)
}

/** The same over the page of each of `ats`, a few at once. */
const readMutants = (root, dir, ats) => {
  const script = '"$0" "$1" "$2" --ui "$3" --page "$4/page-gfx.mjs" > "$4/out" 2> "$4/log"'
  spawnSync(
    "xargs",
    ["-P", String(AT_ONCE), "-n", "1", "sh", "-c", script, process.execPath, READER, dir, FONT],
    {
      cwd: root,
      input: ats.map((at) => `"${at}"\n`).join(""),
      encoding: "utf8",
      timeout: 400_000,
    }
  )
  const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "")
  return ats.map((at) => answerOf(read(path.join(at, "out")), read(path.join(at, "log"))))
}

const checkGarbage = ({ root, check }, dir) => {
  const script = path.join(root, "tests", "gfx", "ui-garbage.mjs")
  const plain = runScript(script, [path.join(root, "runtime", FILE)])
  for (const [name, want] of Object.entries(WANT)) {
    const got = JSON.stringify(plain.got?.[name])
    check(`ui-page: storage out of range: ${name}`, got === JSON.stringify(want), got ?? plain.why)
  }
  for (const [i, { was, to, moves }] of GUARDS.entries()) {
    const { file, why } = writePages(dir, `guard-${i}`, [[was, to]], FILE)
    const ran = file === null ? { got: null, why } : runScript(script, [path.join(path.dirname(file), FILE)])
    // A mutant that throws where the page answered is a changed answer too.
    const isMoved = file !== null && JSON.stringify(ran.got?.[moves]) !== JSON.stringify(WANT[moves])
    check(
      `ui-page: mutant: without \`${was.trim().replace(/\s+/g, " ")}\`, ${moves} changes`,
      isMoved,
      ran.why
    )
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ root, nish, buildDir, check, has, skip }) => {
  const dir = path.join(buildDir, "ui-page")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  checkGarbage({ root, check }, dir)
  if (!has("clang") || !has("wasm-ld")) {
    skip("gfx: clang or wasm-ld not on PATH, so no nish/ui picture is built for the browser")
    return
  }
  const failed = buildPage({ root, nish }, dir)
  check("ui-page: tests/ui-pixels/page.ts builds for a page", failed === "", failed)
  if (failed !== "") {
    return
  }
  const { text, ...plain } = readPage(root, dir)
  if (plain.skip !== undefined) {
    skip(`gfx: ${plain.skip}, so no nish/ui picture is drawn in the browser`)
    return
  }
  if (plain.adapter === false) {
    skip("gfx: Chromium gave no WebGPU adapter, so no nish/ui picture is drawn in the browser")
    return
  }
  const isDrawn =
    text !== undefined && plain.running && plain.errors?.length === 0 && plain.failures?.length === 0
  check(
    "ui-page: the pictures are drawn with no error of the page or the device",
    isDrawn,
    JSON.stringify(plain)
  )
  if (!isDrawn) {
    return
  }
  const drawn = readDrawn(text)
  check(
    `ui-page: every picture is drawn, apart from ${TOO_LARGE}, which is larger than the canvas's page reads back`,
    drawn.size === plain.count - 1 && !drawn.has(TOO_LARGE),
    `${drawn.size} of ${plain.count}`
  )
  // What is handed back has no picture in the browser: `limits` below says which ones those are.
  const faults = compareAll(text).filter((fault) => LIMITS[fault.split(":")[0]] !== -1)
  check(
    "ui-page: each picture is the CPU painter's within 2 levels a channel, and 1 pixel in 200 past that",
    faults.length === 0 && [...drawn.keys()].filter((name) => name.startsWith("mix-")).length === MIXES,
    faults.join("\n")
  )
  const pngs = fs.readdirSync(path.join(root, "tests", "ui-pixels")).filter((file) => file.endsWith(".png"))
  const many = pngs.filter((file) => drawn.get(file.slice(0, -4))?.calls !== 1)
  check("ui-page: each PNG takes one draw call", pngs.length > 0 && many.length === 0, many.join(" "))
  const limits = Object.entries(PAGE_LIMITS).filter(
    ([name, calls]) => name !== TOO_LARGE && drawn.get(name)?.calls !== calls
  )
  check(
    "ui-page: a list at each limit is drawn, and one past it is handed back",
    limits.length === 0,
    limits.map(([name, calls]) => `${name}: ${drawn.get(name)?.calls}, not ${calls}`).join("\n")
  )
  const pages = DRAWN.map(({ edit }, i) => writePages(dir, `mutant-${i}`, [edit], FILE))
  const mutants = readMutants(
    root,
    dir,
    DRAWN.map((_, i) => path.join(dir, `mutant-${i}`))
  )
  for (const [i, { what, picture }] of DRAWN.entries()) {
    const { text: now, ...rest } = mutants[i]
    // An error of the device fails the first check of the pictures, whatever is drawn.
    const isWrong =
      rest.errors?.length > 0 || compareAll(now ?? "").some((fault) => fault.startsWith(picture))
    const isMoved = pages[i].file !== null && rest.adapter === true && isWrong
    check(`ui-page: a mutant where ${what} fails`, isMoved, pages[i].why || JSON.stringify(rest))
  }
}
