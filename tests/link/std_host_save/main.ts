// `nish/host/save` on a native target. With no argument it checks the rule a
// save's name follows and the folder each system keeps one in, and touches no
// file, so the link harness can run it anywhere. With arguments it is the
// program the `host-save` section of tests/run.js drives: the first argument
// is the save's name, and each one after it is a step, whose answer is a line.
//
//   read        the text, between brackets
//   length      the text's length in bytes
//   state       saveState()
//   write=TEXT  saveWrite(TEXT), then saveState()
//   fill=N      saveWrite of N letters `a`, then saveState()
//   many=C      200 writes of 16,384 times the letter C; how many were kept
//   open=NAME   saveOpen(NAME) again
//   remove=PATH removes the file at PATH; whether that worked
import { unlinkSync } from "nish:fs"
import {
  SAVE_CLOSED,
  SAVE_CTRL,
  SAVE_MAX_BYTES,
  SAVE_OFF,
  SAVE_READY,
  SAVE_REFUSED,
  SAVE_TEXT,
  saveOpen,
  saveRead,
  saveState,
  saveWrite,
} from "nish/host/save"
import { saveFolders, saveNameOk } from "nish/host/save-place"
import { Suite } from "nish/testing"

/** `letter`, `n` times. */
const repeated = (letter: string, n: number): string => {
  const letters: string[] = []
  for (let i = 0; i < n; i = i + 1) {
    letters.push(letter)
  }
  return letters.join("")
}

const checkNames = (t: Suite): void => {
  for (const name of ["a", "7", "my-game", "a-", "con1", "com", "com10", "lptx", repeated("a", 64)]) {
    t.eqBool(`name: ${name} is taken`, saveNameOk(name), true)
  }
  for (const name of ["", "-a", "My-game", "a_b", "a b", "a/b", "a\\b", "..", ".", "a.b", "é", repeated("a", 65)]) {
    t.eqBool(`name: ${name} is refused`, saveNameOk(name), false)
  }
  t.eqBool("name: one that holds a zero byte is refused", saveNameOk("a\0"), false)
  for (const name of ["con", "prn", "aux", "nul", "com0", "com9", "lpt0", "lpt9"]) {
    t.eqBool(`name: ${name} is a Windows device`, saveNameOk(name), false)
  }
}

const eqFolders = (t: Suite, label: string, got: readonly string[], want: string): void => {
  t.eqStr(label, got.join("|"), want)
}

const checkFolders = (t: Suite): void => {
  const linux = "linux"
  const mac = "darwin"
  const windows = "win32"
  const roaming = "C:\\Users\\ada\\AppData\\Roaming"
  eqFolders(t, "linux: XDG_DATA_HOME", saveFolders(linux, "/data", "/home/ada", null, "g"), "/data|/data/nish|/data/nish/g")
  const fromHome = "/home/ada|/home/ada/.local|/home/ada/.local/share|/home/ada/.local/share/nish|/home/ada/.local/share/nish/g"
  eqFolders(t, "linux: HOME", saveFolders(linux, null, "/home/ada", null, "g"), fromHome)
  eqFolders(t, "linux: a relative XDG_DATA_HOME is passed over", saveFolders(linux, "data", "/home/ada", null, "g"), fromHome)
  eqFolders(t, "linux: an empty XDG_DATA_HOME is passed over", saveFolders(linux, "", "/home/ada", null, "g"), fromHome)
  eqFolders(t, "linux: neither", saveFolders(linux, null, null, roaming, "g"), "")
  eqFolders(t, "linux: a relative HOME", saveFolders(linux, null, "ada", null, "g"), "")
  eqFolders(
    t,
    "macOS: HOME, whatever XDG_DATA_HOME says",
    saveFolders(mac, "/data", "/Users/ada", null, "g"),
    "/Users/ada|/Users/ada/Library|/Users/ada/Library/Application Support|/Users/ada/Library/Application Support/nish|/Users/ada/Library/Application Support/nish/g"
  )
  eqFolders(t, "macOS: no HOME", saveFolders(mac, "/data", null, null, "g"), "")
  eqFolders(
    t,
    "Windows: APPDATA",
    saveFolders(windows, "/data", "/home/ada", roaming, "g"),
    `${roaming}|${roaming}\\nish|${roaming}\\nish\\g`
  )
  eqFolders(t, "Windows: APPDATA with a slash", saveFolders(windows, null, null, "C:/r", "g"), "C:/r|C:/r\\nish|C:/r\\nish\\g")
  eqFolders(
    t,
    "Windows: APPDATA on a share",
    saveFolders(windows, null, null, "\\\\srv\\r", "g"),
    "\\\\srv\\r|\\\\srv\\r\\nish|\\\\srv\\r\\nish\\g"
  )
  eqFolders(t, "Windows: no APPDATA", saveFolders(windows, "/data", "/home/ada", null, "g"), "")
  eqFolders(t, "Windows: an APPDATA with no drive", saveFolders(windows, null, null, "\\r", "g"), "")
  eqFolders(t, "Windows: an APPDATA relative to a drive", saveFolders(windows, null, null, "C:r", "g"), "")
  eqFolders(t, "another system", saveFolders("unknown", "/data", "/home/ada", roaming, "g"), "")
  eqFolders(t, "a refused name", saveFolders(linux, "/data", "/home/ada", null, ".."), "")
}

/** The calls a program can make before there is a save, none of which touches a file. */
const checkClosed = (t: Suite): void => {
  t.eqI32("layout: eight control words", toI32(SAVE_CTRL.length), 8)
  t.eqI32("layout: the text's storage", toI32(SAVE_TEXT.length), SAVE_MAX_BYTES)
  t.eqI32("layout: the states", SAVE_CLOSED + 10 * SAVE_OFF + 100 * SAVE_READY + 1000 * SAVE_REFUSED, 3210)
  t.eqI32("before saveOpen: closed", saveState(), SAVE_CLOSED)
  t.eqStr("before saveOpen: nothing to read", saveRead(), "")
  t.eqBool("before saveOpen: a write is refused", saveWrite("a"), false)
  t.eqBool("a refused name", saveOpen("../a"), false)
  t.eqI32("a refused name: closed", saveState(), SAVE_CLOSED)
  t.eqBool("a refused name: so is a write", saveWrite("a"), false)
  t.eqBool("a refused name: a second call changes nothing", saveOpen("a"), false)
  t.eqI32("a refused name: still closed", saveState(), SAVE_CLOSED)
}

const writeMany = (letter: string): i32 => {
  const text: string = repeated(letter, 16384)
  let kept: i32 = 0
  for (let i: i32 = 0; i < 200; i = i + 1) {
    if (saveWrite(text) && saveState() === SAVE_READY) {
      kept = kept + 1
    }
  }
  return kept
}

const runStep = (step: string): void => {
  if (step === "read") {
    console.log(`[${saveRead()}]`)
  } else if (step === "length") {
    console.log(saveRead().length)
  } else if (step === "state") {
    console.log(saveState())
  } else if (step.startsWith("write=")) {
    console.log(`${saveWrite(step.substring(6))} ${saveState()}`)
  } else if (step.startsWith("fill=")) {
    console.log(`${saveWrite(repeated("a", parseInt(step.substring(5))))} ${saveState()}`)
  } else if (step.startsWith("many=")) {
    console.log(writeMany(step.substring(5)))
  } else if (step.startsWith("open=")) {
    console.log(saveOpen(step.substring(5)))
  } else if (step.startsWith("remove=")) {
    console.log(unlinkSync(step.substring(7)).isOk())
  }
}

export const main = (): number => {
  const args: readonly string[] = process.argv
  if (args.length > 1) {
    console.log(saveOpen(args[1]))
    for (let i: i32 = 2; i < toI32(args.length); i = i + 1) {
      runStep(args[i])
    }
    return 0
  }
  const t = new Suite("save")
  checkNames(t)
  checkFolders(t)
  checkClosed(t)
  return t.done()
}
