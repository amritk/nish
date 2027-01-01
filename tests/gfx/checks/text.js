// nish/gfx/text in a browser: runtime/page-gfx-text.mjs's hidden text box and
// the clipboard, between a real page and std/ui/text-input.ts's fields. The
// page is tests/gfx/text-page.mjs, whose cases type, compose, copy and paste
// with the browser's own input, and the program is tests/gfx/text-page.ts. It
// draws nothing, so no GPU is needed. What the page itself reports as an error is
// read at the end of its case, where the wanted answers have nothing. The window's
// half is tests/gfx/text-native.ts under Xvfb, and the shim alone is in
// tests/gfx.js, with tests/gfx/triangle.c.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { editBetween } from "../../../runtime/page-gfx-text.mjs"
import { withAllowPanics } from "../../allow-panics.js"
import { runScript, writePages } from "./audio.js"
import { gfxPrefix } from "./game.js"
import { pageBuild } from "./passes.js"

// What each case reads: a field as its text, then its anchor and its cursor in
// bytes. A field reads the same whichever way its text arrived.
const WANT = {
  // Enter, a character of four bytes taken back, and an undo.
  typing: [
    "h\u00e9llo 6-6",
    "h\u00e9llo\n\u{1f600}! 12-12",
    "h\u00e9llo\n! 7-7",
    "h\u00e9llo\n\u{1f600}! 11-11",
  ],
  // Enter adds nothing, the box has only the mask, and nothing once it is left, and nothing offers to complete or to keep the text.
  masked: ["pass 4-4", "INPUT,password,off,false,off", "****", "", "pass! 5-5", "*****"],
  selecting: ["one two 0-7", "0,7", "one two 7-6", "6,7,backward", "one twO 7-7"],
  striking: ["\u{1d538} 4-4", "\u{1d538}! 5-5"],
  layout: ["one 0-3", "one 0-3", "two 3-3"],
  shadowed: ["one 3-3", "TEXTAREA", "new! 4-4", "TEXTAREA"],
  // A line feed is a space in a field of one line, a NUL is left out, half a
  // character is U+FFFD, and a text over 65,536 bytes is refused whole.
  pasting: ["[]one two\ufffd 12-12", " 0-0", " 0-0", " 65536-65536"],
  // The clipboard after each: an empty selection and a password leave it alone.
  copying: ["one two 0-7", "one two", "one tw 6-6", "o", "o", "pass 0-4", "o"],
  // The keys of the candidate window do nothing, and one undo takes it all back.
  composing: [
    "a\u306bb 4-4",
    "a\u306b\u307bb 7-7",
    "a\u306b\u307bb 7-7",
    "a\u65e5\u672cb 7-7",
    "a\u65e5\u672cb 7-7",
    "ab 1-1",
  ],
  // Another field, then another part of the page, which keeps the focus.
  leaving: ["ab\u306b 5-5", "TEXTAREA", "ab\u306b 5-5", "x 1-1", "BUTTON,1", 0],
  writing: [
    "h\u00e9llo w\u00f6rld\r\n 3-3",
    '["h\u00e9llo w\u00f6rld \\n",2]',
    "h\u00e9!llo w\u00f6rld\r\n 4-4",
    900,
    "xxxxxxxxx 5-5",
  ],
  interrupted: ["new text 5-5", "new text", "new t!ext 6-6", "new t!ext", "new text 5-5"],
  overlong: ["ab 2-2", 2, "abc 3-3"],
  full: [true, "9! 301-301"],
  tapping: ["BODY", "TEXTAREA", "tap 3-3"],
}

// Each guard of the page with the case that fails without it.
const MUTANTS = [
  ["the cap on a pasted text", "pasting", ["if (bytes.length <= TEXT_MAX) {", "{"]],
  ["the cap on an edit", "overlong", ["if (bytes.length > TEXT_MAX) {", "if (false) {"]],
  [
    "the change that waits for room",
    "full",
    ["byteAt(was, edit.to), bytes)) {", "byteAt(was, edit.to), bytes) && false) {"],
  ],
  ["the carriage return", "writing", ['replaceAll("\\r", " ")', 'replaceAll("\\r", "\\r")']],
  ["a password's own box", "masked", ['made.type = "password";', ""]],
  ["autocomplete", "masked", ['made.setAttribute("autocomplete", "off");', ""]],
  ["the keys of an input method", "composing", ["e.isComposing === true || e.keyCode === 229 || ", ""]],
  [
    "the end of a composition the program wrote over",
    "interrupted",
    ["    if (words[TEXT_FILL] !== filled || words[TEXT_MOVES] !== moved) {\n      drop();\n    }\n", ""],
  ],
  [
    "the focus of the rest of the page",
    "leaving",
    ["    if (isOwn(focused())) {\n      focusBox();\n    }", "    focusBox();"],
  ],
  ["the end of a password's box", "masked", ['boxes.masked.value = "";', ""]],
  ["the text a key has in two units", "striking", ["[...e.key].length > 1", "e.key.length > 1"]],
  ["the place of a key that is not Latin", "layout", ["isCommand ? latin(e) : e", "e"]],
  [
    "the focus inside a shadow root",
    "shadowed",
    ["canvas.getRootNode().activeElement", "page.activeElement"],
  ],
  ["the box's end", "leaving", ["boxes.text?.remove();", ""]],
  [
    "a copy that has nothing to give",
    "copying",
    ["waiting?.no();\n    } else {", 'waiting?.yes(new Blob([""], { type: "text/plain" }));\n    } else {'],
  ],
  ["the side a selection grows from", "selecting", ["isBack = cursor < anchor;", "isBack = false;"]],
  [
    "the tap that opens the keyboard",
    "tapping",
    ["          } else {\n            focusBox();\n          }", "          }"],
  ],
]

// The edits that a wrong one would still make the right text of: `was`, `now`,
// the cursor in `now`, and the edit. Every place is in UTF-16 units.
const EDITS = [
  ["what was typed among its like", "aa", "aaa", 2, [1, 1, "a"]],
  ["the same at the end", "aa", "aaa", 3, [2, 2, "a"]],
  ["what was taken out", "abcd", "ad", 1, [1, 3, ""]],
  ["a word put for another", "teh cat", "the cat", 3, [1, 3, "he"]],
  // U+1F600 and U+1F601 share their first half, U+1F600 and U+1FA00 their last.
  ["a character whose first half stays", "\u{1f600}", "\u{1f601}", 2, [0, 2, "\u{1f601}"]],
  ["a character whose last half stays", "\u{1f600}", "\u{1fa00}", 2, [0, 2, "\u{1fa00}"]],
  ["nothing", "ab", "ab", 1, [1, 1, ""]],
]

const editChecks = ({ check }) => {
  for (const [name, was, now, cursor, want] of EDITS) {
    const { from, to, text } = editBetween(was, now, cursor)
    const got = JSON.stringify([from, to, text])
    check(`gfx text: the edit between two texts is ${name}`, got === JSON.stringify(want), got)
  }
}

const pageChecks = (helpers) => {
  const { has, check, skip, root, buildDir } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx text: clang or wasm-ld not on PATH, so the page's fields are not built")
    return
  }
  const app = pageBuild(helpers, "text-page.ts", "gfx-text-page")
  if (app === null) {
    return
  }
  const names = Object.keys(WANT)
  const pages = MUTANTS.map(([, , edit], i) =>
    writePages(buildDir, `gfx-text-mutant-${i}`, [edit], "page-gfx-text.mjs")
  )
  const asked = [
    ...names.map((name) => `${name}=${path.join(root, "runtime")}`),
    ...pages.flatMap(({ file }, i) => (file === null ? [] : [`${MUTANTS[i][1]}=${path.dirname(file)}`])),
  ]
  const { got: answer, why } = runScript(path.join(root, "tests", "gfx", "text-page.mjs"), [app, ...asked])
  if (answer?.skip !== undefined) {
    skip(`gfx text: ${answer.skip}, so no page takes text`)
    return
  }
  const read = answer?.value ?? []
  check(
    `gfx text: the page answers all ${asked.length} cases`,
    read.length === asked.length && names.length === 15,
    `${answer?.error ?? ""}\n${why}`
  )
  names.forEach((name, i) => {
    const want = JSON.stringify(WANT[name])
    check(`gfx text: a page's field, ${name}`, JSON.stringify(read[i]) === want, JSON.stringify(read[i]))
  })
  let at = names.length
  MUTANTS.forEach(([guard, name], i) => {
    const isWritten = pages[i].file !== null
    const got = isWritten ? JSON.stringify(read[at]) : pages[i].why
    at += isWritten ? 1 : 0
    const isCaught = isWritten && got !== undefined && got !== JSON.stringify(WANT[name])
    check(`gfx text: without ${guard}, the case "${name}" fails`, isCaught, got)
  })
}

// What tests/gfx/text-native.ts prints: each field as its text, then its anchor
// and its cursor in bytes, then whether the window takes text and where.
const WINDOW_LINES = [
  "opened [] 0-0 [] 0-0 on false at 0,0",
  "focused [] 0-0 [] 0-0 on true at 7,12",
  "typed [h\u00e9] 3-3 [] 0-0 on true at 43,12",
  // A composition is not in the text yet, and the candidate window goes after it.
  "composing [h\u00e9] 3-3 [] 0-0 on true at 79,12",
  "composed [h\u00e9\u65e5\u672c] 9-9 [] 0-0 on true at 115,12",
  "clipboard h\u00e9\u65e5\u672c true",
  "pasted [one two] 7-7 [] 0-0 on true at 91,12",
  "refused [one two] 7-7 [] 0-0 on true at 91,12",
  "masked [one two] 7-7 [pw] 0-2 on true at 31,52",
  "clipboard kept true",
  "left [one two] 7-7 [pw] 0-2 on false at 31,52",
  "unheard [one two] 7-7 [pw] 0-2 on false at 31,52",
  "back [one two] 7-7 [pw] 0-2 on true at 91,12",
  // The next window of the same program, with the field that still had the focus.
  "reopened [one two] 7-7 [pw] 0-2 on true at 91,12",
  "key 33",
  "typed again [one two!] 8-8 [pw] 0-2 on true at 103,12",
]

// What it prints of a paste of 65,536 bytes that finds 33,000 typed ones in the
// ring. First a Tab moves the focus before the paste is tried again, so neither
// field gets it. Then nothing does, and the field gets what was typed (in place
// of "pw", which is selected) and the paste after it.
const CROWDED_LINES = ["crowded has 33008 and 2 bytes", "delayed has 33008 and 98536 bytes"]

/** The lines the program printed: xvfb-run sends stderr to stdout, so a driver's warning can be among them. */
const linesLike = (out, pattern) =>
  out
    .split("\n")
    .filter((line) => pattern.test(line))
    .join("\n")

/** tests/gfx/text-native.ts in a window under Xvfb, with SDL's own events and the system's clipboard. */
const windowChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx text: SDL3 and wgpu-native are not installed, so tests/gfx/text-native.ts is not run: run scripts/fetch-gfx.sh"
    )
    return
  }
  if (!has("xvfb-run")) {
    skip("gfx text: xvfb-run is not on PATH, so tests/gfx/text-native.ts is not run in a window")
    return
  }
  const dir = path.join(buildDir, "gfx-text-window")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const exe = path.join(dir, "text-native")
  const args = withAllowPanics(nish, [path.join("tests", "gfx", "text-native.ts"), "--link", exe])
  const env = { ...process.env, NISH_GFX_PREFIX: prefix }
  const built = spawnSync(nish, args, { cwd: root, encoding: "utf8", env })
  check("gfx text: tests/gfx/text-native.ts links natively", built.status === 0, shown(built))
  if (built.status !== 0) {
    return
  }
  const ran = spawnSync("xvfb-run", ["-a", "-s", "-screen 0 320x200x24", exe], {
    encoding: "utf8",
    timeout: 90000,
  })
  if (ran.status === 77) {
    skip(`gfx text: no GPU adapter answered (${ran.stdout.trim()}), so tests/gfx/text-native.ts is not run`)
    return
  }
  check(
    "gfx text: in a window under Xvfb, a field takes what is typed, composed and pasted, one byte over 65,536 is refused, a password typed right after the Tab goes to its own field and never to the clipboard, and nothing is heard once the focus is gone",
    ran.status === 0 &&
      linesLike(ran.stdout, / on (true|false) at |^clipboard |^key /) === WINDOW_LINES.join("\n"),
    shown(ran)
  )
  check(
    "gfx text: in a window under Xvfb, a paste that finds the ring full comes to the field that asked when there is room, and not to the next field when a Tab was read first",
    ran.status === 0 && linesLike(ran.stdout, / has \d+ and \d+ bytes$/) === CROWDED_LINES.join("\n"),
    shown(ran)
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  editChecks(helpers)
  pageChecks(helpers)
  // Only on Linux: it needs X11 and Xvfb, and gfx-macos fails on any SKIP but
  // a missing GPU adapter.
  if (process.platform === "linux") {
    windowChecks(helpers)
  }
}
