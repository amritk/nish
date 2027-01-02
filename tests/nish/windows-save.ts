// WP114 S5: `nish/host/save` keeps a save under %APPDATA% on Windows
// (docs/security/host-save.md). The windows section of tests/run.js links it
// as `nish_save.exe` and runs it under Wine; CI's windows job runs the same
// file natively. What only Windows answers is here: the folder, a rename onto a
// file that exists, and a later run that reads what an earlier one kept.
// tests/host-save/desktop.mjs runs the rest on Linux.
// It runs twice, in this order: with `keep` it writes a save and leaves it
// there, and with `again` it reads that save back and removes it. Anything else
// fails, so a caller that loses the argument cannot run `keep` twice and pass.
// The answer is the exit status: 0, or the number of the first check that
// failed, with a line on stderr naming it.

import { readBytesSync, readdirSync, unlinkSync } from "nish:fs"
import { getenv } from "nish:process"
import { SAVE_READY, saveOpen, saveRead, saveState, saveWrite } from "nish/host/save"

const fail = (n: number, what: string): number => {
  writeError(`nish_save: check ${n} failed: ${what}\n`);
  return n;
};

const NAME: string = "nish-windows-save";

/** What the first run keeps last, and the second has to read. */
const KEPT: string = "level 22";

/** Whether the file at `path` holds the ASCII `text` and nothing else. */
const holds = (path: string, text: string): boolean => {
  const read = readBytesSync(path);
  if (!read.isOk()) {
    return false;
  }
  const bytes: u8[] = read.value;
  if (bytes.length !== text.length) {
    return false;
  }
  let i: number = 0;
  while (i < bytes.length && i < text.length) {
    if (toI32(bytes[i]) !== text.charCodeAt(i)) {
      return false;
    }
    i += 1;
  }
  return true;
};

/** How many temporary files are in `folder`; none when it is not there. */
const leftovers = (folder: string): number => {
  const listed = readdirSync(folder);
  if (!listed.isOk()) {
    return 0;
  }
  return listed.value.filter((name: string): boolean => name.endsWith(".tmp")).length;
};

/** The second run: a new process, so the text can only come from the file. */
const readAgain = (file: string): number => {
  if (!saveOpen(NAME) || saveState() !== SAVE_READY) {
    return fail(9, `the second run could not open the save: state ${saveState()}`);
  }
  const text: string = saveRead();
  if (text !== KEPT) {
    return fail(10, `the second run read "${text}", and the first kept "${KEPT}"`);
  }
  if (!unlinkSync(file).isOk()) {
    return fail(11, `${file} could not be removed`);
  }
  console.log("read what the first run kept");
  return 0;
};

export const main = (): number => {
  const data: string | null = getenv("APPDATA");
  if (data === null) {
    return fail(1, "APPDATA is not set");
  }
  const folder: string = `${data}\\nish\\${NAME}`;
  const file: string = `${folder}\\save.txt`;
  const run: string = process.argv.length > 1 ? process.argv[1] : "";
  if (run === "again") {
    return readAgain(file);
  }
  if (run !== "keep") {
    return fail(12, `the argument is "${run}", not keep or again`);
  }
  // An earlier run that was stopped may have left some.
  const before: number = leftovers(folder);
  // A first run with no second one after it leaves its save.
  if (unlinkSync(file).isOk()) {
    console.log("removed the save of an earlier run");
  }
  if (!saveOpen(NAME) || saveState() !== SAVE_READY) {
    return fail(2, `saveOpen found nowhere to keep a save: state ${saveState()}`);
  }
  if (saveRead() !== "") {
    return fail(3, "a first run read a text back");
  }
  if (!saveWrite("level 1") || saveState() !== SAVE_READY) {
    return fail(4, `the first write was not kept: state ${saveState()}`);
  }
  if (!holds(file, "level 1")) {
    return fail(5, `${file} does not hold the first text`);
  }
  if (!saveWrite(KEPT) || saveState() !== SAVE_READY) {
    return fail(6, `a write over a save was not kept: state ${saveState()}`);
  }
  if (!holds(file, KEPT) || saveRead() !== KEPT) {
    return fail(7, `${file} does not hold the second text`);
  }
  const listed = readdirSync(folder);
  if (!listed.isOk() || listed.value.indexOf("save.txt") < 0 || leftovers(folder) !== before) {
    return fail(8, `${folder} does not hold the save with no temporary file beside it`);
  }
  console.log("saved under %APPDATA%");
  return 0;
};
