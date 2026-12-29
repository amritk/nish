// Drives the phone test page (playground/phone-test/) in headless Chromium: the
// text it draws, the keyboard's edits, the touch gestures, the keyboard's edge
// and the report (WP116 S1).
//
// `node tests/playground/phone-test.mjs <playground/build.mjs> <dist>` serves a
// built playground and prints [{ name, ok, detail }] as JSON. The `playground`
// section of tests/run.js runs it, and fails on a name in `phoneChecks` with no
// answer. Touches are Chromium's own, sent with `Input.dispatchTouchEvent`. The
// keyboard's edits are the sequences in keyboard-sequences.json, replayed on the
// page's own box: a phone's keyboard cannot be driven from here.

import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { stageFor } from "../../playground/phone-test/keyboard.mjs"
import { BOX_CAP, editBetween, windowAround } from "../../playground/phone-test/mirror.mjs"
import { ANSWERS, browserIn, CHECKS, reportOf, startTally } from "../../playground/phone-test/report.mjs"
import { watchBackspace, watchFrames } from "../../playground/phone-test/timing.mjs"
import { WEBGPU_FLAGS } from "../gfx/chromium.js"

const here = import.meta.dirname
const { sequences } = JSON.parse(fs.readFileSync(path.join(here, "keyboard-sequences.json"), "utf8"))

const sequenceCheck = ({ line, name }) => `line ${line}: ${name}`

const N = {
  edits: "an edit is the part that differs, and never half a character",
  windows: "the box's part of the text is whole lines round the cursor, at most 2 KB",
  edge: "the keyboard's edge moves the text only while the box has the focus",
  browsers: "a phone's browser is named from its user agent",
  text: "every cell of the first screen has ink where the text has a character, and none elsewhere",
  page: "the page asks not to be indexed, prints its commit, and nothing links to it",
  quiet: "the box is never written while a word is being composed",
  ime: "a word composed by Chromium's own input method arrives once",
  times: "the report's times are of the longest held Backspace and of the frames that moved the text",
  repeat: "Backspace held over two lines deletes one at a time, the page leaves the box alone, and the report tells how it came",
  long: "Backspace held past what the box holds goes on deleting",
  joined: "Backspace at the start of a line joins it to one longer than the box",
  mark: "a byte order mark in the text moves no place in the box",
  ahead: "the box is filled again when the cursor comes near its end",
  typing: "typing into a text longer than the box writes nothing to the box until the keyboard rests",
  lateWord: "a word that only the end of composing tells of arrives once",
  overfull: "the box goes back under its cap after a long word is composed",
  unchanged: "filling a box that holds the text already moves no cursor",
  keys: "a keyboard's own keys reach the text",
  paste: "the Paste button puts the clipboard at the cursor",
  pasteNothing: "the Paste button leaves the selection when there is no text to paste",
  field: "the box asks the keyboard for no corrections, does not make the page zoom, and lies on the cursor's row",
  tooWide: "a selection in the box past the cap is put back",
  moved: "a word being composed ends when the page moves the cursor",
  left: "the box is filled again after it is left in the middle of a word",
  big: "a paste larger than the box arrives whole, and the box goes back under its cap",
  refused: "a paste past the text's cap changes nothing, in the text or the box",
  untrusted: "bytes that are not UTF-8, a place inside a character and a selection past its cap are refused",
  tap: "a tap puts the cursor under the finger and opens the keyboard",
  scroll: "a drag up scrolls with the finger, coasts, and leaves the cursor and the keyboard alone",
  stop: "a touch stops the coasting and does not move the cursor",
  caught: "a finger that lands on coasting text and then drags scrolls it",
  sideways: "a sideways drag moves the cursor by the finger's cells and does not scroll",
  leaving: "leaving the box in the middle of a word writes nothing to it there and then",
  rowEnds: "a tap and a long press past the end of a wrapped row stay on that row",
  turnedUnder: "a sideways drag stays on the cursor's row when the page is turned under it",
  edgeOfRow: "a sideways drag past the end of a wrapped row stops at its last cell",
  press: "a long press selects the word under the finger and opens the keyboard",
  longWord: "a long press in a word past the selection's cap takes the part round the finger",
  head: "the far handle moves its end of the selection to the finger",
  anchor: "the near handle moves its end of the selection to the finger",
  farEnd: "the far handle reaches the end of a wrapped row",
  meeting: "a handle dragged onto the other one leaves a character selected",
  resting: "a finger resting on a handle by the edge changes nothing",
  held: "a handle held at an edge scrolls, and the selection stops at its cap",
  tapHandle: "a tap on a handle puts the cursor under the finger and opens the keyboard",
  words: "a long press takes a letter's word up to the punctuation, and an emoji alone",
  noFlash: "the picture stays when the box or the page loses the focus and gets it back",
  handleRoom: "a selection brought into sight leaves its handle clear of the edge that scrolls",
  fastHold: "on a 144 Hz screen, and on a busy page, a held finger selects its word",
  fastCoast: "on a 144 Hz screen the coasting ends, and the next tap moves the cursor",
  thrown: "a slow frame before the finger lifts throws the text no farther than the finger went",
  freshWay: "a short drag after a flick the other way coasts its own way",
  lateMove: "a way that arrives in the frame after a slow one does not throw the text faster than the finger went",
  tells: "the report shows a turned phone, a page put away, slow frames, a finger that rests and a screen that is behind",
  aside: "with the browser's own box in use, the text stays clear of a tap on an answer until it is back at its place",
  narrow: "the text keeps its place while less than the cursor's row is in sight",
  evenCoast: "a coasting text moves on every frame, by as much as the frame took",
  movedPicture: "a scroll paints only what came in at the edge, and shows what painting it all would",
  placed: "a place chosen while the text coasts ends the coasting",
  quick: "two taps inside one frame are two taps, and two fingers inside one are none",
  notTaps: "two fingers, a quick drag and a touch on coasting text do not open the keyboard",
  canvasFocus: "the canvas cannot take the focus from the box",
  scales: "a scale outside its range is refused",
  arena: "after a warm-up, a key, a scroll and each gesture allocate nothing",
  keyboard: "with the keyboard open the cursor's row is above it, and nothing stays shifted after",
  again: "a tap opens a keyboard that was put away, and leaves an open one alone",
  away: "after a scroll away from the cursor, a resize and a turn keep the top line at the top",
  turning: "turning the phone lays the text out again and keeps the cursor in sight",
  report: "Copy report copies the browser and every answer, holds nothing typed, and sends nothing",
  elsewhere: "a selection elsewhere on the page is not counted",
  noClipboard: "a refused clipboard says so and still shows the report",
}

/** Every check this file answers, by name. */
export const phoneChecks = [...Object.values(N), ...sequences.map(sequenceCheck)]

// Under the `timeout` that tests/suite/docs.js gives this process.
const WATCHDOG_MS = 240000

// The page's sizes in CSS pixels, as in main.ts.
const ROW = 22
const ADVANCE = 9.6
const PAD = 8
const HANDLE = 8
const SELECT_MAX = 1536

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
/** The characters on a row of a canvas this wide. */
const colsIn = (width) => Math.floor((width - 2 * PAD) / ADVANCE)
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Waits as `wait` does, and tells by how much the slowest wait, with what was done before it, overran. */
const startPace = () => {
  let last = performance.now()
  let late = 0
  return {
    late: () => late,
    wait: async (ms) => {
      await wait(ms)
      const now = performance.now()
      late = Math.max(late, now - last - ms)
      last = now
    },
  }
}

const within = (what, ms, promise) => {
  let timer
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${what} took more than ${ms} ms`)), ms)
  })
  return Promise.race([promise, late]).finally(() => clearTimeout(timer))
}

/** Records a check from `[what, got, wanted]` rows: it passes when each pair is equal. */
const compare = (record, name, rows) => {
  const wrong = rows.filter(([, got, wanted]) => !same(got, wanted))
  record(
    name,
    rows.length > 0 && wrong.length === 0,
    wrong.map(([what, got, wanted]) => `${what}: got ${JSON.stringify(got)}, wanted ${JSON.stringify(wanted)}`).join("\n")
  )
}

// ---- What needs no browser --------------------------------------------------------

const pureChecks = (record) => {
  compare(record, N.edits, [
    ["a letter put in", editBetween("ac", "abc"), { from: 1, to: 1, text: "b" }],
    ["a letter taken out", editBetween("abc", "ac"), { from: 1, to: 2, text: "" }],
    ["a doubled letter", editBetween("aa", "aaa"), { from: 2, to: 2, text: "a" }],
    ["a doubled letter taken out", editBetween("aaa", "aa"), { from: 2, to: 3, text: "" }],
    // 😀 and 😁 share their first half, 😀 and 🈀 their second.
    ["an emoji with the same first half", editBetween("😀", "😁"), { from: 0, to: 2, text: "😁" }],
    ["an emoji with the same second half", editBetween("x😀", "x🈀"), { from: 1, to: 3, text: "🈀" }],
  ])

  const encode = (text) => new TextEncoder().encode(text)
  const lines = encode("aaa\nbbb\nccc\nddd\neee")
  const long = encode("é".repeat(100))
  const cut = windowAround(long, 100, 100, 21)
  // Whether there is text to delete on each side, and the size keeps to the cap.
  const around = (before, after) => {
    const at = before.length
    const { start, end } = windowAround(encode(before + after), at, at, BOX_CAP)
    return [start < at, end > at, end - start <= BOX_CAP]
  }
  compare(record, N.windows, [
    ["a text that fits", windowAround(lines, 9, 9, 100), { start: 0, end: 19 }],
    ["one line each side", windowAround(lines, 9, 9, 11), { start: 4, end: 15 }],
    ["no room for a second line", windowAround(lines, 9, 9, 5), { start: 8, end: 11 }],
    ["the text's first line", windowAround(lines, 0, 0, 7), { start: 0, end: 7 }],
    ["the text's last line", windowAround(lines, 19, 19, 7), { start: 12, end: 19 }],
    ["an empty text", windowAround(encode(""), 0, 0, 7), { start: 0, end: 0 }],
    ["a long line is cut between characters", [cut.start % 2, cut.end % 2], [0, 0]],
    ["and stays in the cap", cut.end - cut.start <= 21 && cut.start < 100 && cut.end > 100, true],
    ["after a line that does not fit", around(`${"x".repeat(3000)}\n`, "yyy"), [true, true, true]],
    ["between two that fit only alone", around(`${"x".repeat(1100)}\n`, "y".repeat(1100)), [true, true, true]],
    ["before a line that does not fit", around("aaa", `\n${"x".repeat(3000)}`), [true, true, true]],
    ["at the start of a line as long as the cap", around("aaa\n", "x".repeat(BOX_CAP)), [true, true, true]],
    ["at the end of a line as long as the cap", around("x".repeat(BOX_CAP), "\naaa"), [true, true, true]],
  ])

  const keyboardOpen = { height: 500, offsetTop: 60, scale: 1 }
  compare(record, N.edge, [
    ["open", stageFor(true, 844, keyboardOpen), { top: 60, height: 500 }],
    ["closed, with a wrong offset left behind", stageFor(false, 844, keyboardOpen), { top: 0, height: null }],
    ["only the browser's bars", stageFor(true, 844, { ...keyboardOpen, height: 760 }), { top: 0, height: null }],
    ["zoomed in, no keyboard", stageFor(true, 844, { height: 422, offsetTop: 60, scale: 2 }), { top: 0, height: null }],
    ["pulled past the top", stageFor(true, 844, { ...keyboardOpen, offsetTop: -9 }), { top: 0, height: 500 }],
    ["no visualViewport", stageFor(true, 844, null), { top: 0, height: null }],
  ])

  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)"
  const android = "Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko)"
  const tally = startTally()
  tally.add({ type: "input", inputType: "insertText", data: "secret" })
  tally.add({ type: "input", inputType: "insertText", data: "secret" })
  tally.add({ type: "input", inputType: "" })
  tally.add({ type: "blur" })
  const about = { commit: "c0", userAgent: iphone, screen: { width: 1, height: 2, ratio: 3 } }
  compare(record, N.browsers, [
    ["Safari", browserIn(`${iphone} Version/26.0 Mobile/15E148 Safari/604.1`), "Safari 26.0"],
    ["Chrome for iOS", browserIn(`${iphone} CriOS/150.0.1 Mobile/15E148 Safari/604.1`), "Chrome for iOS 150.0.1"],
    ["Firefox for iOS", browserIn(`${iphone} FxiOS/140.0 Mobile/15E148 Safari/605.1.15`), "Firefox for iOS 140.0"],
    ["Chrome", browserIn(`${android} Chrome/150.0.0.0 Mobile Safari/537.36`), "Chrome 150.0.0.0"],
    [
      "Samsung Internet",
      browserIn(`${android} SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36`),
      "Samsung Internet 29.0",
    ],
    ["Edge", browserIn(`${android} Chrome/150.0.0.0 Mobile Safari/537.36 EdgA/150.0.1`), "Edge 150.0.1"],
    ["Firefox", browserIn("Mozilla/5.0 (Android 16; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0"), "Firefox 140.0"],
    ["another", browserIn("curl/8"), "unknown browser"],
    // As the plan has it: the lines, and not how they were pasted.
    ["what passes for pasting", CHECKS.find(({ name }) => name === "Paste")?.passes, "They arrive whole."],
    ["the events", tally.lines(), ["  blur: 1", "  input insertText: 2", "  input untyped: 1"]],
    [
      "a report with no answers",
      reportOf(CHECKS.map(() => null), { ...about, tally: [], times: [["Times", ["  ms: 1"]]] }).split("\n"),
      [
        "nish phone test",
        "Commit: c0",
        "Browser: unknown browser, iPhone OS 18_5",
        "Screen: 1x2 at 3x",
        "",
        ...CHECKS.map((check, i) => `${i + 1}. ${check.name}: not answered`),
        "",
        "Events:",
        "  none",
        "",
        "Times:",
        "  ms: 1",
        "",
      ],
    ],
  ])
}

/** The figure in a line of the report: NaN for one that is not known, so that its check fails and not the run. */
const figureIn = (line) => Number(/: (.+)$/.exec(line)[1])

const timesCheck = (record) => {
  /** A box, its watch and a finger on Backspace. `behind` is how late the page is told of a key. */
  const startHold = () => {
    const handlers = {}
    const box = {
      value: "x".repeat(200),
      addEventListener: (kind, handler) => {
        handlers[kind] = handler
      },
    }
    let now = 1e6
    let late = 0
    const watch = watchBackspace(box, () => now + late)
    const press = (after, characters, { key = "Backspace", behind = 0, inputs = 1 } = {}) => {
      now += after
      late = behind
      if (key !== null) {
        handlers.keydown({ type: "keydown", key, timeStamp: now })
      }
      for (let i = 0; i < inputs; i++) {
        box.value = characters < 0 ? `${box.value}y` : box.value.slice(characters)
        handlers.input({ timeStamp: now + behind + i })
      }
    }
    return { box, watch, press }
  }
  const lines = (...counts) =>
    [
      "deletions",
      "characters taken",
      "most characters at once",
      "ms in all",
      "ms between two at first",
      "ms between two at last",
      "with a key named Backspace",
      "changes to the box by the page",
      "longest wait for the page in ms",
    ].map((what, i) => `  ${what}: ${counts[i]}`)
  const { box, watch, press } = startHold()
  const seen = [["no hold", watch.lines(), lines(0, 0, 0, 0, 0, 0, 0, 0, "not known")]]
  for (const [after, characters, key] of [[0, 1], [400, 1], [100, 1], [100, 1, "Unidentified"], [40, 5], [40, 5], [40, 5]]) {
    press(after, characters, { key })
  }
  const first = lines(7, 19, 5, 720, 100, 40, 6, 0, 0)
  seen.push(["a hold that speeds up", watch.lines(), first])
  // The page's own write after a hold is no part of it, nor of the next.
  box.value = "z".repeat(100)
  press(1000, 1)
  press(50, 1)
  press(50, -1)
  for (let i = 0; i < 6; i++) {
    press(50, 1)
  }
  seen.push(["a pause and a letter each end one", watch.lines(), first])
  box.value = "w".repeat(100)
  press(50, 1)
  press(50, 1)
  seen.push(["the page wrote during one", watch.lines(), lines(8, 8, 1, 350, 50, 50, 8, 1, 0)])

  const pointed = startHold()
  pointed.press(0, 1)
  pointed.watch.pointed()
  pointed.press(50, 1)
  pointed.press(50, 1)
  seen.push(["the page moved the cursor during one", pointed.watch.lines(), lines(3, 3, 1, 100, 50, 50, 3, 1, 0)])

  // The keys come evenly, and the page is told of the third 700 ms late and of the next two still late.
  const stalled = startHold()
  for (const behind of [0, 0, 700, 650, 600, 0]) {
    stalled.press(50, 1, { behind })
  }
  seen.push(["the page stalled during one", stalled.watch.lines(), lines(6, 6, 1, 250, 50, 50, 6, 0, 700)])

  // Two deletions a key, and the page is told of all of them at once.
  const doubled = startHold()
  for (const behind of [800, 750, 700, 650]) {
    doubled.press(50, 1, { behind, inputs: 2 })
  }
  seen.push(["two inputs a key while the page stalled", doubled.watch.lines(), lines(8, 8, 1, 151, 1, 49, 4, 0, 800)])

  const keyless = startHold()
  for (let i = 0; i < 3; i++) {
    keyless.press(50, 1, { key: null, behind: 20 })
  }
  seen.push(["no keys told of", keyless.watch.lines(), lines(3, 3, 1, 100, 50, 50, 0, 0, "not known")])

  /** The figures for frames given as the time since the one before, the text's place and what scrolls it. */
  const timed = (list) => {
    const frames = watchFrames()
    let time = 0
    for (const [ms, at, scrolling] of list) {
      time += ms
      frames.see(time, at, scrolling)
    }
    return frames.lines(3).map((line) => figureIn(line))
  }
  const rests = (count, at, scrolling) => Array.from({ length: count }, () => [16, at, scrolling])
  const steady = Array.from({ length: 19 }, (_, i) => [16, i + 1, 2])
  seen.push(
    [
      "every frame moves the text",
      timed([[100, 0, 2], [500, 0, 2], ...steady, [90, 20, 2], [300, 20, 2], [5000, 21, 2]]),
      [21, 16, 90, 1000, 5000, 0, 3],
    ],
    [
      "one frame in seven does",
      timed([[100, 0, 1], ...Array.from({ length: 10 }, (_, i) => [...rests(6, i, 1), [16, i + 1, 1]]).flat()]),
      [10, 112, 112, 112, 16, 0, 3],
    ],
    [
      "a finger rests, a coast stands still, and typing moves the text",
      timed([
        [100, 0, 0],
        [16, 1, 1],
        [16, 2, 1],
        ...rests(20, 2, 1),
        [16, 3, 1],
        [16, 4, 2],
        ...rests(12, 4, 2),
        [16, 5, 2],
        [16, 6, 0],
        [16, 20, 0],
        [16, 30, 0],
        [16, 31, 1],
      ]),
      [6, 16, 208, 208, 16, 1, 3],
    ],
    ["one frame is slow", timed([[100, 0, 0], [16, 1, 1], [400, 2, 1]]), [2, 16, 400, 400, 400, 0, 3]],
    [
      "one frame is slow, and the text stands still on it and beside it",
      timed([[100, 0, 0], [16, 1, 1], [16, 1, 1], [300, 1, 1], [16, 2, 1]]),
      [2, 16, 332, 332, 300, 0, 3],
    ],
    [
      "a finger rests while every frame is slow",
      timed([[100, 0, 0], [16, 1, 1], ...Array.from({ length: 4 }, () => [100, 1, 1]), [16, 2, 1]]),
      [1, 16, 16, 16, 100, 1, 3],
    ]
  )
  compare(record, N.times, seen)
}

// ---- What runs in the page ---------------------------------------------------------

/** Set in the page before its own scripts: a canvas that can be read back, and `kit`. */
export const pageKit = () => {
  // SwiftShader loses its device when a canvas is configured on it, so the page
  // draws into a texture of ours instead; see also tests/gfx/chromium.js.
  // It counts the times that ours is emptied, as the browser empties its own.
  const frame = { texture: null, emptied: 0 }
  const real = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
    if (kind !== "webgpu") {
      return real.call(this, kind, ...rest)
    }
    return {
      configure: ({ device, format, viewFormats = [] }) => {
        frame.emptied++
        frame.texture?.destroy()
        frame.device = device
        frame.format = format
        frame.texture = device.createTexture({
          size: [this.width, this.height],
          format,
          usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
          viewFormats,
        })
      },
      unconfigure: () => {},
      getCurrentTexture: () => frame.texture,
    }
  }

  const box = () => document.getElementById("box")
  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()))
  const rest = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  const decode = (bytes) => new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes)
  const text = () => {
    const { module } = globalThis.phoneTest
    return decode(module.views().storage.TEXT.slice(0, module.textLength()))
  }
  const before = (at) => {
    const { module } = globalThis.phoneTest
    return decode(module.views().storage.TEXT.slice(0, at))
  }

  const state = () => {
    const { module } = globalThis.phoneTest
    const canvas = document.getElementById("text")
    const scale = canvas.width / canvas.clientWidth
    return {
      anchor: module.selectionAnchor(),
      head: module.selectionHead(),
      scrolled: module.scrolled() / scale,
      x: module.cursorX() / scale,
      y: module.cursorY() / scale,
      height: document.getElementById("stage").clientHeight,
      width: canvas.clientWidth,
      arena: module.views().storage.ARENA[0],
      focused: document.activeElement === box(),
      stage: [document.getElementById("stage").style.transform, document.getElementById("stage").style.height],
    }
  }

  /** Makes the text `value`, with the cursor at its one `|`. */
  const open = async (value) => {
    const { module, mirror } = globalThis.phoneTest
    const at = value.indexOf("|")
    const bytes = new TextEncoder().encode(value.slice(0, at) + value.slice(at + 1))
    const place = new TextEncoder().encode(value.slice(0, at)).length
    module.views().storage.INPUT.set(bytes)
    if (module.edit(0, module.textLength(), bytes.length) !== 1 || module.chooseRange(place, place) !== 1) {
      throw new Error("the text was refused")
    }
    mirror.refresh()
    box().focus({ preventScroll: true })
    await nextFrame()
  }

  // Writes made by the page while a word is composed; `setRangeText` below is the
  // keyboard's own hand and is not one of them.
  const writes = { composing: false, count: 0, all: 0, cursor: 0 }
  const watchWrites = () => {
    const value = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")
    Object.defineProperty(box(), "value", {
      get: () => value.get.call(box()),
      set: (next) => {
        writes.count += writes.composing ? 1 : 0
        writes.all++
        value.set.call(box(), next)
      },
    })
    const place = HTMLTextAreaElement.prototype.setSelectionRange
    box().setSelectionRange = (...range) => {
      writes.cursor++
      place.apply(box(), range)
    }
    box().addEventListener("compositionstart", () => (writes.composing = true), { capture: true })
    box().addEventListener("compositionend", () => (writes.composing = false), { capture: true })
    box().addEventListener("blur", () => (writes.composing = false), { capture: true })
  }

  /** What a keyboard does for one input: the box changes, and then it is told. */
  const input = (over, data, inputType) => {
    const to = box().selectionEnd
    const from = over > 0 ? Math.max(0, to - over) : box().selectionStart
    box().setRangeText(data, from, to, "end")
    box().dispatchEvent(new InputEvent("input", { inputType, data, bubbles: true, isComposing: writes.composing }))
  }

  const composition = (type, data) => box().dispatchEvent(new CompositionEvent(type, { data, bubbles: true }))

  const compose = async ({ compose: parts, over = 0, commit = "end", late }) => {
    composition("compositionstart", "")
    let had = over
    for (const part of parts) {
      input(had, part, "insertCompositionText")
      had = part.length
      await nextFrame()
    }
    const word = parts[parts.length - 1]
    if (commit === "again") {
      input(had, "", "deleteCompositionText")
      input(0, word, "insertFromComposition")
    }
    composition("compositionend", late ?? word)
    if (commit === "late") {
      input(had, late, "insertText")
    }
  }

  const replay = async (steps) => {
    for (const step of steps) {
      if (step.compose !== undefined) {
        await compose(step)
      } else if (step.keys !== undefined) {
        for (const key of step.keys) {
          input(0, key, "insertText")
          await nextFrame()
        }
      } else if (step.insert !== undefined) {
        input(step.over ?? 0, step.insert, step.as ?? "insertText")
      } else if (step.delete !== undefined) {
        for (let i = 0; i < (step.times ?? 1); i++) {
          input(step.delete, "", step.as ?? "deleteContentBackward")
          await nextFrame()
        }
      } else {
        const at = box().selectionStart + step.move
        box().setSelectionRange(at, at)
      }
      await nextFrame()
    }
  }

  /** The text with its cursor, and whether the box holds the same round its own. */
  const settled = async () => {
    // Past the mirror's rest, after which the box is filled again.
    await rest(350)
    const { anchor, head } = state()
    const start = before(head)
    const end = text().slice(start.length)
    const { value, selectionStart } = box()
    return {
      text: anchor === head ? `${start}|${end}` : `a selection from ${anchor} to ${head}`,
      boxed: start.endsWith(value.slice(0, selectionStart)) && end.startsWith(value.slice(selectionStart)),
      size: new TextEncoder().encode(value).length,
    }
  }

  /** The pixels of the canvas, and how to find one. */
  const pixels = async () => {
    const { device, texture } = frame
    const { width, height } = texture
    const bytesPerRow = Math.ceil((width * 4) / 256) * 256
    const buffer = device.createBuffer({
      size: bytesPerRow * height,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
    })
    const encoder = device.createCommandEncoder()
    encoder.copyTextureToBuffer({ texture }, { buffer, bytesPerRow }, [width, height])
    device.queue.submit([encoder.finish()])
    await buffer.mapAsync(GPUMapMode.READ)
    const bytes = new Uint8Array(buffer.getMappedRange()).slice()
    buffer.destroy()
    return { bytes, bytesPerRow, width, height }
  }

  /** How many rows of the canvas's pixels are not those of `had`. */
  const rowsChanged = (had, got) => {
    let changed = 0
    for (let y = 0; y < got.height; y++) {
      const start = y * got.bytesPerRow
      const end = start + got.width * 4
      const row = got.bytes.subarray(start, end)
      changed += had.bytes.subarray(start, end).every((value, i) => value === row[i]) ? 0 : 1
    }
    return changed
  }

  /** For each cell of the first `rows` rows, whether anything is drawn in it. */
  const ink = async (rows, cols, cell) => {
    const { bytes, bytesPerRow, width } = await pixels()
    const scale = width / document.getElementById("text").clientWidth
    const paper = [...bytes.subarray(0, 3)]
    const answer = []
    for (let row = 0; row < rows; row++) {
      let line = ""
      for (let col = 0; col < cols; col++) {
        let seen = false
        // The middle of the cell, since a neighbour's edge can lean into it.
        const left = Math.round((cell.pad + (col + 0.2) * cell.advance) * scale)
        const right = Math.round((cell.pad + (col + 0.8) * cell.advance) * scale)
        const top = Math.round((cell.pad + row * cell.row) * scale)
        for (let y = top; y < top + cell.row * scale; y++) {
          for (let x = left; x < right; x++) {
            const at = y * bytesPerRow + x * 4
            seen ||= paper.some((value, i) => Math.abs(bytes[at + i] - value) > 24)
          }
        }
        line += seen ? "#" : " "
      }
      answer.push(line.trimEnd())
    }
    return { rows: answer, format: frame.format }
  }

  globalThis.kit = {
    box,
    ink,
    composition,
    input,
    emptied: () => frame.emptied,
    nextFrame,
    open,
    pixels,
    replay,
    rest,
    rowsChanged,
    settled,
    state,
    text,
    watchWrites,
    writes
  }
}

/** A `visualViewport` the test can move, since no keyboard opens in headless Chromium. */
const standInViewport = () => {
  const viewport = Object.assign(new EventTarget(), { width: innerWidth, height: innerHeight, offsetTop: 0, scale: 1 })
  Object.defineProperty(window, "visualViewport", { value: viewport })
  globalThis.moveViewport = (change, kinds = ["resize", "scroll"]) => {
    Object.assign(viewport, change)
    for (const kind of kinds) {
      viewport.dispatchEvent(new Event(kind))
    }
  }
}

/** A 144 Hz screen by its frames' times. `onFrame` is told each one's when it is over. */
const fastScreen = () => {
  const real = globalThis.requestAnimationFrame.bind(globalThis)
  let last = -1
  let now = 0
  globalThis.requestAnimationFrame = (callback) =>
    real((time) => {
      if (time !== last) {
        last = time
        globalThis.onFrame?.(now)
        now += globalThis.frameTook ?? 1000 / 144
      }
      callback(now)
    })
}

// ---- The checks --------------------------------------------------------------------

const browserChecks = async (record, browser, url, head) => {
  const open = async (...scripts) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      permissions: ["clipboard-read", "clipboard-write"],
    })
    const page = await context.newPage()
    const errors = []
    page.on("pageerror", (error) => errors.push(String(error)))
    for (const script of [pageKit, ...scripts]) {
      await page.addInitScript(script)
    }
    await page.goto(`${url}phone-test/`, { timeout: 30000 })
    await page
      .waitForFunction(() => document.documentElement.dataset.ready === "true", null, { timeout: 30000 })
      .catch(async () => {
        throw new Error(`the page did not start: ${await page.textContent("#status")}\n${errors.join("\n")}`)
      })
    await page.evaluate(() => globalThis.kit.watchWrites())
    const cdp = await context.newCDPSession(page)
    const send = (what, method, params) => within(what, 10000, cdp.send(method, params))
    const touch = (type, ...points) =>
      send(type, "Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y]) => ({ x, y })) })
    const state = () => page.evaluate(() => globalThis.kit.state())
    return { context, page, send, state, touch }
  }

  // Leaves time after the landing and before the lift, as a finger does: a move
  // read in the landing's own frame counts as where the finger landed, and
  // `GfxDrag` drops one read in the lift's. Returns how late the slowest of it was.
  const drag = async ({ touch }, [x0, y0], [x1, y1], { steps = 12, hold = 60, settle = 100 } = {}) => {
    const pace = startPace()
    await touch("touchStart", [x0, y0])
    await pace.wait(hold)
    for (let i = 1; i <= steps; i++) {
      await touch("touchMove", [x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps])
      await pace.wait(16)
    }
    await pace.wait(settle)
    await touch("touchEnd")
    await pace.wait(100)
    return pace.late()
  }

  /** The report's counts, by section and by what each is of. */
  const reported = async (page) => {
    const text = await page.evaluate(() => {
      document.getElementById("copy").click()
      const report = document.getElementById("report")
      report.hidden = true
      return report.textContent
    })
    const [events, ours, theirs, scrolling] = text
      .split("\n\n")
      .slice(2)
      .map((section) =>
        Object.fromEntries(
          [...section.matchAll(/^ {2}(.+): (.+)$/gm)].map(([, what, count]) => [what, Number(count)])
        )
      )
    return { events, ours, theirs, scrolling }
  }
  // What `N.tells` compares, from more than one page.
  const told = []

  /** Waits until the coasting is over. */
  const still = async ({ state }) => {
    let had = -1
    for (let i = 0; i < 100; i++) {
      const { scrolled } = await state()
      if (scrolled === had) {
        return
      }
      had = scrolled
      await wait(100)
    }
    throw new Error("the text never stopped coasting")
  }

  /**
   * What `swipe` saw, from its first try that kept its pace, or its third. The
   * page remembers a finger's speed for about 40 ms, so a swipe that a busy
   * machine held up is not the flick the check is about, whatever it shows.
   */
  const whileCoasting = async (swipe) => {
    let got = await swipe()
    for (let i = 0; i < 2 && got.late > 50; i++) {
      got = await swipe()
    }
    return got
  }

  const tapAt = async ({ touch }, x, y, hold = 40) => {
    await touch("touchStart", [x, y])
    await wait(hold)
    await touch("touchEnd")
    await wait(150)
  }

  const movedPictureCheck = async (main) => {
    const { page, state } = main
    // Letters that reach high and low, and a selection from the fifteenth row to the nineteenth.
    const line = "\u00c5gjpqy_l\n"
    const bytes = new TextEncoder().encode(line).length
    const [anchor, end] = [14 * bytes, 18 * bytes + 5]
    await page.evaluate(
      async ([text, ...places]) => {
        await globalThis.kit.open(`|${text}`)
        globalThis.phoneTest.module.chooseRange(...places)
        await globalThis.kit.rest(100)
      },
      [line.repeat(80), anchor, end]
    )
    const look = () =>
      page.evaluate(async () => {
        const { module } = globalThis.phoneTest
        return { painted: module.views().storage.PAINTED[0], at: Math.round(module.scrolled()) }
      })
    /** How many rows of pixels change when all of it is painted again. */
    const repainted = () =>
      page.evaluate(
        async (places) => {
          const { kit, phoneTest } = globalThis
          const { PAINTED } = phoneTest.module.views().storage
          const had = await kit.pixels()
          const before = PAINTED[0]
          // Another choice and back, both in sight, so that nothing scrolls.
          phoneTest.module.chooseRange(places[0], places[0])
          phoneTest.module.chooseRange(...places)
          for (let i = 0; i < 100 && PAINTED[0] === before; i++) {
            await kit.nextFrame()
          }
          return { changed: kit.rowsChanged(had, await kit.pixels()), painted: PAINTED[0] - before - had.height }
        },
        [anchor, end]
      )
    // Right of every letter and handle. The finger is led by where the text is,
    // since how far a drag gets depends on which frame saw the finger move.
    const move = async (by) => {
      const had = await look()
      const target = (await state()).scrolled + by
      let y = 300
      await main.touch("touchStart", [330, y])
      await wait(60)
      for (let i = 0; i < 40; i++) {
        const left = target - (await state()).scrolled
        if (Math.abs(left) < 1) {
          break
        }
        y -= Math.sign(left) * Math.min(Math.abs(left), 12)
        await main.touch("touchMove", [330, y])
        await wait(50)
      }
      await wait(100)
      await main.touch("touchEnd")
      await still(main)
      const got = await look()
      return { by, moved: got.at - had.at, painted: got.painted - had.painted, whole: await repainted() }
    }
    const seen = [await move(100)]
    // Up to where the row above the first whole one shows only in the space over the text.
    const { scrolled } = await state()
    seen.push(await move((Math.floor(scrolled / ROW) - 2) * ROW + PAD / 2 - scrolled))
    const stopped = (await state()).scrolled % ROW
    seen.push(await move(-30))
    compare(record, N.movedPicture, [
      ["the row over the first", stopped > 0 && stopped < PAD, true],
      ["the ways it went", seen.map(({ moved }) => Math.sign(moved)), seen.map(({ by }) => Math.sign(by))],
      ["the rows painted", seen.map(({ painted }) => painted), seen.map(({ moved }) => Math.abs(moved))],
      ["what painting it all gives", seen.map(({ whole }) => whole), seen.map(() => ({ changed: 0, painted: 0 }))],
    ])
  }

  /** A frame of half a second under a finger and one in a coast, then a finger that rests, then a screen that is behind. */
  const slowFramesCheck = async ({ fast, still, whileCoasting }) => {
    const { page, touch } = fast
    await page.evaluate(() => {
      document.addEventListener(
        "pointerdown",
        ({ pointerId, pointerType, isPrimary }) => {
          globalThis.finger = { pointerId, pointerType, isPrimary }
        },
        { capture: true }
      )
    })
    const frameTakes = (ms) =>
      page.evaluate((took) => {
        globalThis.frameTook = took
      }, ms)
    const go = async (y, by, count) => {
      for (let i = 1; i <= count; i++) {
        await touch("touchMove", [200, y + by * i])
        await wait(16)
      }
      return y + by * count
    }
    const land = async () => {
      await touch("touchStart", [200, 480])
      await wait(40)
      return go(480, -15, 3)
    }
    const scrolling = async () => (await reported(page)).scrolling
    /**
     * What the text coasts, in CSS pixels, after the finger that is down at `y`
     * goes up by a way in each frame, which can take a time of its own, and lifts.
     */
    const dragged = async (y, frames) => {
      await page.evaluate(
        ([from, list]) => {
          const { module } = globalThis.phoneTest
          let at = from
          let next = 0
          const send = (type) =>
            document.querySelector("canvas").dispatchEvent(
              new PointerEvent(type, {
                ...globalThis.finger,
                clientX: 200,
                clientY: at,
                bubbles: true,
                cancelable: true,
              })
            )
          return new Promise((resolve) => {
            globalThis.onFrame = () => {
              const [by, took] = list[next++] ?? []
              globalThis.frameTook = took
              if (by === undefined) {
                globalThis.lifted = module.scrolled()
                send("pointerup")
                globalThis.onFrame = undefined
                resolve()
              } else if (by !== 0) {
                at -= by
                send("pointermove")
              }
            }
          })
        },
        [y, frames]
      )
      await touch("touchEnd")
      await still(fast)
      return page.evaluate(() => (globalThis.phoneTest.module.scrolled() - globalThis.lifted) / 2)
    }
    const before = await scrolling()

    const swipe = async () => {
      await page.evaluate(() => globalThis.kit.open(`|${"some words\n".repeat(300)}`))
      const pace = startPace()
      const y = await land()
      await page.evaluate(() => {
        const { module } = globalThis.phoneTest
        // Not while the finger could still be a long press, which half a second makes it.
        if (module.scrolling() !== 1) {
          throw new Error("the finger does not scroll the text")
        }
        globalThis.thrown = { from: module.scrolled(), had: module.scrolled(), most: 0 }
        globalThis.onFrame = () => {
          const { thrown } = globalThis
          const at = module.scrolled()
          if (globalThis.frameTook === 500) {
            thrown.shown()
          }
          globalThis.frameTook = thrown.slow ? 500 : undefined
          thrown.slow = false
          if (module.scrolling() === 1) {
            thrown.most = Math.max(thrown.most, at - thrown.had)
            thrown.from = at
          }
          thrown.had = at
        }
      })
      const last = await go(y, -25, 9)
      // The frame that shows the last move is the slow one, whichever that is,
      // and the finger lifts after it.
      await page.evaluate(() => {
        const { thrown } = globalThis
        thrown.done = new Promise((resolve) => {
          thrown.shown = resolve
        })
        const slow = () => {
          thrown.slow = true
        }
        document.addEventListener("pointermove", slow, { once: true, capture: true })
      })
      await go(last, -50, 1)
      await within("showing the finger's last move", 10000, page.evaluate(() => globalThis.thrown.done))
      await touch("touchEnd")
      await pace.wait(100)
      await still(fast)
      const seen = await page.evaluate(() => {
        globalThis.onFrame = undefined
        const { from, most } = globalThis.thrown
        return { from, most, over: globalThis.phoneTest.module.scrolled() }
      })
      // A finger that no frame saw move before it lifted threw nothing.
      const late = seen.over > seen.from ? pace.late() : Number.POSITIVE_INFINITY
      return { late, went: seen.over - seen.from, most: seen.most }
    }
    const { went, most } = await whileCoasting(swipe)
    // A coast goes 60 times a speed, and half a second is 60 of the steps that a speed is over.
    record(N.thrown, went > most * 0.1 && went <= most * 1.05, `${went} after a frame of at most ${most}`)

    // A finger at 2 pixels a frame of 1000 / 144 ms. The page is stuck for 36 of
    // them, and the frame after has all that way in it.
    await land()
    const coast = await dragged(435, [...Array.from({ length: 30 }, () => [2]), [0, 250], [72]])
    // 2.4 pixels a step of 1000 / 120 ms, and 60 times that.
    record(N.lateMove, coast > 72 && coast < 288, `${coast}, where 144 is the finger's own speed`)

    await go(await land(), -25, 10)
    await touch("touchEnd")
    await still(fast)
    await touch("touchStart", [200, 300])
    await wait(40)
    const back = await dragged(300, [[-20], [-1], [-1]])
    record(N.freshWay, back < 0, `${back}, where less than 0 is the finger's way`)

    const flick = await land()
    await page.evaluate(() => {
      const { module } = globalThis.phoneTest
      let coasted = 0
      globalThis.onFrame = () => {
        if (globalThis.frameTook === 500) {
          globalThis.onFrame = undefined
          globalThis.frameTook = undefined
        } else if (module.scrolling() === 2 && ++coasted === 5) {
          globalThis.frameTook = 500
        }
      }
    })
    await go(flick, -25, 10)
    await touch("touchEnd")
    await still(fast)
    const slow = await scrolling()

    const y = await land()
    await frameTakes(50)
    await wait(600)
    await frameTakes(undefined)
    await go(y, -15, 3)
    await wait(100)
    await touch("touchEnd")
    await still(fast)
    const rested = await scrolling()

    await page.evaluate(() => {
      globalThis.workDone = GPUQueue.prototype.onSubmittedWorkDone
      GPUQueue.prototype.onSubmittedWorkDone = function () {
        return globalThis.workDone.call(this).then(() => globalThis.kit.rest(250))
      }
    })
    await go(await land(), -15, 10)
    await touch("touchEnd")
    await page.evaluate(() => {
      GPUQueue.prototype.onSubmittedWorkDone = globalThis.workDone
    })
    await still(fast)
    const behind = await scrolling()

    const [longest, stops, skipped] = [
      "ms for the longest",
      "stops with the finger down",
      "turns skipped while the screen was behind",
    ]
    told.push(
      ["the scrolls so far", before.moves > 0 && before[longest] < 500, true],
      ["a frame of half a second", slow[longest] >= 500, true],
      ["a finger that rests", rested[stops] > slow[stops], true],
      ["a screen that is behind", behind[skipped] >= rested[skipped] + 3, true]
    )
  }

  const narrowCheck = async ({ page }) => {
    const places = await page.evaluate(async () => {
      const { module } = globalThis.phoneTest
      await globalThis.kit.open(`${"some words\n".repeat(50)}|${"some words\n".repeat(50)}`)
      // As a keyboard that slides over most of the page changes it, a frame each.
      return [30, 36, 30, 36, 30].map((sight) => {
        module.setSight(sight)
        return module.scrolled()
      })
    })
    compare(record, N.narrow, [
      ["where the text is", places, places.map(() => places[0])],
      ["it is scrolled", places[0] > 0, true],
    ])
  }

  const asideCheck = async ({ second, tapAt }) => {
    const { page } = second
    await page.evaluate(() => globalThis.moveViewport({ height: innerHeight, offsetTop: 0 }))
    const placed = () => page.evaluate(() => getComputedStyle(document.getElementById("stage")).position)
    const tapped = []
    for (const line of [6, 8]) {
      // Where the text would lie if it stuck to the top.
      const [x, y] = await page.evaluate((i) => {
        document.getElementById("plain").focus({ preventScroll: true })
        const answer = document.querySelector(`input[name="check-${i}"]`)
        window.scrollBy(0, answer.getBoundingClientRect().top - 60)
        const { left, top, width, height } = answer.getBoundingClientRect()
        return [left + width / 2, top + height / 2]
      }, line)
      await wait(200)
      await tapAt(second, x, y)
      tapped.push(await page.evaluate((i) => document.querySelector(`input[name="check-${i}"]`).checked, line))
    }
    const after = await placed()
    await page.evaluate(() => window.scrollTo(0, 0))
    await wait(200)
    const back = await placed()
    await page.evaluate(() => {
      document.getElementById("plain").focus()
      globalThis.kit.box().focus({ preventScroll: true })
    })
    compare(record, N.aside, [
      ["the answers tapped", tapped, [true, true]],
      ["the text after them", after, "relative"],
      ["the text once the page is at the top", back, "sticky"],
      ["the text once it is used", await placed(), "sticky"],
    ])
  }

  const noFlashCheck = async ({ second, tapAt }) => {
    const { page } = second
    await page.evaluate(() => {
      globalThis.moveViewport({ height: innerHeight, offsetTop: 0 })
      return globalThis.kit.open(`|${"some words\n".repeat(80)}`)
    })
    await tapAt(second, PAD + 3 * ADVANCE, PAD + 2.5 * ROW)
    const got = await page.evaluate(async () => {
      const { kit, moveViewport } = globalThis
      const box = kit.box()
      const keyboard = async (height) => {
        moveViewport({ height })
        await kit.rest(200)
      }
      // As Android does it: the window and its focused element are told, and
      // the element is still the active one.
      const page = (hidden) => {
        Object.defineProperty(document, "visibilityState", { value: hidden ? "hidden" : "visible", configurable: true })
        for (const target of [box, window]) {
          target.dispatchEvent(new FocusEvent(hidden ? "blur" : "focus"))
        }
        document.dispatchEvent(new Event("visibilitychange"))
      }
      await keyboard(300)
      const had = await kit.pixels()
      const first = kit.emptied()
      const seen = []
      const look = async (what) => {
        seen.push([what, kit.emptied() - first, kit.rowsChanged(had, await kit.pixels())])
      }
      box.blur()
      await keyboard(innerHeight)
      await look("the box left")
      box.focus({ preventScroll: true })
      await keyboard(300)
      await look("the box again")
      page(true)
      await keyboard(innerHeight)
      await look("the page left")
      page(false)
      await keyboard(300)
      await look("the page again")
      delete document.visibilityState
      return seen
    })
    compare(
      record,
      N.noFlash,
      got.map(([what, ...changes]) => [`${what}: times emptied, rows changed`, changes, [0, 0]])
    )
  }

  const gestureChecks = async ({ main, page, state, drag, still, tapAt, put }) => {
    const cols = colsIn(390)
    const width = ({ anchor, head }) => Math.abs(head - anchor)

    await put(`|${"x".repeat(cols * 4)}`)
    await tapAt(main, PAD + 30 * ADVANCE, PAD + 1.5 * ROW)
    const from = await state()
    await drag(main, [40, 200], [40 + 25 * ADVANCE, 200], { steps: 20 })
    const end = await state()
    compare(record, N.edgeOfRow, [
      ["the start", from.head, cols + 30],
      ["the end", end.head, 2 * cols - 1],
      ["the row", end.y, from.y],
    ])

    {
      // `abcd` is the first word of a row that wraps.
      await put(`|abcd ${"x".repeat(cols * 2)}`)
      await tapAt(main, PAD + 1.5 * ADVANCE, PAD + 0.5 * ROW, 700)
      const word = await state()
      const y = PAD + ROW + HANDLE
      await drag(main, [PAD + 4 * ADVANCE, y], [PAD + cols * ADVANCE, y], { steps: 24 })
      const whole = await state()
      compare(record, N.farEnd, [
        ["the word", [word.anchor, word.head], [0, 4]],
        ["the whole row", [whole.anchor, whole.head], [0, cols]],
      ])
    }

    {
      const pastEnd = [PAD + cols * ADVANCE + 2, PAD + 0.5 * ROW]
      await put(`${"x".repeat(cols - 1)}-${"y".repeat(cols)}|`)
      await tapAt(main, ...pastEnd)
      const tapped = await state()
      await tapAt(main, ...pastEnd, 700)
      const held = await state()
      compare(record, N.rowEnds, [
        ["the tap", [tapped.anchor, tapped.head], [cols - 1, cols - 1]],
        ["the long press", [held.anchor, held.head], [cols - 1, cols]],
      ])
    }

    {
      const rows = []
      // Three bytes to a letter, so that the cap falls inside one.
      for (const [letter, size] of [
        ["z", 1],
        ["ア", 3],
      ]) {
        await put(`${letter.repeat(1500)}|${letter.repeat(1500)}`)
        const { head, x, y } = await state()
        await tapAt(main, x + ADVANCE / 2, y + ROW / 2, 700)
        const got = await state()
        rows.push(
          [`${letter}: round the finger`, got.anchor < head && head < got.head, true],
          [`${letter}: near the cap and not past it`, width(got) > 1500 && width(got) <= SELECT_MAX, true],
          [`${letter}: whole characters`, [got.anchor % size, got.head % size], [0, 0]]
        )
      }
      compare(record, N.longWord, rows)
    }

    {
      const rows = []
      // Each a text, the cell pressed, and what that selects.
      for (const [what, cell, wanted] of [
        ["a “naïve” word", 5, "naïve"],
        ["wait…what", 6, "what"],
        ["go👍🏽now", 2, "👍🏽"],
        ["go👍🏽now", 1, "go"],
        ["日本、東京", 0, "日本"],
        ["cafe\u0301 bar", 1, "cafe\u0301"],
        ["5 µs", 2, "µs"],
        ["1ª vez", 0, "1ª"],
        ["nº 5", 0, "nº"],
      ]) {
        await put(`|${what}`)
        await tapAt(main, PAD + (cell + 0.5) * ADVANCE, PAD + 0.5 * ROW, 700)
        const { anchor, head } = await state()
        rows.push([`${what}, cell ${cell}`, Buffer.from(what).subarray(anchor, head).toString(), wanted])
      }
      compare(record, N.words, rows)
    }

    await put("|one two three four")
    await tapAt(main, PAD + 5.5 * ADVANCE, PAD + 0.5 * ROW, 700)
    {
      const had = await state()
      // The keyboard put away, which leaves the selection.
      await page.evaluate(() => document.activeElement.blur())
      // Off the handle under the word's end, but within its reach.
      const at = [PAD + 9 * ADVANCE, PAD + ROW + HANDLE]
      await tapAt(main, ...at, 700)
      const held = await state()
      await tapAt(main, ...at)
      const got = await state()
      compare(record, N.tapHandle, [
        ["the word", [had.anchor, had.head], [4, 7]],
        ["the word after a long hold", [held.anchor, held.head], [4, 7]],
        ["no keyboard from the hold", held.focused, false],
        ["the cursor", [got.anchor, got.head], [9, 9]],
        ["a keyboard from the tap", got.focused, true],
      ])
    }

    await put("|one two three four")
    await tapAt(main, PAD + 5.5 * ADVANCE, PAD + 0.5 * ROW, 700)
    {
      const had = await state()
      const handle = [PAD + 7 * ADVANCE, PAD + ROW + HANDLE]
      await drag(main, handle, [handle[0] - 3 * ADVANCE, handle[1]], { steps: 24 })
      const got = await state()
      compare(record, N.meeting, [
        ["the word", [had.anchor, had.head], [4, 7]],
        ["what is left of it", [got.anchor, got.head], [4, 5]],
      ])
    }

    await put(`|${"some words to choose from in a row\n".repeat(400)}`)
    {
      // The last row whose handle is still in sight.
      const { height } = await state()
      const row = Math.floor((height - PAD - ROW - HANDLE - 1) / ROW)
      await tapAt(main, PAD + 6.5 * ADVANCE, PAD + (row + 0.5) * ROW, 700)
      const had = await state()
      const handle = [PAD + 10 * ADVANCE, PAD + (row + 1) * ROW + HANDLE]
      await tapAt(main, ...handle, 700)
      const got = await state()
      // The other handle, which becomes the one that would move.
      await tapAt(main, PAD + 5 * ADVANCE, handle[1], 700)
      const other = await state()
      compare(record, N.resting, [
        ["the other: the selection", [other.anchor, other.head].sort(), [had.anchor, had.head].sort()],
        ["the other: the scroll", other.scrolled, had.scrolled],
        ["by the edge", handle[1] > height - ROW && width(had) === 5, true],
        ["the selection", [got.anchor, got.head], [had.anchor, had.head]],
        ["the scroll", got.scrolled, had.scrolled],
      ])

      const { touch } = main
      // About fifteen rows a second, so some four seconds each way.
      const hold = async (y, far) => {
        await touch("touchMove", [handle[0], y])
        let got = await state()
        for (let tries = 0; tries < 100 && !far(got); tries++) {
          await wait(100)
          got = await state()
        }
        return got
      }
      await touch("touchStart", handle)
      await wait(60)
      await touch("touchMove", [handle[0], handle[1] - 20])
      await wait(60)
      const past = had.scrolled + (SELECT_MAX / 35) * ROW
      const down = await hold(height - 2, (at) => at.scrolled > past && width(at) > SELECT_MAX - 100)
      const up = await hold(2, (at) => at.scrolled < down.scrolled - 20 * ROW && at.head < down.head)
      await touch("touchEnd")
      await wait(100)
      compare(record, N.held, [
        ["down: scrolled past the cap's rows", down.scrolled > past, true],
        ["down: chosen", width(down) > SELECT_MAX - 100 && width(down) <= SELECT_MAX, true],
        ["up: scrolled back", up.scrolled < down.scrolled - 20 * ROW, true],
        ["up: chosen", up.head < down.head && width(up) <= SELECT_MAX, true],
      ])
    }

    {
      const look = async () => {
        const { nextFrame, rest, state } = globalThis.kit
        const { module } = globalThis.phoneTest
        const coasting = [state().scrolled]
        await nextFrame()
        await nextFrame()
        coasting.push(state().scrolled)
        // A line is one row of five bytes: this one is in the middle of the page.
        const middle = 5 * (Math.floor(state().scrolled / 22) + 8)
        module.chooseRange(middle, middle)
        await nextFrame()
        await nextFrame()
        const placed = state()
        await rest(300)
        return { coasting, placed, later: state() }
      }
      const swipe = async () => {
        await put(`|${"line\n".repeat(400)}`)
        const late = await drag(main, [200, 320], [200, 60], { steps: 5, settle: 0 })
        return { late, ...(await page.evaluate(look)) }
      }
      const got = await whileCoasting(swipe)
      compare(record, N.placed, [
        ["it was coasting", got.coasting[1] > got.coasting[0], true],
        ["the cursor in sight", got.placed.y > 0 && got.placed.y + ROW <= got.placed.height, true],
        ["the scroll after", got.later.scrolled, got.placed.scrolled],
      ])
    }

    await put(`|${"some words\n".repeat(40)}`)
    {
      // The page is kept busy, so that no frame runs between the touches.
      const inOneFrame = async (...touches) => {
        const busy = page.evaluate(() => {
          const until = performance.now() + 200
          while (performance.now() < until) {}
        })
        await wait(50)
        // Spaced as fingers are: the page's clock counts eighths of a millisecond.
        const sent = [busy]
        for (const [type, ...points] of touches) {
          sent.push(main.touch(type, ...points))
          await wait(15)
        }
        await Promise.all(sent)
        await wait(150)
        const { anchor, head } = await state()
        return [anchor, head]
      }
      const at = (row, column) => [PAD + column * ADVANCE, PAD + (row + 0.5) * ROW]
      const taps = await inOneFrame(["touchStart", at(2, 2)], ["touchEnd"], ["touchStart", at(9, 5)], ["touchEnd"])
      const fingers = await inOneFrame(["touchStart", at(2, 2)], ["touchStart", at(2, 2), at(4, 3)], ["touchEnd"])
      const last = [9 * 11 + 5, 9 * 11 + 5]
      compare(record, N.quick, [
        ["cursor after two taps", taps, last],
        ["cursor after two fingers", fingers, last],
      ])
    }

    {
      // Told to the page alone and in one go: what it decides before any frame has seen the touch.
      const tell = (...steps) =>
        page.evaluate((all) => {
          const canvas = document.getElementById("text")
          document.activeElement.blur()
          const down = new Map()
          for (const [type, identifier, x, y] of all) {
            const touch = new Touch({ identifier, target: canvas, clientX: x, clientY: y })
            if (type === "touchstart") {
              down.set(identifier, touch)
            } else {
              down.delete(identifier)
            }
            canvas.dispatchEvent(
              new TouchEvent(type, { changedTouches: [touch], touches: [...down.values()], cancelable: true })
            )
          }
          return globalThis.kit.state().focused
        }, steps)
      const tap = [
        ["touchstart", 1, 100, 100],
        ["touchend", 1, 102, 101],
      ]
      const onTap = await tell(...tap)
      const onTwo = await tell(tap[0], ["touchstart", 2, 200, 100], ["touchend", 2, 200, 100], tap[1])
      const onDrag = await tell(tap[0], ["touchend", 1, 100, 160])
      await drag(main, [200, 320], [200, 60], { steps: 5, settle: 0 })
      const onCoast = await tell(...tap)
      await still(main)
      compare(record, N.notTaps, [
        ["a tap", onTap, true],
        ["two fingers", onTwo, false],
        ["a quick drag", onDrag, false],
        ["while coasting", onCoast, false],
      ])
      const focusable = await page.evaluate(() => {
        document.getElementById("text").focus()
        return document.activeElement === document.getElementById("text")
      })
      compare(record, N.canvasFocus, [["took the focus", focusable, false]])
    }

    {
      const got = await page.evaluate(() => {
        const { module } = globalThis.phoneTest
        const had = module.scrolled()
        return [had > 0, ...[0, 0.4, 8.1, 100, Number.NaN].map((to) => (module.setScale(to), module.scrolled() === had))]
      })
      compare(record, N.scales, [["the scroll", got, [true, true, true, true, true, true]]])
    }
  }

  const boxChecks = async ({ page, put, settled }) => {
    const long = "x".repeat(3000)
    await put(`${long}\n|yyy`)
    await page.evaluate(() => globalThis.kit.input(1, "", "deleteContentBackward"))
    compare(record, N.joined, [["the text", (await settled()).text, `${long}|yyy`]])

    await put("\uFEFFabc|")
    await page.evaluate(() => globalThis.kit.replay([{ keys: "d" }, { delete: 1 }, { keys: "e" }]))
    {
      const got = await settled()
      compare(record, N.mark, [
        ["the text", got.text, "\uFEFFabce|"],
        ["the box agrees", got.boxed, true],
      ])
    }

    {
      const got = await page.evaluate(async () => {
        const { box, composition, input, open, rest, settled, writes } = globalThis.kit
        const size = () => new TextEncoder().encode(box().value).length
        await open("say |")
        composition("compositionstart", "")
        input(0, "wor", "insertCompositionText")
        // The browser's last change to the word, with neither an `input` nor a
        // `selectionchange` to tell of it.
        const silent = (event) => event.stopImmediatePropagation()
        addEventListener("selectionchange", silent, true)
        box().setRangeText("word", box().selectionEnd - 3, box().selectionEnd, "end")
        composition("compositionend", "word")
        await rest(400)
        removeEventListener("selectionchange", silent, true)
        const late = await settled()

        await open(`${"line\n".repeat(600)}|${"line\n".repeat(600)}`)
        composition("compositionstart", "")
        input(0, "w".repeat(700), "insertCompositionText")
        await rest(400)
        const composing = size()
        composition("compositionend", "")
        const over = await settled()

        await open("one two| three")
        const had = writes.cursor
        globalThis.phoneTest.mirror.refresh()
        return { late, composing, over, moved: writes.cursor - had }
      })
      compare(record, N.lateWord, [
        ["the text", got.late.text, "say word|"],
        ["the box agrees", got.late.boxed, true],
      ])
      compare(record, N.overfull, [
        ["past it while composing", got.composing > BOX_CAP, true],
        ["under it after", got.over.size <= BOX_CAP, true],
        ["the box agrees", got.over.boxed, true],
      ])
      compare(record, N.unchanged, [["cursors set", got.moved, 0]])
    }

    await put("one two|")
    {
      const { keyboard } = page
      await keyboard.press("Backspace")
      await keyboard.press("x")
      await keyboard.press("Enter")
      await keyboard.press("y")
      await keyboard.press("ArrowLeft")
      await keyboard.press("z")
      const got = await settled()
      compare(record, N.keys, [
        ["the text", got.text, "one twx\nz|y"],
        ["the box agrees", got.boxed, true],
      ])
    }

    {
      const pasted = "first\r\nsecond é\n".repeat(200)
      await put("ab|cd")
      await page.evaluate((text) => navigator.clipboard.writeText(text), pasted)
      await page.click("#paste", { timeout: 10000 })
      const got = await settled()
      compare(record, N.paste, [
        ["the text", got.text === `ab${pasted.replaceAll("\r", "")}|cd`, true],
        ["the box agrees", got.boxed, true],
      ])

      // As it reads when it holds a picture alone.
      await put("one |two three")
      await page.evaluate(() => globalThis.phoneTest.module.chooseRange(4, 7))
      const empty = await page.evaluate(async () => {
        const { clipboard } = navigator
        clipboard.readText = async () => ""
        document.getElementById("paste").click()
        await globalThis.kit.rest(0)
        delete clipboard.readText
        return document.getElementById("copied").textContent
      })
      compare(record, N.pasteNothing, [
        ["what is selected", (await settled()).text, "a selection from 4 to 7"],
        ["the note", empty, "There is no text to paste."],
      ])
    }

    await put(`${"row\n".repeat(5)}wo|rd`)
    {
      await settled()
      const got = await page.evaluate(() => {
        const field = globalThis.kit.box()
        const names = ["autocapitalize", "autocomplete", "autocorrect", "spellcheck"]
        return {
          asked: names.map((name) => field.getAttribute(name)),
          size: parseFloat(getComputedStyle(field).fontSize),
          top: field.getBoundingClientRect().top - document.getElementById("text").getBoundingClientRect().top,
        }
      })
      compare(record, N.field, [
        ["corrections", got.asked, ["off", "off", "off", "false"]],
        ["an iPhone zooms in on less than 16px", got.size >= 16, true],
        ["its top", Math.round(got.top), PAD + 5 * ROW],
      ])
    }

    const lines = "0123456789abcde\n".repeat(400)
    const middle = `${lines.slice(0, 3200)}|${lines.slice(3200)}`
    await put(middle)
    {
      const [near, after] = await page.evaluate(async () => {
        const { box, rest } = globalThis.kit
        const left = () => box().value.length - box().selectionEnd
        const at = box().value.length - 100
        box().setSelectionRange(at, at)
        const had = left()
        await rest(500)
        return [had, left()]
      })
      compare(record, N.ahead, [
        ["near its end", near, 100],
        ["more after it than that", after > 500, true],
        ["the box agrees", (await settled()).boxed, true],
      ])
    }

    await put(middle)
    {
      const got = await page.evaluate(async () => {
        const { box, input, nextFrame, rest, writes } = globalThis.kit
        const size = () => new TextEncoder().encode(box().value).length
        // The first rest may still fill the box for the cursor's place.
        await rest(400)
        const had = writes.all
        let largest = 0
        for (let i = 0; i < 300; i++) {
          input(0, "k", "insertText")
          largest = Math.max(largest, size())
          await nextFrame()
        }
        const during = writes.all - had
        await rest(400)
        const after = size()
        const filled = writes.all
        input(0, "a word longer than one line", "insertText")
        await rest(400)
        return { during, largest, after, word: writes.all - filled }
      })
      compare(record, N.typing, [
        ["writes", got.during, 0],
        ["writes for a word after that", got.word, 0],
        ["it went past its cap", got.largest > BOX_CAP, true],
        ["under it after", got.after <= BOX_CAP, true],
        ["the box agrees", (await settled()).boxed, true],
      ])
    }

    await put(`xxxxx|${"x".repeat(1900)}`)
    {
      const got = await page.evaluate(async () => {
        const { box, rest, state } = globalThis.kit
        box().setSelectionRange(0, box().value.length)
        await rest(500)
        return [box().selectionStart, box().selectionEnd, state().anchor, state().head]
      })
      compare(record, N.tooWide, [["the box's and the text's", got, [5, 5, 5, 5]]])
    }

    for (const [name, leave] of [
      [N.moved, false],
      [N.left, true],
    ]) {
      await put(middle)
      const got = await page.evaluate(async (leaves) => {
        const { box, composition, input, nextFrame, rest, settled, state } = globalThis.kit
        let blurs = 0
        box().addEventListener("blur", () => blurs++)
        composition("compositionstart", "")
        input(0, "wo", "insertCompositionText")
        await nextFrame()
        if (leaves) {
          // As a browser that does not say the word is over.
          box().blur()
        }
        globalThis.phoneTest.module.chooseRange(100, 100)
        await rest(500)
        const { focused } = state()
        const { boxed } = await settled()
        box().focus({ preventScroll: true })
        input(0, "Z", "insertText")
        const { text } = await settled()
        return { blurs, focused, boxed, at: text.indexOf("Z|"), word: text.includes("wo") }
      }, leave)
      compare(record, name, [
        ["the box was left", got.blurs, 1],
        ["it has the focus", got.focused, !leave],
        ["the box agrees", got.boxed, true],
        ["what is typed next", got.at, 100],
        ["the word is kept", got.word, true],
      ])
    }
  }

  const secondChecks = async ({ second, drag, still, tapAt }) => {
    const { page, state } = second
    const resize = async (width, height) => {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => globalThis.moveViewport({ height: innerHeight, offsetTop: 0 }))
      await wait(600)
      return state()
    }
    await page.evaluate(() => {
      for (const kind of ["blur", "focus"]) {
        document.getElementById("box").addEventListener(kind, (event) => globalThis.seen?.push(event.type))
      }
    })
    const seen = async (height) => {
      await page.evaluate((to) => globalThis.moveViewport({ height: to }), height)
      await wait(100)
      await page.evaluate(() => {
        document.getElementById("box").focus({ preventScroll: true })
        globalThis.seen = []
      })
      await tapAt(second, PAD + 3 * ADVANCE, PAD + 2.5 * ROW)
      return page.evaluate(() => globalThis.seen)
    }
    const open = await seen(400)
    const { focused } = await state()
    const away = await seen(844)
    compare(record, N.again, [
      ["with it open", [open, focused], [[], true]],
      ["put away", away, ["blur", "focus"]],
    ])

    await page.evaluate(() => {
      document.activeElement.blur()
      return globalThis.kit.open(`|${`${"word ".repeat(60)}\n`.repeat(40)}`)
    })
    await page.evaluate(() => document.activeElement.blur())
    for (let i = 0; i < 3; i++) {
      await drag(second, [200, 500], [200, 100], { steps: 6, settle: 0 })
      await still(second)
    }
    // The character at the top left: each line is 301 long and breaks at the page's width.
    const top = ({ scrolled, width }) => {
      const cols = colsIn(width)
      const rows = Math.ceil(300 / cols)
      const row = Math.floor(scrolled / ROW + 1e-6)
      return { at: Math.floor(row / rows) * 301 + (row % rows) * cols, cols }
    }
    const had = await state()
    const lower = await resize(390, 700)
    const from = top(lower)
    // For a frame the page is wider and the canvas is not: a scale from those two is of neither.
    await page.evaluate(() => {
      const { module } = globalThis.phoneTest
      const { setScale } = module
      globalThis.scales = new Set()
      module.setScale = (scale) => {
        globalThis.scales.add(scale)
        return setScale(scale)
      }
    })
    const turned = await resize(844, 390)
    const scales = await page.evaluate(() => [...globalThis.scales])
    const to = top(turned)
    compare(record, N.away, [
      ["scrolled away", had.scrolled > 600 && had.head === 0, true],
      ["a resize", lower.scrolled, had.scrolled],
      ["the scales the turn went through", scales, [2]],
      ["the turn: the same line at the top", to.at <= from.at && from.at < to.at + to.cols, true],
      ["the turn: nearer its start in rows", turned.scrolled < lower.scrolled, true],
    ])

    await resize(390, 700)
    await page.evaluate(() => globalThis.kit.open(`${"word ".repeat(60)}|${"word ".repeat(200)}`))
    {
      const { touch } = second
      await touch("touchStart", [100, 300])
      await wait(60)
      await touch("touchMove", [100 + 3 * ADVANCE, 300])
      await wait(100)
      const before = await state()
      const { width } = await resize(844, 390)
      await touch("touchMove", [100 + 4 * ADVANCE, 300])
      await wait(100)
      const after = await state()
      await touch("touchEnd")
      const rowOf = ({ head }) => Math.floor(head / colsIn(width))
      compare(record, N.turnedUnder, [
        ["dragged", before.head > 300, true],
        ["dragged on", after.head !== before.head, true],
        ["the row", rowOf(after), rowOf(before)],
      ])
    }
  }

  const main = await open()
  const { page, state } = main
  // From here to the end of the report, so that typing is covered as well.
  const requests = []
  page.on("request", (request) => requests.push(request.url()))
  const go = (place) =>
    page.evaluate(async (at) => {
      const { module } = globalThis.phoneTest
      const to = at === "end" ? module.textLength() : at
      module.chooseRange(to, to)
      await globalThis.kit.nextFrame()
      await globalThis.kit.nextFrame()
    }, place)

  // The text, before anything touches it.
  {
    await wait(300)
    const text = await page.evaluate(() => globalThis.kit.text())
    const cols = colsIn(390)
    const rows = text.split("\n").flatMap((line) => {
      const cells = [...line]
      const parts = [cells.slice(0, cols)]
      for (let at = cols; at < cells.length; at += cols) {
        parts.push(cells.slice(at, at + cols))
      }
      return parts.map((part) => part.map((cell) => (cell === " " ? " " : "#")).join("").trimEnd())
    })
    const shown = await page.evaluate(([n, c, cell]) => globalThis.kit.ink(n, c, cell), [
      16,
      cols,
      { pad: PAD, advance: ADVANCE, row: ROW },
    ])
    compare(record, N.text, [
      ["lines", text.split("\n").length, 200],
      ...rows.slice(0, 16).map((row, i) => [`row ${i}`, shown.rows[i], row]),
    ])
  }

  {
    const robots = await page.getAttribute('meta[name="robots"]', "content")
    const commit = await page.textContent("#commit")
    const texts = async (names) => {
      const answers = names.map((name) => fetch(`${url}${name}`, { signal: AbortSignal.timeout(10000) }))
      return Promise.all(
        (await Promise.all(answers)).map((response) => {
          if (!response.ok) {
            throw new Error(`${response.url} answered ${response.status}`)
          }
          return response.text()
        })
      )
    }
    const front = (await texts(["", "page.js", "licenses/"])).join("\n")
    compare(record, N.page, [
      ["robots", robots, "noindex"],
      ["the commit", commit, head],
      ["a link from another page", front.includes("phone-test"), false],
    ])
  }

  // The gestures, on the text the page opens with.
  // The eighth row is `  for (const price of prices) {`.
  await tapAt(main, PAD + 6 * ADVANCE, PAD + 7.5 * ROW)
  {
    const got = await state()
    compare(record, N.tap, [
      ["cursor", [Math.round(got.x), Math.round(got.y)], [Math.round(PAD + 6 * ADVANCE), PAD + 7 * ROW]],
      ["a cursor and no selection", got.anchor === got.head, true],
      ["focus", got.focused, true],
    ])
  }
  await page.evaluate(() => document.activeElement.blur())
  {
    const { touch } = main
    const scroll = async () => {
      const had = await state()
      const pace = startPace()
      await touch("touchStart", [200, 300])
      for (let i = 1; i <= 10; i++) {
        await touch("touchMove", [200, 300 - i * 20])
        await pace.wait(16)
      }
      // Enough for the last move to show, and little of the finger's speed forgotten.
      await pace.wait(20)
      const held = await state()
      await touch("touchEnd")
      await pace.wait(0)
      await still(main)
      return { late: pace.late(), had, held, got: await state() }
    }
    const { had, held, got } = await whileCoasting(scroll)
    // To the pixel: a text that was scrolled before is not at a whole one.
    const dragged = Math.round(held.scrolled - had.scrolled)
    record(
      N.scroll,
      // The finger went 200; the gesture is known after its first 10 or so.
      dragged > 170 && dragged <= 200 && got.scrolled > held.scrolled + 5 && got.head === had.head && !got.focused,
      JSON.stringify({ had, held, got })
    )

    const swipe = async () => {
      const late = await drag(main, [200, 320], [200, 60], { steps: 5, settle: 0 })
      const coasting = await state()
      // Time for the coasting to show: the touch could else land before the next frame.
      await wait(50)
      await touch("touchStart", [200, 200])
      await wait(100)
      const stopped = await state()
      await wait(200)
      const later = await state()
      await touch("touchEnd")
      await wait(150)
      return { late, coasting, stopped, later, lifted: await state() }
    }
    const { coasting, stopped, later, lifted } = await whileCoasting(swipe)
    record(
      N.stop,
      coasting.scrolled < stopped.scrolled &&
        stopped.scrolled === later.scrolled &&
        lifted.scrolled === later.scrolled &&
        lifted.head === had.head &&
        !lifted.focused,
      JSON.stringify({ coasting, stopped, later, lifted })
    )

    // Back the other way, which no coasting would do.
    const flickAgain = async () => {
      const late = await drag(main, [200, 320], [200, 60], { steps: 5, settle: 0 })
      const coasting = await state()
      await wait(50)
      await touch("touchStart", [200, 100])
      await wait(50)
      const stopped = await state()
      for (let y = 120; y <= 300; y += 20) {
        await touch("touchMove", [200, y])
      }
      await wait(100)
      const dragged = await state()
      await touch("touchEnd")
      await still(main)
      return { late, coasting, stopped, dragged }
    }
    const caught = await whileCoasting(flickAgain)
    const back = caught.stopped.scrolled - caught.dragged.scrolled
    record(
      N.caught,
      caught.coasting.scrolled < caught.stopped.scrolled && back > 170 && back <= 200 && caught.dragged.head === had.head,
      JSON.stringify(caught)
    )
  }
  await go(0)
  await tapAt(main, PAD + 4 * ADVANCE, PAD + 0.5 * ROW)
  {
    const had = await state()
    await drag(main, [100, 200], [100 + 5 * ADVANCE, 206])
    const got = await state()
    await drag(main, [200, 200], [200 - 7 * ADVANCE, 195])
    const back = await state()
    compare(record, N.sideways, [
      ["right by five cells", got.head - had.head, 5],
      ["left by seven", back.head - got.head, -7],
      ["the row", [got.y, back.y], [had.y, had.y]],
      ["the scroll", [got.scrolled, back.scrolled], [0, 0]],
    ])
  }
  const put = (value) => page.evaluate((text) => globalThis.kit.open(text), value)
  const settled = () => page.evaluate(() => globalThis.kit.settled())
  const selected = () =>
    page.evaluate(() => {
      const { module } = globalThis.phoneTest
      const places = [module.selectionAnchor(), module.selectionHead()]
      const bytes = module.views().storage.TEXT.slice(Math.min(...places), Math.max(...places))
      return new TextDecoder().decode(bytes)
    })
  // `checklist` is cells 11 to 19 of the first row.
  await page.evaluate(() => document.activeElement.blur())
  await tapAt(main, PAD + 14 * ADVANCE, PAD + 0.5 * ROW, 700)
  const pressed = await state()
  compare(record, N.press, [
    ["selected", await selected(), "checklist"],
    ["its ends", [pressed.anchor, pressed.head], [11, 20]],
    ["focus", pressed.focused, true],
  ])
  {
    const handle = [PAD + 20 * ADVANCE, PAD + ROW + HANDLE]
    await drag(main, handle, [handle[0] + 6 * ADVANCE, handle[1]], { steps: 20 })
    const across = await state()
    await drag(main, [handle[0] + 6 * ADVANCE, handle[1]], [handle[0], handle[1] + ROW], { steps: 20 })
    const down = await state()
    compare(record, N.head, [
      ["across", [across.anchor, across.head], [11, 26]],
      ["down a row", [down.anchor, Math.round(down.x), down.y], [11, Math.round(handle[0]), PAD + ROW]],
    ])
  }
  await tapAt(main, PAD + 14 * ADVANCE, PAD + 10.5 * ROW)
  await tapAt(main, PAD + 14 * ADVANCE, PAD + 0.5 * ROW, 700)
  {
    const handle = [PAD + 11 * ADVANCE, PAD + ROW + HANDLE]
    await drag(main, handle, [handle[0] - 4 * ADVANCE, handle[1]], { steps: 20 })
    const got = await state()
    compare(record, N.anchor, [
      ["the end that stays", got.anchor, 20],
      ["the end that moves", got.head, 7],
      ["selected", await selected(), "the checklist"],
    ])
  }
  // The checks from here to the arena's bring their own text.
  const first = await page.evaluate(() => globalThis.kit.text())
  await gestureChecks({ main, page, state, drag, still, tapAt, put })
  await put(`|${first}`)

  // Every glyph drawn once and every row's line filled once; from here nothing is new.
  {
    const cold = (await state()).arena
    const length = await page.evaluate(() => globalThis.phoneTest.module.textLength())
    for (let at = 0; at < length; at += 300) {
      await page.evaluate((to) => {
        const { module } = globalThis.phoneTest
        // Back to where a character starts.
        for (let i = to; i > to - 4 && module.chooseRange(i, i) !== 1; i--) {}
        return globalThis.kit.nextFrame().then(globalThis.kit.nextFrame)
      }, at)
    }
    await go(0)
    const gestures = {
      key: () => page.evaluate(() => globalThis.kit.replay([{ keys: "total" }, { delete: 1, times: 5 }])),
      tap: () => tapAt(main, PAD + 14 * ADVANCE, PAD + 5.5 * ROW),
      scroll: async () => {
        await drag(main, [200, 320], [200, 60], { settle: 0 })
        await still(main)
      },
      sideways: () => drag(main, [100, 200], [180, 200]),
      press: () => tapAt(main, PAD + 14 * ADVANCE, PAD + 5.5 * ROW, 700),
      handle: async () => {
        const { x, y } = await state()
        await drag(main, [x, y + ROW + HANDLE], [x + 40, y + ROW + HANDLE + 2 * ROW])
      },
    }
    const grown = []
    for (const run of Object.values(gestures)) {
      await run()
    }
    const warm = (await state()).arena
    for (const [what, run] of Object.entries(gestures)) {
      const from = (await state()).arena
      await run()
      grown.push([what, (await state()).arena - from, 0])
    }
    // The counter that has to stand still did count the warm-up's bytes.
    compare(record, N.arena, [["the warm-up was counted", warm > cold && cold > 0, true], ...grown])
  }

  // Past every check that needs the page's own text, since it puts in another.
  await movedPictureCheck(main)

  // As the reports about Gboard have it: a key named Backspace for each. Before
  // the sequences, so that this is the longest hold yet.
  {
    const got = await page.evaluate(async () => {
      const { kit } = globalThis
      const hold = async (box, change) => {
        for (let i = 0; i < 18; i++) {
          box.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }))
          change()
          await kit.rest(i === 0 ? 400 : 50)
        }
      }
      await kit.open("keep\nfirst line\nsecond|")
      const written = kit.writes.all
      await hold(kit.box(), () => kit.input(1, "", "deleteContentBackward"))
      const writes = kit.writes.all - written
      const { text } = await kit.settled()
      const plain = document.getElementById("plain")
      plain.focus()
      const stage = getComputedStyle(document.getElementById("stage")).position
      await hold(plain, () => {
        plain.setRangeText("", plain.value.length - 1, plain.value.length, "end")
        plain.dispatchEvent(new InputEvent("input", { inputType: "deleteContentBackward", bubbles: true }))
      })
      const [ours, theirs] = [kit.box(), plain].map((box) =>
        ["autocapitalize", "autocomplete", "autocorrect", "spellcheck"].map((name) => box.getAttribute(name))
      )
      document.getElementById("copy").click()
      const report = document.getElementById("report")
      report.hidden = true
      return { text, writes, stage, ours, theirs, sections: report.textContent.split("\n\n").slice(3) }
    })
    const counts = got.sections.map((section) =>
      section
        .trim()
        .split("\n")
        .slice(1)
        .map((line) => figureIn(line))
    )
    // Longer holds, in each of which something goes wrong that the report has to show.
    const longer = (value, times, each) =>
      page.evaluate(
        async ([text, count, what]) => {
          const { kit, phoneTest } = globalThis
          await kit.open(text)
          // A letter, so that the hold before is over.
          kit.input(0, "y", "insertText")
          for (let i = 0; i < count; i++) {
            const key = new KeyboardEvent("keydown", { key: "Backspace", bubbles: true })
            if (what === "stall" && i === 9) {
              for (const until = performance.now() + 200; performance.now() < until; ) {}
            }
            kit.box().dispatchEvent(key)
            kit.input(1, "", "deleteContentBackward")
            if (what === "point" && i === 9) {
              const at = phoneTest.module.selectionHead() - 1
              phoneTest.module.chooseRange(at, at)
            }
            if (i % 100 === 9) {
              await kit.rest(50)
            }
          }
        },
        [value, times, each]
      )
    await longer(`${"some words\n".repeat(5)}|`, 19, "stall")
    const { ours: stalled } = await reported(page)
    await longer(`${"some words\n".repeat(5)}|`, 20, "point")
    const { ours: moved } = await reported(page)
    await longer(`${"some words\n".repeat(300)}|`, 1900, "refill")
    const { ours: refilled } = await reported(page)
    const how = (hold) => [
      hold.deletions,
      hold["characters taken"],
      hold["most characters at once"],
      hold["changes to the box by the page"] > 0,
    ]
    const longestWait = "longest wait for the page in ms"
    compare(record, N.repeat, [
      ["a page that stalls", how(stalled), [19, 19, 1, false]],
      ["its longest wait, and none before", stalled[longestWait] >= 200 && counts[0][8] < 100, true],
      ["a page that moves the cursor", how(moved), [20, 20, 1, true]],
      ["a page that fills the box again", how(refilled), [1900, 1900, 1, true]],
      ...["the drawn text", "the browser's box"].flatMap((what, i) => {
        const [deletions, characters, most, all, first, last, named, changed] = counts[i]
        return [
          [`${what}: how it came`, [deletions, characters, most, named, changed], [18, 18, 1, 18, 0]],
          [`${what}: the times`, first >= 45 && last >= 45 && all >= 16 * 45 + 400, true],
        ]
      }),
      ["the text", got.text, "keep|"],
      ["the page's writes to the box", got.writes, 0],
      ["both boxes ask the keyboard for the same", got.theirs, got.ours],
      ["the text is out of the way of the other box", got.stage, "relative"],
      ["the frames of the scrolls before", counts[2][0] > 0, true],
    ])
  }

  // What the keyboard does, one sequence at a time.
  for (const sequence of sequences) {
    const got = await within(
      sequence.name,
      30000,
      page.evaluate(async ({ before, steps }) => {
        await globalThis.kit.open(before)
        await globalThis.kit.replay(steps)
        return globalThis.kit.settled()
      }, sequence)
    )
    compare(record, sequenceCheck(sequence), [
      ["the text and its cursor", got.text, sequence.after],
      ["the box agrees", got.boxed, true],
    ])
  }

  {
    const got = await page.evaluate(async () => {
      const { box, input, nextFrame, open, settled } = globalThis.kit
      const lines = Array.from({ length: 200 }, (_, i) => `line ${i} é\n`).join("")
      await open(`${lines}|end`)
      const held = box().value.length
      for (let i = 0; i < held + 200; i++) {
        input(1, "", "deleteContentBackward")
        if (i % 40 === 0) {
          await nextFrame()
        }
      }
      return { ...(await settled()), wanted: `${lines.slice(0, lines.length - held - 200)}|end`, held }
    })
    compare(record, N.long, [
      ["the text", got.text, got.wanted],
      ["the box agrees", got.boxed, true],
      ["the box held a part of it", got.held < BOX_CAP, true],
    ])
  }
  await boxChecks({ page, put, settled })
  {
    const got = await page.evaluate(async () => {
      const { input, open, settled } = globalThis.kit
      const pasted = "a line of a large paste – 40 bytes or so\n".repeat(120)
      await open("before\n|after")
      input(0, pasted, "insertFromPaste")
      return { ...(await settled()), wanted: `before\n${pasted}|after` }
    })
    compare(record, N.big, [
      ["the text", got.text === got.wanted, true],
      ["the box agrees", got.boxed, true],
      ["the box is in its cap", got.size <= BOX_CAP, true],
    ])
  }
  {
    const got = await page.evaluate(async () => {
      const { box, input, open, settled } = globalThis.kit
      await open("before\n|after")
      const most = globalThis.phoneTest.module.views().storage.INPUT.length
      const answers = []
      // One the text could hold alone but not with what is there, and one past the hand-over's own room.
      for (const size of [most, most + 1]) {
        input(0, "x".repeat(size), "insertFromPaste")
        const { text, boxed } = await settled()
        answers.push([text, boxed, box().value])
      }
      return answers
    })
    const kept = ["before\n|after", true, "before\nafter"]
    compare(record, N.refused, [
      ["with the text already there", got[0], kept],
      ["past the hand-over", got[1], kept],
    ])
  }
  {
    const got = await page.evaluate(async () => {
      const { open, text } = globalThis.kit
      const { module } = globalThis.phoneTest
      await open(`é😀|${"z".repeat(3000)}`)
      const had = text()
      const version = module.version()
      const put = (bytes, from = 0, to = 0) => {
        module.views().storage.INPUT.set(bytes)
        return module.edit(from, to, bytes.length)
      }
      const answers = {
        "a byte that starts nothing": put([0x61, 0x80]),
        "a character written too long": put([0xc0, 0xaf]),
        "three bytes for a two-byte character": put([0xe0, 0x80, 0x80]),
        "a surrogate": put([0xed, 0xa0, 0x80]),
        "four bytes for a three-byte character": put([0xf0, 0x80, 0x80, 0x80]),
        "past U+10FFFF": put([0xf4, 0x90, 0x80, 0x80]),
        "a lead past them all": put([0xf5, 0x80, 0x80, 0x80]),
        "a cut character": put([0xe2, 0x82]),
        "an edit from inside a character": put([0x61], 1, 2),
        "an edit to inside a character": put([0x61], 0, 3),
        "an edit that ends before it starts": put([0x61], 2, 0),
        "an edit before the text": put([0x61], -1, 0),
        "an edit past the text": put([0x61], 0, module.textLength() + 1),
        "a negative length": module.edit(0, 0, -1),
        "a length past the room": module.edit(0, 0, 32769),
        "an anchor inside a character": module.chooseRange(1, 2),
        "a head inside a character": module.chooseRange(2, 4),
        "a selection past its cap": module.chooseRange(6, 6 + 1537),
        "a font past its room": module.loadFont(module.views().storage.FONT_BYTES.length + 1),
        "a font of a negative length": module.loadFont(-1),
        "a font that is not one": module.loadFont(3),
      }
      return {
        answers,
        kept: text() === had && module.version() === version,
        largest: module.chooseRange(6, 6 + 1536),
        good: put([0x61, 0xc3, 0xa9, 0xe2, 0x82, 0xac, 0xf0, 0x9f, 0x98, 0x80]),
      }
    })
    compare(record, N.untrusted, [
      ...Object.entries(got.answers).map(([what, answer]) => [what, answer, 0]),
      ["nothing changed", got.kept, true],
      ["a selection at its cap", got.largest, 1],
      ["one to four bytes, well formed", got.good, 1],
    ])
  }

  // Chromium's own input method, so that its order of events is met too.
  {
    await page.evaluate(() => globalThis.kit.open("say | now"))
    for (const part of ["h", "he", "hel", "hello"]) {
      await main.send("composing", "Input.imeSetComposition", {
        text: part,
        selectionStart: part.length,
        selectionEnd: part.length,
      })
      await wait(50)
    }
    const during = await page.evaluate(() => [globalThis.kit.text(), globalThis.kit.writes.composing])
    await main.send("the word's end", "Input.insertText", { text: "hello" })
    const got = await page.evaluate(() => globalThis.kit.settled())
    compare(record, N.ime, [
      ["while composing", during, ["say hello now", true]],
      ["after", got.text, "say hello| now"],
      ["the box agrees", got.boxed, true],
    ])
  }
  {
    // A word composed at the box's very end, where the box would otherwise be filled at once.
    const atTheEnd = (how) =>
      page.evaluate(async (ending) => {
        const { box, composition, input, nextFrame, open, rest, settled, writes } = globalThis.kit
        const lines = "0123456789abcde\n".repeat(400)
        await open(`${lines.slice(0, 3200)}|${lines.slice(3200)}`)
        box().setSelectionRange(box().value.length - 1, box().value.length - 1)
        await nextFrame()
        composition("compositionstart", "")
        box().setSelectionRange(box().value.length, box().value.length)
        input(0, "wor", "insertCompositionText")
        // Past the rest after which an idle box is filled.
        await rest(400)
        input(3, "word", "insertCompositionText")
        await nextFrame()
        const during = writes.count
        const had = box().value
        if (ending === "blur") {
          box().blur()
        } else {
          composition("compositionend", "word")
        }
        const kept = box().value === had
        const { boxed, text } = await settled()
        return { during, kept, boxed, once: text.split("word|").length }
      }, how)
    const got = await atTheEnd("compositionend")
    compare(record, N.quiet, [
      ["writes, in every sequence and here", got.during, 0],
      ["the word, once", got.once, 2],
      ["the box agrees", got.boxed, true],
    ])
    const left = await atTheEnd("blur")
    compare(record, N.leaving, [
      ["the box as it was", left.kept, true],
      ["the word, once", left.once, 2],
      ["the box agrees", left.boxed, true],
    ])
  }

  // The report, last on this page, so that it covers all that was typed.
  {
    const copyReport = async () => {
      await page.evaluate(() => {
        document.getElementById("copied").textContent = ""
      })
      await page.click("#copy", { timeout: 10000 })
      await page.waitForFunction(() => document.getElementById("copied").textContent !== "", null, { timeout: 10000 })
    }
    await page.evaluate(async () => {
      await globalThis.kit.open("|")
      await globalThis.kit.replay([{ keys: "zebra" }])
    })
    const given = CHECKS.map((_, i) => ANSWERS[i % ANSWERS.length])
    for (const [i, answer] of given.entries()) {
      await page.check(`input[name="check-${i}"][value="${answer}"]`, { timeout: 10000 })
    }
    await copyReport()
    const [copied, shown, note, agent, commit] = await page.evaluate(async () => [
      await navigator.clipboard.readText(),
      document.getElementById("report").textContent,
      document.getElementById("copied").textContent,
      navigator.userAgent,
      document.getElementById("commit").textContent,
    ])
    const lines = copied.split("\n")
    // Every word that was typed or is in the text, but for those the report itself is written in.
    const typed = ["zebra", "hello", "friend", "quick", "const", "café"]
    compare(record, N.report, [
      ["the note", note, "Copied."],
      ["shown as copied", shown === copied, true],
      ["the browser", lines[2].startsWith(`Browser: Chrome ${/Chrome\/([\d.]+)/.exec(agent)[1]}, `), true],
      ["the commit", lines[1], `Commit: ${commit}`],
      ["the screen", lines[3], "Screen: 390x844 at 3x"],
      ["the answers", lines.slice(5, 14), CHECKS.map((check, i) => `${i + 1}. ${check.name}: ${given[i]}`)],
      ["events were counted", /^ {2}input insertText: \d+$/m.test(copied), true],
      ["the button's pastes were counted", /^ {2}paste button: \d+$/m.test(copied), true],
      [
        "only counts after them",
        lines.slice(16, -1).filter((line) => line !== "" && !/^ {2}([a-zA-Z ]+: \d+|longest wait for the page in ms: not known)$/.test(line)),
        [
          "Longest held Backspace in the text above:",
          "Longest held Backspace in the browser's own box:",
          "Scrolling the text by touch:",
        ],
      ],
      ["words that were typed", typed.filter((word) => copied.includes(word)), []],
      ["requests", requests, []],
    ])

    await page.evaluate(() => {
      document.activeElement.blur()
      getSelection().selectAllChildren(document.getElementById("report"))
    })
    await wait(100)
    await copyReport()
    const again = await page.evaluate(() => navigator.clipboard.readText())
    const chosen = (report) => /selectionchange: \d+/.exec(report)?.[0]
    compare(record, N.elsewhere, [
      ["counted while typing", chosen(copied) !== undefined, true],
      ["counted since", chosen(again), chosen(copied)],
    ])

    await page.evaluate(() => {
      document.getElementById("report").hidden = true
      navigator.clipboard.writeText = () => Promise.reject(new Error("refused"))
    })
    await copyReport()
    const [refusal, visible] = await page.evaluate(() => [
      document.getElementById("copied").textContent,
      !document.getElementById("report").hidden,
    ])
    compare(record, N.noClipboard, [
      ["the note", refusal, "The browser refused the clipboard: select the report below and copy it."],
      ["the report is shown", visible, true],
    ])
  }
  await main.context.close()

  // The keyboard's edge, on a page whose viewport the test moves.
  const second = await open(standInViewport)
  {
    // Near the canvas's foot, where a keyboard would cover the cursor.
    const { height } = await second.state()
    await tapAt(second, PAD + 3 * ADVANCE, height - 20)
    const before = await second.state()
    const move = async (change, ...kinds) => {
      await second.page.evaluate(([to, sent]) => globalThis.moveViewport(to, sent), [change, kinds])
      await wait(400)
      return second.state()
    }
    // Each event alone, since a phone need not send both.
    const shorter = await move({ height: 300 }, "resize")
    const opened = await move({ offsetTop: 40 }, "scroll")
    // iOS 26 can leave `offsetTop` as it was when the keyboard has gone.
    await second.page.evaluate(() => document.activeElement.blur())
    await wait(400)
    const closed = await second.state()
    const { events } = await reported(second.page)
    told.push(
      ["the canvas before the phone is turned", events["canvas resize"], undefined],
      ["the keyboard", events["viewport resize"], 1]
    )
    compare(record, N.keyboard, [
      ["focus from the tap", before.focused, true],
      ["the cursor was low", before.y + ROW > 300, true],
      ["the text's height", shorter.stage, ["", "300px"]],
      ["the text's place", opened.stage, ["translateY(40px)", "300px"]],
      ["the row above the keyboard", opened.y >= 0 && opened.y + ROW <= opened.height && opened.height <= 300, true],
      ["the same cursor", opened.head, before.head],
      ["nothing left shifted", closed.stage, ["", ""]],
      ["the full height again", closed.height, before.height],
    ])

    await second.page.evaluate(() => globalThis.moveViewport({ height: innerHeight, offsetTop: 0 }))
    const text = await second.page.evaluate(() => globalThis.kit.text())
    await second.page.setViewportSize({ width: 844, height: 390 })
    await second.page.evaluate(() => globalThis.moveViewport({ height: innerHeight }))
    await wait(600)
    const turned = await second.state()
    await second.page.setViewportSize({ width: 390, height: 844 })
    await wait(600)
    const back = await second.state()
    told.push(["turned and back", (await reported(second.page)).events["canvas resize"] >= 2, true])
    compare(record, N.turning, [
      ["the width", turned.width, 844],
      ["the cursor", [turned.head, back.head], [before.head, before.head]],
      ["its row in sight, turned", turned.y >= 0 && turned.y + ROW <= turned.height, true],
      ["its row in sight, turned back", back.y >= 0 && back.y + ROW <= back.height, true],
      ["laid out as before", [Math.round(back.x), back.height], [Math.round(before.x), before.height]],
      ["the text", (await second.page.evaluate(() => globalThis.kit.text())) === text, true],
    ])
  }
  await noFlashCheck({ second, tapAt })
  {
    const { events } = await reported(second.page)
    told.push(["a page put away once", [events["page hidden"], events["page visible"]], [1, 1]])
  }
  await secondChecks({ second, drag, still, tapAt })
  {
    // A word on the last row in sight, then a keyboard that takes the rows under the middle.
    const { page: phone, state: stateOf } = second
    await phone.setViewportSize({ width: 390, height: 844 })
    await phone.evaluate(() => {
      globalThis.moveViewport({ height: innerHeight, offsetTop: 0 })
      return globalThis.kit.open(`|${"some words to choose from in a row\n".repeat(100)}`)
    })
    await wait(600)
    const { height } = await stateOf()
    await tapAt(second, PAD + 6.5 * ADVANCE, height - 2 * ROW, 700)
    await phone.evaluate(() => globalThis.moveViewport({ height: 300 }))
    await wait(600)
    const got = await stateOf()
    // And a word on the last line, with no text under it to scroll to.
    await phone.evaluate(() => globalThis.kit.open(`${"some words\n".repeat(100)}la|st`))
    await wait(100)
    await tapAt(second, PAD + 1.5 * ADVANCE, (await stateOf()).y + 0.5 * ROW, 700)
    await phone.evaluate(() => globalThis.moveViewport({ height: 280 }))
    await wait(600)
    const last = await stateOf()
    compare(record, N.handleRoom, [
      ["the word", got.head - got.anchor, 5],
      ["the handle above the last row", got.y + ROW + HANDLE <= got.height - ROW, true],
      ["the last word", last.head - last.anchor, 4],
      ["its handle above the last row", last.y + ROW + HANDLE <= last.height - ROW, true],
    ])
  }
  await narrowCheck(second)
  await asideCheck({ second, tapAt })
  await second.context.close()

  const fast = await open(fastScreen)
  // `checklist` in the first row of the text the page opens with.
  await tapAt(fast, PAD + 14 * ADVANCE, PAD + 0.5 * ROW, 2000)
  {
    const { anchor, head: end } = await fast.state()
    // The same again while the page is busy: five of its frames take 200 ms.
    await tapAt(fast, PAD + 0.5 * ADVANCE, PAD + 5.5 * ROW)
    const between = await fast.state()
    await fast.touch("touchStart", [PAD + 14 * ADVANCE, PAD + 0.5 * ROW])
    await wait(40)
    await fast.page.evaluate(async () => {
      globalThis.frameTook = 200
      for (let i = 0; i < 5; i++) {
        await globalThis.kit.nextFrame()
      }
      globalThis.frameTook = undefined
    })
    await fast.touch("touchEnd")
    await wait(150)
    const busy = await fast.state()
    compare(record, N.fastHold, [
      ["the word", [anchor, end], [11, 20]],
      ["a cursor between", between.anchor === between.head, true],
      ["the word on a busy page", [busy.anchor, busy.head], [11, 20]],
    ])
  }
  {
    const swipe = async () => {
      const late = await drag(fast, [200, 500], [200, 240], { steps: 5, settle: 0 })
      const lifted = await fast.state()
      const speeds = await fast.page.evaluate(
        () =>
          new Promise((resolve) => {
            const { module } = globalThis.phoneTest
            const seen = []
            let had = null
            let left = 150
            globalThis.onFrame = (time) => {
              const at = module.scrolled()
              // Frames of unlike lengths, and an end to them for a coast that is over too soon.
              globalThis.frameTook = [7, 4, 10, 5][left % 4]
              if (seen.length === 30 || --left === 0) {
                globalThis.onFrame = undefined
                globalThis.frameTook = undefined
                resolve(seen)
                return
              }
              // The runner leaves a frame out while the GPU has two in hand.
              if (had !== null && at === had.at) {
                return
              }
              if (had !== null) {
                seen.push((at - had.at) / (time - had.time))
              }
              had = { at, time }
            }
          })
      )
      await still(fast)
      return { late, lifted, speeds, over: await fast.state() }
    }
    const { lifted, speeds, over } = await whileCoasting(swipe)
    // It loses 0.2 % a millisecond, so 1.4 % over a frame and 13 % over ten left out.
    record(
      N.evenCoast,
      speeds.length === 30 && speeds.slice(1).every((speed, i) => speed < speeds[i] * 1.01 && speed > speeds[i] * 0.85),
      JSON.stringify(speeds)
    )
    await tapAt(fast, PAD + 0.5 * ADVANCE, PAD + 5.5 * ROW)
    const got = await fast.state()
    compare(record, N.fastCoast, [
      ["it went on", over.scrolled > lifted.scrolled + 5, true],
      ["a cursor", got.anchor === got.head && got.head !== over.head, true],
      ["on the row of the tap", Math.abs(got.y - 5 * ROW) <= ROW, true],
    ])
  }
  await slowFramesCheck({ fast, still, whileCoasting })
  compare(record, N.tells, told)
  await fast.context.close()
}

/** The commit the page should name, as playground/build.mjs finds it. */
const commitOf = (cwd) => {
  const git = spawnSync("git", ["rev-parse", "HEAD"], { cwd, encoding: "utf8", timeout: 10000 })
  return git.status === 0 ? git.stdout.trim() : "unknown"
}

const run = async (builder, dist) => {
  const results = []
  const record = (name, ok, detail) => results.push({ name, ok, detail: ok ? "" : String(detail) })
  let server = null
  let browser = null
  const report = () => process.stdout.write(JSON.stringify(results))
  const watchdog = setTimeout(() => {
    record("the phone test's checks end in time", false, `after ${results.at(-1)?.name ?? "nothing"}`)
    fs.writeSync(1, JSON.stringify(results))
    server?.kill()
    process.exit(1)
  }, WATCHDOG_MS)
  try {
    pureChecks(record)
    timesCheck(record)
    server = spawn(process.execPath, [builder, "--serve", "--port", "0", "--out", dist], {
      stdio: ["ignore", "pipe", "inherit"],
    })
    const url = await within(
      "the server's address",
      30000,
      new Promise((resolve, reject) => {
        let said = ""
        server.stdout.on("data", (chunk) => {
          said += chunk
          const at = /http:\/\/127\.0\.0\.1:\d+\//.exec(said)
          if (at !== null) {
            resolve(at[0])
          }
        })
        server.on("exit", (code) => reject(new Error(`the server ended with ${code}: ${said}`)))
      })
    )
    const { chromium } = createRequire(path.join(path.dirname(builder), "package.json"))("playwright")
    browser = await chromium.launch({ args: WEBGPU_FLAGS })
    await browserChecks(record, browser, url, commitOf(path.dirname(builder)))
  } catch (error) {
    record("the phone test's checks run", false, error.stack ?? error)
  } finally {
    await browser?.close().catch(() => {})
    server?.kill()
    clearTimeout(watchdog)
    report()
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [builder, dist] = process.argv.slice(2)
  await run(path.resolve(builder), path.resolve(dist))
}
