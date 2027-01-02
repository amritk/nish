// WP111 S15's optional page files: startGfx imports the sprite, audio and
// advice files only for a game that needs them, and says which one did not
// load. tests/gfx/start-files.mjs (stream-files.mjs for a game with a sound
// stream, picture-files.mjs for one that loads pictures, text-files.mjs for one
// that takes text, ui-files.mjs for one that draws a UI) runs each scenario in
// a process of its own, over copies of the page whose optional files record that they ran. Each
// answer then has a mutant of the page that must lose it.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { runScript, writePages } from "./audio.js"
import { pageBuild } from "./passes.js"

const SCRIPT = path.join(import.meta.dirname, "..", "start-files.mjs")
const STREAMS = path.join(import.meta.dirname, "..", "stream-files.mjs")
const TEXTS = path.join(import.meta.dirname, "..", "text-files.mjs")
const UIS = path.join(import.meta.dirname, "..", "ui-files.mjs")
const PICTURES = path.join(import.meta.dirname, "..", "picture-files.mjs")
const SPRITE = "page-gfx-sprite.mjs"
const AUDIO = "page-gfx-audio.mjs"
const STREAM = "page-gfx-stream.mjs"
const TEXT = "page-gfx-text.mjs"
const UI = "page-gfx-ui.mjs"
const ADVICE = "page-gfx-advice.mjs"
const MESH = "page-gfx-mesh.mjs"
const IMAGE = "page-gfx-image.mjs"
const PICTURE = "page-gfx-picture.mjs"
const SCREEN = "page-gfx-screen.mjs"
const SOCKET = "page-socket.mjs"
/** Where picture-files.mjs says its page is, which a picture's path is read against. */
const BASE = "http://page.test/game/"
const NO_ADAPTER = "nish/page/gfx: no WebGPU adapter answers"
const NO_SPRITE_FILE = `nish/page/gfx: ${SPRITE} did not load, which a game that draws sprites needs: no such file`

/**
 * `missing` runs over copies whose optional files all fail to load, or the one
 * it names. `script` is the file that runs the scenario, start-files.mjs unless
 * it says otherwise.
 */
const CHECKS = [
  {
    what: "a game with no sprites, no sounds and a GPU asks for none of the optional files, and makes no sprite pipeline",
    scenario: "plain",
    want: { files: [], spritePipelines: 0, drew: [0, 0], errors: [] },
  },
  {
    what: "a game that made a SpriteBatch has the sprite file fetched before its first sprite, and no frame waits for it",
    scenario: "made",
    want: { files: [SPRITE], spritePipelines: 1, first: [0], drew: [0, 0], errors: [] },
  },
  {
    what: "a game that made its SpriteBatch in `start` has the sprite file asked for before its first frame",
    scenario: "early",
    want: { started: [SPRITE], files: [SPRITE], errors: [] },
  },
  {
    what: "a game that makes its SpriteBatch after its first frames has the sprite file fetched then, before its first sprite",
    scenario: "later",
    want: { started: [], files: [SPRITE], drew: [0, 0, 0], errors: [] },
  },
  {
    what: "a frame with sprites in it waits for the sprite file, then draws them, and the wait is no steps' time",
    scenario: "drawn",
    want: { files: [SPRITE], first: [], settled: [2], stepsAfter: 0, drew: [2, 2], errors: [] },
  },
  {
    what: "a game stopped while a frame waits for the sprite file draws nothing and makes no sprite pipeline",
    scenario: "stopped",
    want: { spritePipelines: 0, drew: [], destroyed: true, errors: [] },
  },
  {
    what: "a sprite file that did not load is named to onError by the frame that needs it",
    scenario: "drawn",
    missing: true,
    want: { drew: [], destroyed: true, errors: [NO_SPRITE_FILE] },
  },
  {
    what: "a sprite file that did not load stops no frame before the first sprite",
    scenario: "late",
    missing: true,
    want: { settled: [0], drew: [0, 0], errors: [NO_SPRITE_FILE] },
  },
  {
    what: "a game stopped while a frame waits reports no error for a sprite file that did not load",
    scenario: "stopped",
    missing: true,
    want: { drew: [], errors: [] },
  },
  {
    what: "a game that links nish/gfx/audio has the audio file before its first frame, and no other",
    scenario: "sound",
    want: { started: [AUDIO], files: [AUDIO], errors: [] },
  },
  {
    what: "an audio file that did not load is named, and the device goes",
    scenario: "sound",
    missing: true,
    want: {
      threw: {
        message: `nish/page/gfx: ${AUDIO} did not load, which a game that plays sounds needs: no such file`,
        advice: null,
      },
      destroyed: true,
    },
  },
  {
    what: "a game that links nish/gfx/stream alone has the stream file, and the audio file whose output it plays into, before its first frame",
    script: STREAMS,
    scenario: "stream",
    want: { started: [AUDIO, STREAM], files: [AUDIO, STREAM], errors: [], destroyed: false },
  },
  {
    what: "a game that links nish/gfx/audio and nish/gfx/stream has each file once",
    script: STREAMS,
    scenario: "both",
    want: { started: [AUDIO, STREAM], files: [AUDIO, STREAM], errors: [], destroyed: false },
  },
  {
    what: "a stream file that did not load is named, and the device goes",
    script: STREAMS,
    scenario: "both",
    missing: STREAM,
    want: {
      threw: {
        message: `nish/page/gfx: ${STREAM} did not load, which a game that plays sounds needs: no such file`,
        advice: null,
      },
      destroyed: true,
    },
  },
  {
    what: "a program that links nish/gfx/text has the text file before its first frame, and no other",
    script: TEXTS,
    scenario: "text",
    want: { started: [TEXT], files: [TEXT], errors: [], destroyed: false },
  },
  {
    what: "a text file that did not load is named, and the device goes",
    script: TEXTS,
    scenario: "text",
    missing: true,
    want: {
      threw: {
        message: `nish/page/gfx: ${TEXT} did not load, which a game that takes text needs: no such file`,
        advice: null,
      },
      destroyed: true,
    },
  },
  {
    what: "a program that links nish/ui/app has the UI file before its first frame, and no other",
    script: UIS,
    scenario: "ui",
    want: { started: [UI], files: [UI], errors: [], destroyed: false },
  },
  {
    what: "a UI file that did not load is named, and the device goes",
    script: UIS,
    scenario: "ui",
    missing: true,
    want: {
      threw: {
        message: `nish/page/gfx: ${UI} did not load, which a game that draws a UI needs: no such file`,
        advice: null,
      },
      destroyed: true,
    },
  },
  {
    what: "a program that does not link nish/ui/app asks for no UI file",
    script: UIS,
    scenario: "none",
    want: { started: [], files: [], errors: [], destroyed: false },
  },
  {
    what: "a program that draws its UI over a scene of its own asks for no UI file",
    script: UIS,
    scenario: "hooks",
    want: { started: [], files: [], errors: [], destroyed: false },
  },
  {
    what: "pixels presented after a UI's frame are drawn over it, in a pass that keeps it",
    script: UIS,
    scenario: "over",
    want: {
      passes: [
        ["clear", 0],
        ["load", 1],
      ],
      errors: [],
      destroyed: false,
    },
  },
  {
    what: "a UI's frame with no pixels after it has none drawn over it",
    script: UIS,
    scenario: "alone",
    want: {
      passes: [
        ["clear", 0],
        ["load", 0],
      ],
      errors: [],
      destroyed: false,
    },
  },
  {
    what: "a UI that a frame makes, after the page looked for a shader, is not drawn by the UI file",
    script: UIS,
    scenario: "late",
    want: { passes: [["clear", 0]], errors: [], destroyed: false },
  },
  {
    what: "a program that draws its UI at half the canvas's size asks for no UI file",
    script: UIS,
    scenario: "divided",
    want: { started: [], files: [], errors: [], destroyed: false },
  },
  {
    what: "a game that draws its own passes and no mesh asks for none of the optional files",
    scenario: "passes",
    want: { started: [], files: [], errors: [], destroyed: false },
  },
  {
    what: "a game that links nish/gfx/mesh has the mesh file before `setup` declares its first mesh, and no other",
    scenario: "mesh",
    want: { atSetup: [MESH], started: [MESH], files: [MESH], errors: [] },
  },
  {
    what: "the buffers of a mesh a game's `setup` declared are destroyed when the game stops, and not before",
    scenario: "mesh",
    want: { meshMade: 1, meshHeld: "false,false,false", meshDestroyed: "true,true,true", errors: [] },
  },
  {
    what: "a mesh file that did not load is named, and the device goes",
    scenario: "mesh",
    missing: true,
    want: {
      threw: {
        message: `nish/page/gfx: ${MESH} did not load, which a game that draws meshes needs: no such file`,
        advice: null,
      },
      destroyed: true,
    },
  },
  {
    what: "a game that links nish/gfx/image has the image file before `setup` makes its first image, and no other",
    scenario: "image",
    want: { atSetup: [IMAGE], started: [IMAGE], files: [IMAGE], errors: [] },
  },
  {
    what: "an image a game's `setup` made is destroyed when the game stops, and not before",
    scenario: "image",
    want: { imageMade: 1, imageHeld: true, imageDestroyed: true, errors: [] },
  },
  {
    what: "a game with neither a scene nor a post hook is refused an image, and fetches no image file",
    scenario: "hookless",
    want: { files: [], imageMade: 0, errors: [] },
  },
  {
    what: "an image file that did not load is named, and the device goes",
    scenario: "image",
    missing: true,
    want: {
      threw: {
        message: `nish/page/gfx: ${IMAGE} did not load, which a game that makes images needs: no such file`,
        advice: null,
      },
      destroyed: true,
    },
  },
  {
    what: "a game that links nish/gfx/picture has the image and picture files before its first frame, and no other",
    script: PICTURES,
    scenario: "pictures",
    want: { started: [IMAGE, PICTURE], files: [IMAGE, PICTURE], errors: [], destroyed: false },
  },
  {
    what: "a picture asked for in `setup` is fetched before the first frame, and one asked for in a frame right after it",
    script: PICTURES,
    scenario: "pictures",
    want: {
      atStart: [`${BASE}a`],
      afterTwo: [`${BASE}a`, `${BASE}b`],
      fetched: [`${BASE}a`, `${BASE}b`],
      reasons: [404, 404],
      errors: [],
    },
  },
  {
    what: "a game that stops lets go of the pictures still on their way",
    script: PICTURES,
    scenario: "stopped",
    want: { before: [false, false], aborted: [true, true], errors: [] },
  },
  {
    what: "a game that could not start lets go of the pictures its `setup` asked for",
    script: PICTURES,
    scenario: "refused",
    want: {
      before: [false],
      aborted: [true],
      threw: { message: "no such buffer", advice: null },
      destroyed: true,
      errors: [],
    },
  },
  {
    what: "a game that links nish/gfx/image and no picture has no picture file",
    script: PICTURES,
    scenario: "images",
    want: { files: [IMAGE], fetched: [], errors: [] },
  },
  {
    what: "a picture file that did not load is named, and the device goes",
    script: PICTURES,
    scenario: "pictures",
    missing: PICTURE,
    want: {
      threw: {
        message: `nish/page/gfx: ${PICTURE} did not load, which a game that loads pictures needs: no such file`,
        advice: null,
      },
      destroyed: true,
    },
  },
  {
    what: "a device that refuses a game's pass resources is named to the page, and the device goes",
    scenario: "broken",
    want: { threw: { message: "no pipeline layout", advice: null }, destroyed: true },
  },
  {
    what: "a browser with no adapter has the advice file alone",
    scenario: "refused",
    want: { files: [ADVICE], advised: true, logged: [] },
  },
  {
    what: "an advice file that did not load is named on the console, and the reason still reaches the page",
    scenario: "refused",
    missing: true,
    want: {
      threw: { message: NO_ADAPTER, advice: "" },
      logged: [`nish/page/gfx: ${ADVICE} did not load: no such file`],
    },
  },
]

const MUTANTS = [
  {
    guard: "drops the scene only inside the `try` that made it",
    was: "  } catch (e) {\n    for (const t of made) {",
    to: "  } catch (e) {\n    let dropSized;\n    for (const t of made) {",
    scenario: "broken",
    moves: "threw",
  },
  {
    guard: "fetches the mesh file for every game that draws its own passes",
    was: "game.layout?.GFX_MESH_INSTANCES !== undefined &&",
    to: "",
    scenario: "passes",
    moves: "files",
  },
  {
    guard: "fetches the image file for every game that draws its own passes",
    was: "game.layout?.GFX_IMAGE_TABLE !== undefined &&",
    to: "",
    scenario: "passes",
    moves: "files",
  },
  {
    guard: "leaves a game's meshes behind when it stops",
    was: "      made.push(meshes);\n",
    to: "",
    scenario: "mesh",
    moves: "meshDestroyed",
  },
  {
    guard: "fetches the picture file for every game that makes images",
    was: "game.layout?.GFX_PICTURES !== undefined &&",
    to: "",
    script: PICTURES,
    scenario: "images",
    moves: "files",
  },
  {
    guard: "asks for no picture until the first frame",
    was: "      pictures.take();\n    }\n",
    to: "    }\n",
    script: PICTURES,
    scenario: "pictures",
    moves: "atStart",
  },
  {
    guard: "asks for a frame's pictures a frame late",
    was: "load: passes?.pictures?.take,",
    to: "",
    script: PICTURES,
    scenario: "pictures",
    moves: "afterTwo",
  },
  {
    guard: "leaves a game's pictures on their way when it stops",
    was: "      made.push(pictures);\n",
    to: "",
    script: PICTURES,
    scenario: "stopped",
    moves: "aborted",
  },
  {
    guard: "leaves a game's pictures on their way when it could not start",
    was: "    passes?.destroy();\n    ending();",
    to: "    ending();",
    script: PICTURES,
    scenario: "refused",
    moves: "aborted",
  },
  {
    guard: "blames the image file for the picture file's failure",
    was: 'notLoaded("picture"',
    to: 'notLoaded("image"',
    script: PICTURES,
    scenario: "pictures",
    missing: PICTURE,
    moves: "threw",
  },
  {
    guard: "leaves a game's images behind when it stops",
    was: "      made.push(images);\n",
    to: "",
    scenario: "image",
    moves: "imageDestroyed",
  },
  {
    guard: "makes images for a game with no hook to draw them",
    was: '(typeof game.scene === "function" || typeof game.post === "function");',
    to: "true;",
    scenario: "hookless",
    moves: "imageMade",
  },
  {
    guard: "asks for the sprite file at the first frame",
    was: "  renderer.ready(game.views().storage);\n",
    to: "",
    scenario: "early",
    moves: "started",
  },
  {
    guard: "imports the socket file for every game",
    was: 'import { loadError, loadParts } from "./page-parts.mjs";\n',
    to: 'import { loadError, loadParts } from "./page-parts.mjs";\nimport "./page-socket.mjs";\n',
    scenario: "plain",
    moves: "files",
  },
  {
    guard: "fetches the screen file for every game",
    was: "if (!keepAwake && !fullscreen && game.layout?.GFX_SAFE_EDGES === undefined) {",
    to: "if (false) {",
    scenario: "plain",
    moves: "files",
  },
  {
    guard: "fetches the sprite file for every game",
    was: "if (!drawn && !(s.GFX_SPRITES_USED?.[0] > 0)) {",
    to: "if (false) {",
    scenario: "plain",
    moves: "files",
  },
  {
    guard: "reads no sprites-used flag",
    was: "if (!drawn && !(s.GFX_SPRITES_USED?.[0] > 0)) {",
    to: "if (!drawn) {",
    scenario: "made",
    moves: "files",
  },
  {
    guard: "reads the sprites-used flag only once",
    was: "!(s.GFX_SPRITES_USED?.[0] > 0)",
    to: "!(spritesReady.used ??= s.GFX_SPRITES_USED?.[0] > 0)",
    scenario: "later",
    moves: "files",
  },
  {
    guard: "holds a frame with no sprite in it",
    was: "return drawn ? loaded : null;",
    to: "return loaded;",
    scenario: "made",
    moves: "first",
  },
  {
    guard: "draws a sprite frame without waiting",
    was: "return drawn ? loaded : null;",
    to: "return null;",
    scenario: "drawn",
    moves: "drew",
  },
  {
    guard: "counts the wait as steps",
    was: "          sched.clock.wake();\n          present(now(), active);\n",
    to: "          present(now(), active);\n",
    scenario: "drawn",
    moves: "stepsAfter",
  },
  {
    guard: "asks for no frame after a held one",
    was: "          present(now(), active);\n          schedule();\n",
    to: "          present(now(), active);\n",
    scenario: "drawn",
    moves: "drew",
  },
  {
    guard: "draws a held frame after a stop",
    was: "        held = false;\n        if (running) {\n",
    to: "        held = false;\n        {\n",
    scenario: "stopped",
    moves: "drew",
  },
  {
    guard: "makes the sprite half on a destroyed renderer",
    was: "    if (!destroyed) {\n      sprites =",
    to: "    {\n      sprites =",
    scenario: "stopped",
    moves: "spritePipelines",
  },
  {
    guard: "drops the sprite file's failure",
    was: "        throw unloaded;\n",
    to: "",
    scenario: "late",
    missing: true,
    moves: "errors",
  },
  {
    guard: "fetches the audio file for every game",
    was: "if (game.layout?.GFX_AUDIO === undefined && !streams) {",
    to: "if (false) {",
    scenario: "plain",
    moves: "files",
  },
  {
    guard: "fetches the stream file for every game that plays sounds",
    was: "const streams = game.layout?.GFX_STREAM !== undefined;",
    to: "const streams = game.layout?.GFX_AUDIO !== undefined;",
    scenario: "sound",
    moves: "files",
  },
  {
    guard: "asks for no sound file for a game with a stream and no sounds",
    was: "if (game.layout?.GFX_AUDIO === undefined && !streams) {",
    to: "if (game.layout?.GFX_AUDIO === undefined) {",
    script: STREAMS,
    scenario: "stream",
    moves: "files",
  },
  {
    guard: "fetches the text file for every program",
    was: "if (game.layout?.GFX_TEXT_RING === undefined) {",
    to: "if (false) {",
    scenario: "plain",
    moves: "files",
  },
  {
    guard: "fetches the UI file for every program",
    was: "game.layout?.UI_GPU === undefined || ",
    to: "",
    script: UIS,
    scenario: "none",
    moves: "files",
  },
  {
    guard: "fetches the UI file for a game with hooks",
    was: "UI_GPU === undefined || hooks ||",
    to: "UI_GPU === undefined ||",
    script: UIS,
    scenario: "hooks",
    moves: "files",
  },
  {
    guard: "fetches the UI file for a game at a part of the canvas's size",
    was: "hooks || settings.divisor > 1) {",
    to: "hooks) {",
    script: UIS,
    scenario: "divided",
    moves: "files",
  },
  {
    guard: "draws no pixels over a UI's frame",
    was: 'drawn ? "load" : "clear", pixels, pipeline',
    to: 'drawn ? "load" : "clear", pixels && !drawn, pipeline',
    script: UIS,
    scenario: "over",
    moves: "passes",
  },
  {
    guard: "clears a UI's frame under the pixels",
    was: 'drawn ? "load" : "clear", pixels, pipeline',
    to: '"clear", pixels, pipeline',
    script: UIS,
    scenario: "over",
    moves: "passes",
  },
  {
    guard: "draws pixels over every UI's frame",
    was: 'drawn ? "load" : "clear", pixels, pipeline',
    to: 'drawn ? "load" : "clear", pixels || drawn, pipeline',
    script: UIS,
    scenario: "alone",
    moves: "passes",
  },
  {
    guard: "blames the text file for the UI file's failure",
    was: 'notLoaded("ui"',
    to: 'notLoaded("text"',
    script: UIS,
    scenario: "ui",
    missing: true,
    moves: "threw",
  },
  {
    guard: "blames the audio file for the stream file's failure",
    was: 'notLoaded("stream"',
    to: 'notLoaded("audio"',
    script: STREAMS,
    scenario: "both",
    missing: STREAM,
    moves: "threw",
  },
  {
    guard: "lets the advice file's failure hide the reason",
    was: '      return "";\n    },\n  );',
    to: "      throw e;\n    },\n  );",
    scenario: "refused",
    missing: true,
    moves: "threw",
  },
]

/** The page copied to `dir`/`name` with `edits`, its optional files recording that they ran, or each failing when `missing` is true or names it. */
const pagesOf = (dir, name, edits, missing) => {
  const page = writePages(dir, name, edits)
  for (const file of [SPRITE, AUDIO, STREAM, TEXT, UI, MESH, IMAGE, PICTURE, SCREEN, ADVICE, SOCKET]) {
    const at = path.join(dir, name, file)
    const fails = missing === true || missing === file ? 'throw new TypeError("no such file");\n' : ""
    fs.writeFileSync(
      at,
      `globalThis.pageFiles.push(${JSON.stringify(file)});\n${fails}${fs.readFileSync(at, "utf8")}`
    )
  }
  return page
}

/** `script`'s answers for `scenario` over `page`, or null with why. */
const run = (page, scenario, script = SCRIPT) => {
  if (page.file === null) {
    return { got: null, why: page.why }
  }
  const { got, why } = runScript(script, [page.file, scenario])
  return { got: got && { ...got, advised: (got.threw?.advice ?? "") !== "" }, why }
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/** Prints GFX_SPRITES_USED as a page reads it, before and after the module at argv[1] makes a SpriteBatch. */
const FLAG = `
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
const dir = process.argv[1]
const { loadSync } = await import(pathToFileURL(path.join(dir, "main.mjs")).href)
const game = loadSync(fs.readFileSync(path.join(dir, "main.wasm")))
const before = game.views().storage.GFX_SPRITES_USED[0]
game.make()
console.log(JSON.stringify([before, game.views().storage.GFX_SPRITES_USED[0]]))
`

/** The flag the fixture sets by hand, set by std/gfx/sprite.ts in a compiled module. */
const flagCheck = (helpers) => {
  const { check, has, skip, shown } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx page files: clang or wasm-ld not on PATH, so tests/gfx/sprites-used.ts is not built")
    return
  }
  const dir = pageBuild(helpers, "sprites-used.ts", "gfx-sprites-used")
  if (dir === null) {
    return
  }
  const ran = spawnSync(process.execPath, ["--input-type=module", "-e", FLAG, dir], {
    encoding: "utf8",
    timeout: 60000,
  })
  check(
    "gfx page files: a compiled module's GFX_SPRITES_USED is 0 until it makes a SpriteBatch, then 1",
    ran.stdout.trim() === "[0,1]",
    shown(ran)
  )
}

/** The names a page imports the files it may call itself by. */
const exportChecks = ({ check, root }) => {
  const { exports } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
  for (const name of ["gfx-audio", "gfx-stream", "gfx-advice", "gfx-help", "parts"]) {
    const entry = exports[`./page/${name}`]
    check(
      `gfx page files: package.json exports ./page/${name} with its types`,
      entry?.types === `./runtime/page-${name}.d.ts` && entry?.default === `./runtime/page-${name}.mjs`,
      JSON.stringify(entry)
    )
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const { check, buildDir } = helpers
  flagCheck(helpers)
  exportChecks(helpers)
  const dir = path.join(buildDir, "gfx-page-files")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  /** The unedited page for each `missing` a check gives. */
  const pages = new Map([
    [false, pagesOf(dir, "whole", [], false)],
    [true, pagesOf(dir, "missing", [], true)],
    [STREAM, pagesOf(dir, "missing-stream", [], STREAM)],
    [PICTURE, pagesOf(dir, "missing-picture", [], PICTURE)],
  ])
  /** What each scenario answered over the unedited page. */
  const real = new Map()
  for (const { what, script, scenario, missing = false, want } of CHECKS) {
    const { got, why } = run(pages.get(missing), scenario, script)
    real.set(`${script} ${scenario} ${missing}`, got)
    const lost = Object.keys(want).filter((f) => !same(got?.[f], want[f]))
    check(
      `gfx page files: ${what}`,
      got !== null && lost.length === 0,
      got === null ? why : lost.map((f) => `${f}: ${JSON.stringify(got[f])}`).join("\n")
    )
  }
  MUTANTS.forEach(({ guard, was, to, script, scenario, missing = false, moves }, i) => {
    const { got, why } = run(pagesOf(dir, String(i), [[was, to]], missing), scenario, script)
    const unedited = real.get(`${script} ${scenario} ${missing}`)
    // A kill is the named answer moving, not a script that could not run.
    check(
      `gfx page files: a page mutant that ${guard} moves \`${moves}\``,
      got !== null && unedited != null && !same(got[moves], unedited[moves]),
      got === null ? why : JSON.stringify(got)
    )
  })
}
