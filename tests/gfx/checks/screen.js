// WP115 S4's checks: the screen a game asks to keep on and to turn, and how
// much of each edge the phone covers. tests/gfx/screen-page.mjs plays a game in
// a page whose navigator, screen and layout it steers, and
// tests/gfx/screen-files.mjs says which games fetch page-gfx-screen.mjs.
// tests/gfx/screen.c calls the native half with SDL's own insets, and
// tests/gfx/screen-app.ts is played in a window (screen-native.ts) and in a
// browser (screen-chromium.mjs). Each guard has a mutant that drops it:
// PAGE_MUTANTS runs the page over an edited copy of one page file, and
// C_MUTANTS runs screen.c over one edited copy of nish-gfx.c.
// docs/security/gfx.md cites each check by its exact name.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { runScript, writePages } from "./audio.js"
import { gfxPrefix } from "./game.js"
import { pageBuild } from "./passes.js"

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

const HALF = "page-gfx-screen.mjs"
const PAGE = "page-gfx.mjs"

/** What screen-page.mjs answers: the rule, its field, and the value. */
const PAGE_ANSWERS = [
  ["a page that keeps awake holds one wake lock from its start", "awakeHeld", ["awake screen"]],
  ["a page that hides asks for no wake lock", "awakeHidden", 1],
  ["a page shown again takes the wake lock again", "awakeShown", ["awake screen", "awake screen"]],
  ["a page that closes gives the wake lock back and takes no other", "awakeClosed", ["sleep"]],
  ["a game that sets neither asks the browser for nothing", "unasked", []],
  ["a page that starts hidden takes the wake lock when it is shown", "awakeLate", [0, 1]],
  ["a press or a key takes again a wake lock the browser dropped", "awakeGesture", [2, 3, 4]],
  [
    "a refused wake lock changes nothing, and is asked for again by a press",
    "awakeRefused",
    [["awake screen", "awake screen"], []],
  ],
  [
    "a wake lock the browser gives after the page closed is given back",
    "awakePending",
    [["awake screen"], ["awake screen", "sleep"], []],
  ],
  ["a browser with neither lock runs the game as it is", "neither", [["fullscreen"], []]],
  ["a touch asks for full screen once, where it ends and not where it starts", "fillTouch", [0, 1, 1]],
  ["a pen asks for full screen once, where it ends and not where it starts", "fillPen", [0, 1, 1]],
  ["a mouse asks for full screen once, at its press", "fillMouse", [1, 1, 1]],
  ["a press asks for the pointer before full screen", "fillLook", ["pointer", "fullscreen"]],
  ["a page is not turned before its canvas fills the screen", "turnBefore", [[], ["fullscreen"]]],
  ["a canvas that fills the screen is held in landscape, once", "turnFull", ["lock landscape"]],
  ["a canvas that fills the screen again is held again", "turnAgain", ["lock landscape", "lock landscape"]],
  ["a page that closes gives the landscape lock back and takes no other", "turnClosed", ["unlock"]],
  ["landscape without fullscreen asks for nothing", "turnWindowed", []],
  ["a refused landscape lock changes nothing", "turnRefused", [["lock landscape", "unlock"], []]],
  ["a landscape lock given after the page closed is given back", "turnPending", ["unlock"]],
  ["the safe edges are canvas pixels at one pixel ratio", "edges1", [800, 400, [47, 10, 0, 22]]],
  ["the safe edges are canvas pixels at two pixels to one", "edges2", [1600, 800, [94, 20, 0, 43]]],
  ["an inset counts only where it covers the canvas", "edgesInside", [80, 0, 54, 42]],
  ["an inset reaches past the view's edge, and never past the canvas", "edgesPast", [800, 70, 0, 0]],
  ["an inset that is no positive number of pixels is 0", "edgesOdd", [0, 0, 0, 0]],
  ["a page with nowhere to put its element has no edges", "edgesBare", [[0, 0, 0, 0], []]],
  ["a canvas with no box has no edges, and asks for no frame", "edgesHidden", [[0, 0, 0, 0], 0]],
  ["a game that holds no edges has none measured, and no element added", "edgesNone", [[7, 7, 7, 7], 0, []]],
  [
    "the edges are read again on a resize, a turn, full screen and a scroll, and a waiting game draws once for a change",
    "edgesMoved",
    [
      [[0, 47, 0, 0], 1, 0],
      [[0, 0, 47, 0], 1, 0],
      [[0, 0, 0, 47], 1, 0],
      [[1, 2, 3, 4], 1, 0],
      [[0, 0, 5, 0], 1, 0],
    ],
  ],
  ["the edges are read again when the canvas's box changes", "edgesResized", [400, 800, [40, 0, 0, 0]]],
  [
    "a page that closes takes its element away and reads no more edges",
    "edgesClosed",
    [1, 0, [40, 0, 0, 0], 7],
  ],
]

/** One guard dropped from a page file, and the fields of PAGE_ANSWERS that then differ. */
const PAGE_MUTANTS = [
  [
    "the keepAwake word",
    PAGE,
    [
      "awakeHeld",
      "awakeHidden",
      "awakeShown",
      "awakeClosed",
      "awakeLate",
      "awakeGesture",
      "awakeRefused",
      "awakePending",
    ],
    "keepAwake: app[APP_KEEP_AWAKE] === 1,",
    "keepAwake: false,",
  ],
  [
    "the test that landscape follows full screen",
    PAGE,
    ["turnWindowed"],
    "app[APP_FULLSCREEN] === 1 && app[APP_LANDSCAPE] === 1",
    "app[APP_LANDSCAPE] === 1",
  ],
  [
    "the ask where a touch ends",
    HALF,
    ["fillTouch", "fillPen"],
    '      on(canvas, "pointerup", fill(false));\n',
    "",
  ],
  [
    "the ask where a mouse is pressed",
    HALF,
    ["neither", "fillMouse", "fillLook", "turnBefore"],
    '      on(canvas, "pointerdown", fill(true));\n',
    "",
  ],
  [
    "the test that the game fills the screen",
    HALF,
    [
      "awakeHeld",
      "awakeHidden",
      "awakeShown",
      "awakeClosed",
      "unasked",
      "awakeGesture",
      "awakePending",
      "turnWindowed",
    ],
    "    if (fullscreen) {\n",
    "    if (true) {\n",
  ],
  [
    "the wait for a touch's end",
    HALF,
    ["fillTouch", "fillPen", "fillMouse"],
    '((e.pointerType ?? "mouse") === "mouse") === mouse && ',
    "",
  ],
  ["the pen's wait for its end", HALF, ["fillPen"], '=== "mouse") === mouse', '!== "touch") === mouse'],
  [
    "the test that the canvas fills the screen before an ask",
    HALF,
    ["fillTouch", "fillPen", "fillMouse"],
    " && !fills()) {",
    ") {",
  ],
  [
    "the screen's close",
    PAGE,
    ["awakeClosed", "awakePending", "turnClosed", "turnRefused", "turnPending", "edgesClosed"],
    "    screen?.close();\n",
    "",
  ],
  [
    "the screen's listeners",
    PAGE,
    [
      "awakeHeld",
      "awakeHidden",
      "awakeShown",
      "awakeClosed",
      "awakeLate",
      "awakeGesture",
      "awakeRefused",
      "awakePending",
      "neither",
      "fillTouch",
      "fillPen",
      "fillMouse",
      "fillLook",
      "turnBefore",
      "turnFull",
      "turnAgain",
      "turnClosed",
      "turnRefused",
      "turnPending",
      "edges1",
      "edges2",
      "edgesInside",
      "edgesPast",
      "edgesOdd",
      "edgesBare",
      "edgesHidden",
      "edgesMoved",
      "edgesResized",
      "edgesClosed",
    ],
    "  screen?.listen(on);\n",
    "",
  ],
  [
    "the measure of a resized canvas",
    PAGE,
    ["edgesResized", "edgesClosed"],
    "            screen?.measure();\n",
    "",
  ],
  [
    "the four words the edges are held to",
    PAGE,
    [
      "edges1",
      "edges2",
      "edgesInside",
      "edgesPast",
      "edgesOdd",
      "edgesBare",
      "edgesHidden",
      "edgesMoved",
      "edgesResized",
      "edgesClosed",
    ],
    "game.layout?.GFX_SAFE_EDGES, 4) ?? (() => null)",
    "game.layout?.GFX_SAFE_EDGES, 5) ?? (() => null)",
  ],
  [
    "the test that the game keeps awake",
    HALF,
    ["unasked", "fillLook", "turnBefore", "turnClosed", "turnWindowed", "turnRefused"],
    "    if (keepAwake) {\n",
    "    if (true) {\n",
  ],
  [
    "the test that a wake lock is held",
    HALF,
    ["awakeHeld", "awakeHidden", "awakeShown", "awakeClosed"],
    " || (awake && !awake.released)",
    "",
  ],
  [
    "the test that a held wake lock was dropped",
    HALF,
    ["awakeShown", "awakeClosed", "awakeGesture"],
    "(awake && !awake.released)",
    "awake",
  ],
  [
    "the test that a wake lock is being asked for",
    HALF,
    ["awakePending"],
    "closed || asking || (awake",
    "closed || (awake",
  ],
  [
    "the test that the page shows",
    HALF,
    ["awakeHidden", "awakeLate"],
    'if (globalThis.document?.visibilityState === "hidden") {',
    "if (false) {",
  ],
  [
    "the listener for a page shown again",
    HALF,
    ["awakeShown", "awakeClosed", "awakeLate"],
    '      on(doc, "visibilitychange", stayAwake);\n',
    "",
  ],
  [
    "the wake lock's gestures",
    HALF,
    ["awakeGesture", "awakeRefused"],
    '      on(canvas, "pointerdown", stayAwake);\n      on(canvas, "pointerup", stayAwake);\n      on(canvas, "keydown", stayAwake);\n',
    "",
  ],
  [
    "the first ask for a wake lock",
    HALF,
    ["awakeGesture", "awakeRefused"],
    '"keydown", stayAwake);\n      stayAwake();\n',
    '"keydown", stayAwake);\n',
  ],
  [
    "the give-back of a late wake lock",
    HALF,
    ["awakePending"],
    "      if (closed) {\n        quiet(awake?.release?.());\n      }\n",
    "",
  ],
  [
    "the catch of a refused wake lock",
    HALF,
    ["awakeRefused"],
    "    } catch {\n      awake = null;\n    }",
    "    } finally {\n      asking = false;\n    }",
  ],
  ["the catch of a refused give-back", HALF, ["awakePending"], ".catch(() => {})", ""],
  [
    "the catch of a refused landscape lock",
    HALF,
    ["turnRefused"],
    "    } catch {\n      // The screen turns as the player holds it.\n    }",
    "    } finally {\n    }",
  ],
  [
    "the catch of an unlock that throws",
    HALF,
    ["turnRefused"],
    "    } catch {\n      // A browser with no lock to give back.\n    }",
    "    } finally {\n    }",
  ],
  ["the test that the game holds edges", HALF, ["edgesNone"], "edges() !== null && typeof", "typeof"],
  [
    "the test for a place for its element",
    HALF,
    ["edgesBare"],
    'if (edges() !== null && typeof home?.append === "function") {',
    "if (edges() !== null) {",
  ],
  [
    "the test for a canvas with a box",
    HALF,
    ["edgesHidden"],
    "if (!style || !(box?.width > 0 && box?.height > 0)) {",
    "if (!style) {",
  ],
  [
    "the end of an ask",
    HALF,
    ["awakeShown", "awakeClosed", "awakeGesture", "awakeRefused"],
    "    asking = false;\n",
    "",
  ],
  [
    "the test that the canvas fills the screen",
    HALF,
    ["turnBefore", "turnFull", "turnAgain", "turnClosed"],
    " || !fills()) {",
    ") {",
  ],
  [
    "the test that the canvas and no other element does",
    HALF,
    ["turnBefore", "turnFull", "turnAgain", "turnClosed"],
    "?.fullscreenElement === canvas",
    "?.fullscreenElement",
  ],
  [
    "the test that the game turns",
    HALF,
    ["unasked", "turnWindowed"],
    "    if (landscape) {\n",
    "    if (true) {\n",
  ],
  [
    "the test that the landscape lock was asked for",
    HALF,
    ["turnFull", "turnAgain", "turnClosed"],
    "    if (turned) {\n      return;\n    }\n",
    "",
  ],
  [
    "the reset of a canvas that left full screen",
    HALF,
    ["turnAgain", "turnClosed"],
    "      turned = false;\n",
    "",
  ],
  [
    "the give-back of a late landscape lock",
    HALF,
    ["turnPending"],
    "      if (closed) {\n        letTurn();\n      }\n",
    "",
  ],
  [
    "the wake lock's give-back at close",
    HALF,
    ["awakeClosed"],
    "    closed = true;\n    quiet(awake?.release?.());\n",
    "    closed = true;\n",
  ],
  [
    "the landscape lock's give-back at close",
    HALF,
    ["turnClosed", "turnRefused"],
    "    if (turned) {\n      letTurn();\n    }\n    probe",
    "    probe",
  ],
  ["the mark that the game closed", HALF, ["awakePending", "turnPending"], "    closed = true;\n", ""],
  ["the element's removal", HALF, ["edgesClosed"], "    probe?.remove();\n", ""],
  ["the test of an inset's number", HALF, ["edgesOdd"], "n > 0 && Number.isFinite(n) ? n : 0", "n"],
  ["the largest inset", HALF, ["edgesOdd"], "n > 0 && Number.isFinite(n)", "n > 0"],
  ["the canvas's own size", HALF, ["edges2", "edgesInside"], "length) * size) / length)", "length)))"],
  ["the canvas's place in the view", HALF, ["edgesInside", "edgesPast"], "inset + past, 0)", "inset, 0)"],
  [
    "the end of the canvas a strip stops at",
    HALF,
    ["edgesPast"],
    "Math.min(Math.max(inset + past, 0), length)",
    "Math.max(inset + past, 0)",
  ],
  [
    "the test for an edge nothing covers",
    HALF,
    ["edgesResized", "edgesClosed"],
    "inset === 0 ? 0 : Math.round",
    "Math.round",
  ],
  [
    "the test for an edge that changed",
    HALF,
    ["edgesHidden", "edgesMoved"],
    "if (now.some((n, i) => n !== words[i])) {",
    "if (true) {",
  ],
  ["the frame a changed edge asks for", HALF, ["edgesMoved"], "      onEvent();\n", ""],
  ["the listener for a resized page", HALF, ["edgesMoved"], '      on(globalThis, "resize", measure);\n', ""],
  [
    "the listener for a phone turned",
    HALF,
    ["edgesMoved"],
    '      on(globalThis, "orientationchange", measure);\n',
    "",
  ],
  [
    "the listener for a screen turned",
    HALF,
    ["edgesMoved"],
    '      on(globalThis.screen?.orientation, "change", measure);\n',
    "",
  ],
  [
    "the measure of a canvas that fills the screen",
    HALF,
    ["edgesMoved"],
    '      on(doc, "fullscreenchange", measure);\n',
    "",
  ],
  ["the listener for a scrolled page", HALF, ["edgesMoved"], '      on(doc, "scroll", measure);\n', ""],
  [
    "the first measure",
    HALF,
    ["edges1", "edges2", "edgesInside", "edgesPast", "edgesOdd", "edgesBare", "edgesHidden"],
    "    }\n    measure();\n",
    "    }\n",
  ],
]

/** screen-page.mjs over the page as it is, and over each mutant. */
const pageChecks = ({ check, buildDir }) => {
  const script = path.join(import.meta.dirname, "..", "screen-pages.mjs")
  const pages = path.join(buildDir, "gfx-screen-pages")
  fs.rmSync(pages, { recursive: true, force: true })
  const written = [
    writePages(pages, "page", [], PAGE),
    ...PAGE_MUTANTS.map(([, source, , was, to], i) => writePages(pages, `mutant${i}`, [[was, to]], source)),
  ]
  const ran = runScript(
    script,
    written.filter(({ file }) => file !== null).map(({ file }) => file)
  )
  const answers = written.map((page) => {
    if (page.file === null) {
      return { got: null, why: page.why }
    }
    return ran.got === null ? ran : ran.got.shift()
  })
  const { got, why } = answers[0]
  for (const [rule, field, want] of PAGE_ANSWERS) {
    check(`gfx screen: ${rule}`, same(got?.[field], want), got === null ? why : JSON.stringify(got[field]))
  }
  for (const [i, [guard, , fails]] of PAGE_MUTANTS.entries()) {
    const mutant = answers[i + 1]
    const lost = PAGE_ANSWERS.filter(([, field, want]) => !same(mutant.got?.[field], want)).map(
      ([, field]) => field
    )
    check(
      `gfx screen: a page mutant that drops ${guard} fails its answers and no other`,
      mutant.got !== null && lost.length > 0 && same(lost, fails),
      mutant.got === null ? mutant.why : `${lost}: ${JSON.stringify(mutant.got)}`
    )
  }
}

/** Which games fetch page-gfx-screen.mjs. page-files.js has the mutant that always fetches it. */
const fileChecks = ({ check, buildDir }) => {
  const dir = path.join(buildDir, "gfx-screen-files")
  fs.rmSync(dir, { recursive: true, force: true })
  const script = path.join(import.meta.dirname, "..", "screen-files.mjs")
  /** What each game fetches and throws. */
  const fetched = () => {
    for (const run of ["plain", "fullscreen", "windowed", "awake", "landscape", "reads", "missing"]) {
      const { file, why } = writePages(dir, run, [])
      if (file === null) {
        return { got: null, why }
      }
      const half = path.join(dir, run, HALF)
      const fails = run === "missing" ? 'throw new TypeError("no such file");\n' : ""
      const text = fs.readFileSync(half, "utf8")
      fs.writeFileSync(half, `globalThis.pageFiles.push("${HALF}");\n${fails}${text}`)
    }
    return runScript(script, [dir])
  }
  const page = fetched()
  const read = page.got === null ? page.why : JSON.stringify(page.got)
  const none = (run) => run?.threw === "" && run.files.length === 0
  const once = (run) => run?.threw === "" && run.files.join() === HALF
  check(
    "gfx screen: a game that sets neither keepAwake nor fullscreen and reads no input fetches no page-gfx-screen.mjs",
    none(page.got?.plain) && none(page.got?.windowed),
    read
  )
  for (const [which, run] of [
    ["keeps awake", "awake"],
    ["fills the screen", "fullscreen"],
    ["turns to landscape", "landscape"],
    ["reads input", "reads"],
  ]) {
    check(`gfx screen: a game that ${which} fetches page-gfx-screen.mjs once`, once(page.got?.[run]), read)
  }
  check(
    "gfx screen: a page-gfx-screen.mjs that does not load is named",
    page.got?.missing.threw ===
      "nish/page/gfx: page-gfx-screen.mjs did not load, which a game that reads input or sets keepAwake or fullscreen needs: no such file",
    read
  )
}

/** The lines screen.c prints, in its order, and the rule each one is. */
const C_RULES = [
  ["saver", "keepAwake natively turns SDL's screen saver off"],
  ["null", "a call with no window or no words to write answers -1"],
  ["short", "a call with fewer than four words answers -1 and writes none"],
  ["none", "a window nothing covers has four edges of 0"],
  ["event", "a changed safe area is an event of its own"],
  ["resized", "a resize that leaves the edges as they were is no event of the safe area or the display"],
  ["points", "SDL's insets are read left, top, right, bottom"],
  ["double", "the native edges are device pixels at two pixels to a point"],
  ["rounded", "a native edge is the nearest whole device pixel"],
  ["nan", "a pixel density that is no number is read as 1"],
  ["huge", "a pixel density past 16 is read as 1"],
  ["past", "a native edge is at least 0 and at most the window's length"],
]

/** Expressions of nish-gfx.c that C_MUTANTS edits, each there once. */
const C_AWAKE = "w != NULL && SDL_DisableScreenSaver()"
const C_EVENT = "e.kind = NISHGFX_EVENT_SAFE_AREA_CHANGED"
const C_SAME = "memcmp(now, w->edges, sizeof now) == 0"
const C_KEPT = "memcpy(w->edges, now, sizeof now)"
const C_REFUSED = "w == NULL || out == NULL || n < 4"
const C_RIGHT = "(int64_t)width - r.x - r.w"
const C_BOTTOM = "(int64_t)height - r.y - r.h"
const C_COVERED = "points < 0 ? 0 : points < length ? points : length"
const C_PIXELS = "round_i32((float)covered * density)"
const C_DENSITY = "density > 0.0f && density <= 16.0f"

/** A guard, the first line of screen.c that fails without it, the expression, and what it becomes. */
const C_MUTANTS = [
  ["the call that turns the screen saver off", "saver", C_AWAKE, "w != NULL"],
  ["keepAwake's test for no window", "saver", C_AWAKE, "SDL_DisableScreenSaver()"],
  ["the edges' test for no window", "null", C_REFUSED, "out == NULL || n < 4"],
  ["the edges' test for no words", "null", C_REFUSED, "w == NULL || n < 4"],
  ["the edges' count of words", "short", C_REFUSED, "w == NULL || out == NULL"],
  ["the safe area's event", "event", C_EVENT, "e.kind = NISHGFX_EVENT_DISPLAY_CHANGED"],
  ["the safe area compared with the last one", "resized", C_SAME, "false"],
  ["the last safe area kept", "resized", C_KEPT, "w->edges"],
  ["the left inset from the right edge", "points", C_RIGHT, "(int64_t)width - r.w"],
  ["the top inset from the bottom edge", "points", C_BOTTOM, "(int64_t)height - r.h"],
  ["the pixel density", "double", C_PIXELS, "round_i32((float)covered)"],
  ["the rounding", "rounded", C_PIXELS, "(int32_t)((float)covered * density)"],
  ["the test for a density that is no number", "nan", C_DENSITY, "!(density <= 0.0f) && !(density > 16.0f)"],
  ["the largest density", "huge", C_DENSITY, "density > 0.0f"],
  ["the least edge", "past", C_COVERED, "points < length ? points : length"],
  ["the most an edge covers", "past", C_COVERED, "points < 0 ? 0 : points"],
]

/** scripts/build.sh's list of what the two archives need. */
const SYSTEM_LIBS =
  process.platform === "darwin"
    ? [
        ..."Cocoa CoreFoundation CoreVideo Foundation IOKit Carbon Metal QuartzCore CoreAudio AudioToolbox"
          .split(" ")
          .flatMap((f) => ["-framework", f]),
        "-weak_framework",
        "UniformTypeIdentifiers",
      ]
    : ["-pthread", "-ldl", "-lm"]

/** nish-gfx.c with each mutant picked by its number in NISH_GFX_MUTANT, or why not. */
const editedShim = (source) => {
  const missing = C_MUTANTS.map(([, , was]) => was).filter((was) => source.split(was).length !== 2)
  const pick = `#include <stdlib.h>
#include <string.h>
static int mutant_is(const char *n) { const char *v = getenv("NISH_GFX_MUTANT"); return v && !strcmp(v, n); }
`
  // Two edits of one expression nest: no edit writes the expression back, so it stays there once.
  return missing.length > 0
    ? { text: null, why: `not in nish-gfx.c once: ${missing.join("; ")}` }
    : {
        text: C_MUTANTS.reduce(
          (text, [, , was, to], i) => text.replace(was, () => `(mutant_is("${i}") ? (${to}) : (${was}))`),
          `${pick}${source}`
        ),
        why: "",
      }
}

/** tests/gfx/screen.c over nish-gfx.c as it is, and over each mutant. */
const cChecks = ({ check, root, buildDir }, prefix) => {
  const dir = path.join(buildDir, "gfx-screen-c")
  fs.rmSync(dir, { recursive: true, force: true })
  const shim = path.join(root, "runtime", "gfx")
  const source = fs.readFileSync(path.join(shim, "nish-gfx.c"), "utf8")
  const build = (name, { text, why }) => {
    if (text === null) {
      return { exe: null, why }
    }
    const at = path.join(dir, name)
    fs.mkdirSync(at, { recursive: true })
    fs.writeFileSync(path.join(at, "nish-gfx.c"), text)
    const exe = path.join(at, "screen")
    const built = spawnSync(
      "clang",
      [
        "-O1",
        ...["-I", at, "-I", shim, "-I", path.join(prefix, "include")],
        path.join(root, "tests", "gfx", "screen.c"),
        ...["-L", path.join(prefix, "lib"), "-lSDL3", "-lwgpu_native", ...SYSTEM_LIBS, "-o", exe],
      ],
      { encoding: "utf8", timeout: 120000 }
    )
    return built.status === 0 ? { exe, why: "" } : { exe: null, why: built.stderr }
  }
  /** The rules screen.c keeps over a build, in its order, and all it printed. */
  const kept = ({ exe, why }, mutant) => {
    if (exe === null) {
      return { lines: [], said: why }
    }
    const env = { ...process.env, NISH_GFX_MUTANT: mutant }
    const ran = spawnSync(exe, [], { encoding: "utf8", timeout: 60000, env })
    const lines = C_RULES.map(([line]) => line).filter((line) =>
      ran.stdout.split("\n").includes(`ok ${line}`)
    )
    return { lines, said: `status ${ran.status}: ${ran.stdout}${ran.stderr}` }
  }
  const shimmed = kept(build("shim", { text: source, why: "" }), "")
  for (const [line, rule] of C_RULES) {
    check(`gfx screen: ${rule}`, shimmed.lines.includes(line), shimmed.said)
  }
  const mutants = build("mutants", editedShim(source))
  const none = kept(mutants, "none")
  check(
    "gfx screen: the edited shim with no edit picked keeps every rule",
    none.lines.length === C_RULES.length,
    none.said
  )
  for (const [i, [guard, fails]] of C_MUTANTS.entries()) {
    const { lines, said } = kept(mutants, String(i))
    const first = C_RULES.find(([line]) => !lines.includes(line))?.[0]
    check(
      `gfx screen: a shim that drops ${guard} fails "${fails}" first`,
      none.lines.length === C_RULES.length && first === fails,
      said
    )
  }
}

/** The files that number a window's events: the shim's header and source, its bindings, and std's own names. */
const EVENT_FILES = ["runtime/gfx/nish-gfx.h", "runtime/gfx/nish-gfx.c", "std/gpu/sys.ts", "std/gfx/input.ts"]

/** `NAME=number` for each window event EVENT_FILES name, once however many files name it. */
const eventCodes = (root) => {
  const named =
    /(?:#define NISHGFX_EVENT_(?!RING\b|WORDS\b)|const NISHGFX_EVENT_(?!RING\b|WORDS\b)|const GFX_WINDOW_(?=FOCUS_))(\w+)(?:: i32 =)? (\d+)/g
  const texts = EVENT_FILES.map((file) => fs.readFileSync(path.join(root, file), "utf8"))
  const found = texts.map((text) => [...text.matchAll(named)].map(([, name, code]) => `${name}=${code}`))
  return { found, codes: [...new Set(found.flat())] }
}

/** No two window events share a number, and no event has two. */
const eventChecks = ({ check, root }) => {
  const { found, codes } = eventCodes(root)
  const distinct = (part) => new Set(codes.map((code) => code.split("=")[part])).size === codes.length
  check(
    "gfx screen: each window event has one number, and no other event has it",
    found.every((names) => names.length > 0) && distinct(0) && distinct(1),
    codes.join(" ")
  )
}

const GUIDE = "docs/guide/using-nish/gfx-games.md"

/** The guide's page and its game for a phone: the line every edge needs, and the game itself linked. */
const guideChecks = ({ check, shown, nish, root, buildDir }, prefix) => {
  const page = fs.readFileSync(path.join(root, GUIDE), "utf8")
  const games = [...page.matchAll(/<!-- nish:ok -->\n```ts\n([\s\S]*?)```/g)]
    .map(([, text]) => text)
    .filter((text) => text.includes("app.keepAwake = true;"))
  const viewport = /<meta name="viewport" content="[^"]*\bviewport-fit=cover"/
  check(
    `gfx screen: ${GUIDE} shows one game for a phone, and the viewport its edges need`,
    games.length === 1 &&
      viewport.test(page) &&
      ["app.landscape = true;", "app.fullscreen = true;", "input.safeLeft"].every((s) =>
        games[0].includes(s)
      ),
    `${games.length}`
  )
  const exe = path.join(buildDir, "gfx-screen-guide")
  fs.writeFileSync(`${exe}.ts`, games[0] ?? "")
  // Unoptimised, which links in a fifth of the time: what this asks is that
  // the page's text compiles and links, and no profile changes that answer.
  const built = spawnSync(nish, [`${exe}.ts`, "--profile", "debug", "--link", exe], {
    cwd: root,
    encoding: "utf8",
    timeout: 120000,
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })
  check(`gfx screen: the game for a phone in ${GUIDE} links natively`, built.status === 0, shown(built))
}

const NATIVE_EDGES = ["edges 0 0 0 0", "edges 47 5 11 21", "edges 0 0 0 0"]

/** tests/gfx/screen-native.ts in a window under Xvfb, with keepAwake and without. */
const windowChecks = ({ has, check, skip, shown, nish, root, buildDir }, prefix) => {
  if (!has("xvfb-run")) {
    skip("gfx screen: xvfb-run is not on PATH, so tests/gfx/screen-native.ts is not run in a window")
    return
  }
  const dir = path.join(buildDir, "gfx-screen-window")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const exe = path.join(dir, "screen-native")
  const built = spawnSync(
    nish,
    [path.join("tests", "gfx", "screen-native.ts"), "--profile", "debug", "--link", exe],
    {
      cwd: root,
      encoding: "utf8",
      timeout: 120000,
      env: { ...process.env, NISH_GFX_PREFIX: prefix },
    }
  )
  check("gfx screen: tests/gfx/screen-native.ts links natively", built.status === 0, shown(built))
  if (built.status !== 0) {
    return
  }
  const run = (asked) => {
    // SDL stops the screen saver for any window unless it is told not to.
    const env = { ...process.env, NISH_GFX_AWAKE: asked, SDL_VIDEO_ALLOW_SCREENSAVER: "1" }
    const ran = spawnSync("xvfb-run", ["-a", "-s", "-screen 0 320x200x24", exe], {
      encoding: "utf8",
      timeout: 90000,
      env,
    })
    return { ran, lines: ran.stdout.split("\n").filter((line) => /^(saver|edges) /.test(line)) }
  }
  const asleep = run("0")
  if (asleep.ran.status === 77) {
    skip(
      `gfx screen: no GPU adapter answered (${asleep.ran.stdout.trim()}), so tests/gfx/screen-native.ts is not run`
    )
    return
  }
  const awake = run("1")
  check(
    "gfx screen: in a window, a game reads each edge SDL says is covered, and 0 once it is not",
    awake.ran.status === 0 && same(awake.lines.slice(1), NATIVE_EDGES),
    shown(awake.ran)
  )
  check(
    "gfx screen: in a window, keepAwake stops the screen saver",
    awake.ran.status === 0 && awake.lines[0] === "saver 0",
    shown(awake.ran)
  )
  check(
    "gfx screen: in a window, a game that does not set keepAwake leaves the screen saver as it was",
    asleep.ran.status === 0 && asleep.lines[0] === "saver 1",
    shown(asleep.ran)
  )
}

/** What the covered page says is covered, in CSS pixels. */
const COVERED = { top: 5, right: 11, bottom: 21, left: 47 }

/** tests/gfx/screen-app.ts in Chromium, over a page whose insets are lengths and the page as it is. */
const browserChecks = (helpers) => {
  const { check, skip, buildDir } = helpers
  const app = pageBuild(helpers, "screen-app.ts", "gfx-screen-app")
  if (app === null) {
    return
  }
  const dir = path.join(buildDir, "gfx-screen-browser")
  fs.rmSync(dir, { recursive: true, force: true })
  const inset = "env(safe-area-inset-${side},0px)"
  const covered = writePages(
    dir,
    "covered",
    [[inset, `env(nish-test-\${side},\${${JSON.stringify(COVERED)}[side]}px)`]],
    HALF
  )
  const bare = writePages(dir, "bare", [], HALF)
  const { got, why } =
    covered.file === null || bare.file === null
      ? { got: null, why: `${covered.why} ${bare.why}` }
      : runScript(path.join(import.meta.dirname, "..", "screen-chromium.mjs"), [
          app,
          path.join(dir, "covered"),
          path.join(dir, "bare"),
        ])
  if (got?.skip !== undefined) {
    skip(`gfx screen: ${got.skip}, so tests/gfx/screen-app.ts is not played in a browser`)
    return
  }
  const read = got === null ? why : JSON.stringify(got)
  for (const [which, ratio, run, rows] of [
    [
      "one pixel ratio",
      1,
      got?.one,
      [
        [47, 5, 11, 21],
        [37, 0, 11, 21],
      ],
    ],
    [
      "two pixels to one",
      2,
      got?.two,
      [
        [94, 10, 22, 42],
        [74, 0, 22, 42],
      ],
    ],
  ]) {
    check(
      `gfx screen: in a browser, a game reads its page's insets in canvas pixels at ${which}, and again when its canvas moves`,
      same(run?.size, [ratio, ratio]) && same(run.rows, rows),
      read
    )
  }
  check(
    "gfx screen: in a browser, a page the device covers nothing of has edges of 0",
    same(got?.bare?.rows, [[0, 0, 0, 0]]),
    read
  )
  check(
    "gfx screen: in a browser, a game asks for one wake lock, which a lock given is held until the game stops",
    same(got?.one?.asked, ["screen"]) && (got.one.lock === null || same(got.one.lock, [false, true])),
    read
  )
  check(
    "gfx screen: in a browser, a page's first tap fills its screen and then turns it, and a game that leaves keepAwake false asks for no wake lock",
    same(got?.tap, { before: [], screen: ["fullscreen", "landscape"], filled: true, asked: [] }),
    read
  )
  check(
    "gfx screen: in a browser, the element that measures the insets goes when the game stops",
    got?.one?.added === 1 && got.one.left === 0,
    read
  )
}

/** The slots std/gfx and runtime/page-gfx.mjs each spell. */
const numberChecks = ({ check, root }) => {
  const read = (file) => fs.readFileSync(path.join(root, file), "utf8")
  const clock = read("std/gfx/clock.ts")
  const page = read("runtime/page-gfx.mjs")
  const number = (text, before) => Number(text.match(new RegExp(`^${before}\\s*(\\d+)`, "m"))?.[1])
  for (const [what, name] of [
    ["keepAwake", "APP_KEEP_AWAKE"],
    ["landscape", "APP_LANDSCAPE"],
  ]) {
    const a = number(clock, `export const GFX_${name}: i32 =`)
    const b = number(page, `const ${name} =`)
    check(
      `gfx screen: ${what}'s slot is one number in std/gfx and in the page`,
      a > 0 && a === b,
      `${a} and ${b}`
    )
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const { has, skip, root } = helpers
  numberChecks(helpers)
  eventChecks(helpers)
  pageChecks(helpers)
  fileChecks(helpers)
  if (!has("clang")) {
    skip("gfx screen: clang not on PATH, so tests/gfx/screen.c and the games are not built")
    return
  }
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx screen: SDL3 and wgpu-native are not installed, so tests/gfx/screen.c and screen-native.ts are not run: run scripts/fetch-gfx.sh"
    )
  } else {
    cChecks(helpers, prefix)
    guideChecks(helpers, prefix)
    if (process.platform === "linux") {
      windowChecks(helpers, prefix)
    }
  }
  if (!(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx screen: wasm-ld not on PATH, so tests/gfx/screen-app.ts is not built for a page")
    return
  }
  browserChecks(helpers)
}
