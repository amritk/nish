// The mutants tests/host-device/mutants.mjs runs: each takes out or
// changes one guard or one step of runtime/page-device.mjs, or of the file of
// runtime/ its `file` names, and names the check of check.mjs that fails first without it.
// check.mjs applies one to the text it loads, so no edited copy of the page
// file is ever on disk.

/** `what` as `from` turned into `to`, and the check that `fails` on it. */
export const MUTANTS = [
  {
    what: "that keeps the vibration word",
    from: "        w[WORD_VIBRATE] = 0;\n",
    to: "",
    fails: "vibrate: a request is taken once",
  },
  {
    what: "that vibrates for any length",
    from: "if (ms > 0 && ms <= LONGEST_MS) {",
    to: "if (true) {",
    fails: "vibrate: a length the module's calls never write does nothing",
  },
  {
    what: "that needs a phone that vibrates",
    from: "globalThis.navigator?.vibrate?.(ms);",
    to: "globalThis.navigator.vibrate(ms);",
    fails: "vibrate: a browser without it is let be",
  },
  {
    what: "that keeps the share word",
    from: "        w[WORD_SHARE] = 0;\n",
    to: "",
    fails: "share: the request is taken once",
  },
  {
    what: "that takes any share word for a request",
    from: "request === REQUEST_SHARE && ",
    to: "",
    fails: "share: a request word it does not know is ignored",
  },
  {
    what: "that opens a second sheet over the first",
    from: " && sharing === null",
    to: "",
    fails: "share: a request written over one under way is dropped",
  },
  {
    what: "that shares no address",
    from: "url: pageUrl() };",
    to: "};",
    fails: "share: the page's title, text and own address reach the browser",
  },
  {
    what: "that keeps the first address it read",
    from: "const pageUrl = () => globalThis.location?.href;",
    to: "let first;\nconst pageUrl = () => (first ??= globalThis.location?.href);",
    fails: "share: the address is the page's when it is shared",
  },
  {
    what: "that takes any length",
    from: "if (!(titleLength >= 0 && titleLength <= TITLE_BYTES && textLength >= 0 && textLength <= TEXT_BYTES)) {",
    to: "if (false) {",
    fails: "share: a length past its storage is cancelled, and nothing is shared",
  },
  {
    what: "that decodes the memory in place",
    from: ".slice());",
    to: ");",
    fails: "share: a shared memory's text is copied before it is decoded",
  },
  {
    what: "that forgets a memory can grow",
    from: "if (view === null || view.buffer !== memory.buffer) {",
    to: "if (view === null) {",
    fails: "share: a memory that grew while the sheet was open is written",
  },
  {
    what: "that takes a closed sheet for a share",
    from: "refused : CANCELLED;",
    to: "refused : SHARED;",
    fails: "share: a sheet the player closed reads cancelled",
  },
  {
    what: "that waits for a tap after a closed sheet",
    from: 'error?.name === "NotAllowedError" ? refused : CANCELLED;',
    to: "refused;",
    fails: "share: a sheet the player closed reads cancelled",
  },
  {
    what: "that gives up without a tap",
    from: "ask(WAITING);",
    to: "ask(CANCELLED);",
    fails: "tap: a share refused for want of a tap keeps waiting",
  },
  {
    what: "that tries for ever",
    from: "ask(CANCELLED);",
    to: "ask(WAITING);",
    fails: "tap: a second refusal is the last",
  },
  {
    what: "that asks inside what is not a tap",
    from: "navigator.userActivation?.isActive === false",
    to: "false",
    fails: "tap: an event the browser does not count as a tap spends nothing",
  },
  {
    what: "that keeps listening after the tap",
    from: "    stopWaiting();\n    ask(CANCELLED);",
    to: "    ask(CANCELLED);",
    fails: "tap: a touch and the click it causes open the sheet once",
  },
  {
    what: "that waits for a tap for ever",
    from: "timer = setTimeout(() => end(CANCELLED), TAP_MS);",
    to: "",
    fails: "tap: the wait is ten seconds",
  },
  {
    what: "that leaves the timer running",
    from: "    clearTimeout(timer);\n",
    to: "",
    fails: "tap: a tap in time stops the timer",
  },
  {
    what: "that writes nothing where there is no share sheet",
    from: "  if (!supported) {\n    words()[WORD_STATE] = UNSUPPORTED;\n  }\n",
    to: "",
    fails: "unsupported: a browser with no share sheet says so before the first step",
  },
  {
    what: "that does not ask whether the page may share",
    from: " && navigator.canShare?.({ url: pageUrl() }) !== false",
    to: "",
    fails: "unsupported: and so does one that will not let this page share",
  },
  {
    what: "that waits for a sheet that cannot open",
    from: "    if (!supported) {\n      end(UNSUPPORTED);\n      return;\n    }\n",
    to: "",
    fails: "unsupported: a request written anyway is refused",
  },
  {
    what: "that writes after it closed",
    from: "    if (closed) {\n      return;\n    }\n",
    to: "",
    fails: "close: a sheet that ends afterwards writes nothing",
  },
  {
    what: "that listens after it closed",
    from: "      closed = true;\n      stopWaiting();\n",
    to: "      closed = true;\n",
    fails: "close: nothing listens for a tap",
  },
  {
    what: "that takes a control entry of any length",
    from: " || !(ctrlField.length >= WORDS)",
    to: "",
    fails: "attach: a DEVICE_CTRL too short is refused",
  },
  {
    what: "that takes storage of any length",
    from: " || entry.length < least",
    to: "",
    fails: "attach: storage too short is refused",
  },
  {
    what: "that names no missing storage",
    from: "if (entry === undefined || entry === null) {",
    to: "if (false) {",
    fails: "attach: DEVICE_CTRL without its siblings is refused",
  },
  {
    what: "that reads only text that is UTF-8",
    from: "new TextDecoder().decode(",
    to: 'new TextDecoder("utf-8", { fatal: true }).decode(',
    fails: "share: bytes that are no UTF-8 are replaced",
  },
  {
    what: "that waits for a tap after a share that failed",
    from: 'error?.name === "NotAllowedError" ? refused : CANCELLED;',
    to: 'error?.name === "AbortError" ? CANCELLED : refused;',
    fails: "share: and so does one that failed",
  },
  {
    what: "that listens after the canvas",
    from: "globalThis.addEventListener(type, onTap, true);",
    to: "globalThis.addEventListener(type, onTap);",
    fails: "tap: a touch and the click it causes open the sheet once",
  },
  {
    what: "that stops listening in the wrong phase",
    from: "globalThis.removeEventListener(type, onTap, true);",
    to: "globalThis.removeEventListener(type, onTap);",
    fails: "tap: a touch and the click it causes open the sheet once",
  },
  {
    what: "that says nothing when no tap came",
    from: "setTimeout(() => end(CANCELLED), TAP_MS)",
    to: "setTimeout(stopWaiting, TAP_MS)",
    fails: "tap: none in ten seconds is cancelled",
  },
  {
    what: "that waits for a tap after it closed",
    from: "    if (closed) {",
    to: "    if (closed && state !== WAITING) {",
    fails: "close: a refusal that arrives afterwards waits for no tap",
  },
  {
    what: "that takes a control entry at any address",
    from: " || ctrlField.at % 4 !== 0",
    to: "",
    fails: "attach: and one that is no words' place",
  },
  {
    what: "without the part",
    file: "page-parts.mjs",
    from: 'key: "DEVICE_CTRL",',
    to: 'key: "NO_CTRL",',
    fails: "parts: a page attaches it by the module's storage",
  },
];

/** The file of `runtime/` mutant `index` edits. */
export const fileOf = (index) => MUTANTS[index].file ?? "page-device.mjs";

/** `source` with mutant `index` made, in memory alone. */
export const mutated = (source, index) => {
  const { what, from, to } = MUTANTS[index];
  const found = source.split(from).length - 1;
  if (found !== 1) {
    throw new Error(`the text of "${what}" is ${found} times in ${fileOf(index)}, not once`);
  }
  return source.replace(from, () => to);
};
