// The mutants tests/host-save/mutants.mjs runs: each takes out or changes one
// guard or one step of runtime/page-save.mjs, or of the file of runtime/ its
// `file` names, and names the check of check.mjs that fails first without it.
// check.mjs applies one to the text it loads, so no edited copy of the page
// file is ever on disk.

/** `what` as `from` turned into `to`, and the check that `fails` on it. */
export const MUTANTS = [
  {
    what: "that keeps every save under one key",
    from: "const key = `nish:${name}`;",
    to: 'const key = "nish:tower";',
    fails: "page: a page of another name does not",
  },
  {
    what: "that uses the name as the key",
    from: "const key = `nish:${name}`;",
    to: "const key = name;",
    fails: "page: the save under the option's name is read before the game starts",
  },
  {
    what: "that keeps the request word",
    from: "      w[WORD_REQUEST] = 0;\n",
    to: "",
    fails: "page: once",
  },
  {
    what: "that stores at every step",
    from: "if (w[WORD_REQUEST] !== 0) {",
    to: "if (true) {",
    fails: "page: once",
  },
  {
    what: "that decodes past a leading U+FEFF",
    from: ", ignoreBOM: true",
    to: "",
    fails: "page: text beyond ASCII, a leading U+FEFF and a zero byte come back whole",
  },
  {
    what: "that stores nothing at a stop",
    from: '      globalThis.removeEventListener?.("pagehide", afterStep);\n      afterStep();\n',
    to: '      globalThis.removeEventListener?.("pagehide", afterStep);\n',
    fails: "page: text beyond ASCII, a leading U+FEFF and a zero byte come back whole",
  },
  {
    what: "that lets the page go away with a save waiting",
    from: '  globalThis.addEventListener?.("pagehide", afterStep);\n',
    to: "",
    fails: "last: a save made in setup is kept by the page going away",
  },
  {
    what: "that leaves its listener on",
    from: '      globalThis.removeEventListener?.("pagehide", afterStep);\n',
    to: "",
    fails: "last: a page listens for one event",
  },
  {
    what: "that needs storage to be there",
    from: "  } catch {\n    return null;\n",
    to: "  } catch (error) {\n    throw error;\n",
    fails: "nothing throws out of a check",
  },
  {
    what: "that lets a full store throw into the game",
    from: "    } catch {\n      return REFUSED;\n",
    to: "    } catch (error) {\n      throw error;\n",
    fails: "nothing throws out of a check",
  },
  {
    what: "that says a refused write was kept",
    from: "    } catch {\n      return REFUSED;\n",
    to: "    } catch {\n      return READY;\n",
    fails: "refused: a full store refuses the write",
  },
  {
    what: "that takes a stored value of any length",
    from: "bytes !== null && bytes.length <= MAX_BYTES",
    to: "bytes !== null",
    fails: "edited: and nothing is written past the module's storage (characters within the limit and bytes past it)",
  },
  {
    what: "that counts characters for bytes one short of the limit",
    from: "bytes.length <= MAX_BYTES",
    to: "bytes.length < MAX_BYTES",
    fails: "edited: one of exactly the limit is a save",
  },
  {
    what: "that stores bytes that are not text",
    from: "fatal: true, ",
    to: "",
    fails: "module's bytes: ones that are not UTF-8 are refused, not changed",
  },
  {
    what: "that takes any length",
    from: "if (!(length >= 0 && length <= MAX_BYTES)) {",
    to: "if (false) {",
    fails: "module's bytes: a length of 16385 stores nothing",
  },
  {
    what: "that decodes the memory in place",
    from: ".slice(),",
    to: ",",
    fails: "shared memory: its text is copied before it is decoded",
  },
  {
    what: "that forgets a memory can grow",
    from: "  const afterStep = () => {\n    const w = words();\n",
    to: "  const afterStep = () => {\n",
    fails: "grown memory: a save is stored from where it is now",
  },
  {
    what: "that takes a control entry of any length",
    from: " || !(ctrlField.length >= WORDS)",
    to: "",
    fails: "attach: a SAVE_CTRL too short is refused",
  },
  {
    what: "that takes a control entry at any address",
    from: " || ctrlField.at % 4 !== 0",
    to: "",
    fails: "attach: and one that is no words' place",
  },
  {
    what: "that takes a module without its text",
    from: "if (textField === undefined || textField === null) {",
    to: "if (false) {",
    fails: "attach: SAVE_CTRL without its text is refused",
  },
  {
    what: "that takes text storage of any size",
    from: " || !(textField.length >= MAX_BYTES)",
    to: "",
    fails: "attach: storage too short is refused",
  },
  {
    what: "that takes a name of any letters",
    from: "[a-z\\d-]{0,63}$/;",
    to: "/;",
    fails: 'attach: both halves refuse the name "65 letters"',
  },
  {
    what: "that takes a Windows device's name",
    from: "(?!(?:con|prn|aux|nul|com\\d|lpt\\d)$)",
    to: "",
    fails: 'attach: both halves refuse the name "con"',
  },
  {
    what: "that takes a name that is no string",
    from: 'typeof name !== "string" || ',
    to: "",
    fails: "attach: a name that is no string is refused",
  },
  {
    what: "without the part",
    file: "page-parts.mjs",
    from: 'key: "SAVE_CTRL",',
    to: 'key: "NO_CTRL",',
    fails: "parts: a page attaches it by the module's storage, under its option",
  },
  {
    what: "that opens storage for a page with no option",
    from: "name === undefined ? null : openStorage(key)",
    to: "openStorage(key)",
    fails: "attach: with no name there is no save, whatever the browser holds",
  },
];

/** The file of `runtime/` mutant `index` edits. */
export const fileOf = (index) => MUTANTS[index].file ?? "page-save.mjs";

/** `source` with mutant `index` made, in memory alone. */
export const mutated = (source, index) => {
  const { what, from, to } = MUTANTS[index];
  const found = source.split(from).length - 1;
  if (found !== 1) {
    throw new Error(`the text of "${what}" is ${found} times in ${fileOf(index)}, not once`);
  }
  return source.replace(from, () => to);
};
