// WP115 S4's checks: the screen a game asks to keep on and to turn, and how
// much of each edge the phone covers. tests/gfx/screen-page.mjs plays a game in
// a page whose navigator, screen and layout it steers, and
// tests/gfx/screen-files.mjs says which games fetch page-gfx-screen.mjs. Each
// guard has a mutant that drops it: PAGE_MUTANTS runs the page over an edited
// copy of one page file. docs/security/gfx.md cites each check by its exact
// name.
import fs from "node:fs"
import path from "node:path"
import { runScript, writePages } from "./audio.js"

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
    "the edges are read again on a resize, a turn and full screen, and a waiting game draws once for a change",
    "edgesMoved",
    [
      [[0, 47, 0, 0], 1, 0],
      [[0, 0, 47, 0], 1, 0],
      [[0, 0, 0, 47], 1, 0],
      [[1, 2, 3, 4], 1, 0],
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
    "the screen's close",
    PAGE,
    ["awakeClosed", "awakePending", "turnClosed", "turnRefused", "turnPending", "edgesClosed"],
    "    screen.close();\n",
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
    "  screen.listen(on);\n",
    "",
  ],
  [
    "the measure of a resized canvas",
    PAGE,
    ["edgesResized", "edgesClosed"],
    "            screen.measure();\n",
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
    ["unasked", "turnBefore", "turnClosed", "turnWindowed", "turnRefused"],
    "    if (keepAwake) {\n",
    "    if (true) {\n",
  ],
  [
    "the test that a wake lock is held",
    HALF,
    ["awakeHeld", "awakeHidden", "awakeShown", "awakeClosed"],
    " || (awake !== null && awake.released !== true)",
    "",
  ],
  [
    "the test that a held wake lock was dropped",
    HALF,
    ["awakeShown", "awakeClosed", "awakeGesture"],
    "(awake !== null && awake.released !== true)",
    "awake !== null",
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
    '["pointerdown", "pointerup", "keydown"]',
    "[]",
  ],
  [
    "the first ask for a wake lock",
    HALF,
    ["awakeGesture", "awakeRefused"],
    "      }\n      stayAwake();\n",
    "      }\n",
  ],
  [
    "the give-back of a late wake lock",
    HALF,
    ["awakePending"],
    "      if (closed) {\n        letSleep(awake);\n      }\n",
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
    "    letSleep(awake);\n    awake = null;\n",
    "",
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
  ["the test of an inset's number", HALF, ["edgesOdd"], "n > 0 && n < Number.POSITIVE_INFINITY ? n : 0", "n"],
  ["the largest inset", HALF, ["edgesOdd"], "n > 0 && n < Number.POSITIVE_INFINITY", "n > 0"],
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
  const script = path.join(import.meta.dirname, "..", "screen-page.mjs")
  const pages = path.join(buildDir, "gfx-screen-pages")
  fs.rmSync(pages, { recursive: true, force: true })
  const run = (name, edits, source) => {
    const { file, why } = writePages(pages, name, edits, source)
    return file === null ? { got: null, why } : runScript(script, [file])
  }
  const { got, why } = run("page", [], PAGE)
  for (const [rule, field, want] of PAGE_ANSWERS) {
    check(`gfx screen: ${rule}`, same(got?.[field], want), got === null ? why : JSON.stringify(got[field]))
  }
  for (const [i, [guard, source, fails, was, to]] of PAGE_MUTANTS.entries()) {
    const mutant = run(`mutant${i}`, [[was, to]], source)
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

/** Which games fetch page-gfx-screen.mjs, over the page and over one that always fetches it. */
const fileChecks = ({ check, buildDir }) => {
  const dir = path.join(buildDir, "gfx-screen-files")
  fs.rmSync(dir, { recursive: true, force: true })
  const script = path.join(import.meta.dirname, "..", "screen-files.mjs")
  /** What each game fetches and throws over page-gfx.mjs with `edits` made. */
  const fetched = (name, edits) => {
    const at = path.join(dir, name)
    for (const run of ["plain", "fullscreen", "windowed", "awake", "landscape", "reads", "missing"]) {
      const { file, why } = writePages(at, run, edits)
      if (file === null) {
        return { got: null, why }
      }
      const half = path.join(at, run, HALF)
      const fails = run === "missing" ? 'throw new TypeError("no such file");\n' : ""
      const text = fs.readFileSync(half, "utf8")
      fs.writeFileSync(half, `globalThis.pageFiles.push("${HALF}");\n${fails}${text}`)
    }
    return runScript(script, [at])
  }
  const page = fetched("page", [])
  const read = page.got === null ? page.why : JSON.stringify(page.got)
  const none = (run) => run?.threw === "" && run.files.length === 0
  const once = (run) => run?.threw === "" && run.files.join() === HALF
  check(
    "gfx screen: a game that sets neither lock and reads no input fetches no page-gfx-screen.mjs",
    none(page.got?.plain) && none(page.got?.fullscreen) && none(page.got?.windowed),
    read
  )
  for (const [which, run] of [
    ["keeps awake", "awake"],
    ["turns to landscape", "landscape"],
    ["reads input", "reads"],
  ]) {
    check(`gfx screen: a game that ${which} fetches page-gfx-screen.mjs once`, once(page.got?.[run]), read)
  }
  check(
    "gfx screen: a page-gfx-screen.mjs that does not load is named",
    page.got?.missing.threw ===
      "nish/page/gfx: page-gfx-screen.mjs did not load, which a game that reads input or sets keepAwake or landscape needs: no such file",
    read
  )
  const eager = fetched("eager", [
    ["!keepAwake && !landscape && game.layout?.GFX_SAFE_EDGES === undefined", "false"],
  ])
  check(
    'gfx screen: a page mutant that drops the test for a game that needs it fails "a game that sets neither lock and reads no input fetches no page-gfx-screen.mjs"',
    once(eager.got?.plain),
    eager.got === null ? eager.why : JSON.stringify(eager.got)
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  pageChecks(helpers)
  fileChecks(helpers)
}
