// SPDX-License-Identifier: Apache-2.0
// The page's half of `nish/host/save` (std/host/save.wasm32.ts): keeps a wasm
// module's save in the browser's `localStorage`, through two pieces of the
// module's storage. `nish/page/game` and `nish/page/gfx` attach it to any
// module whose layout has `SAVE_CTRL`; it is not an export of its own.
//
// The save's key is the page's to name, never the module's. What is read from
// the module's memory is untrusted: the length is bounded by the storage, and
// bytes that are not UTF-8 are refused, where the desktop half keeps them: the
// browser stores text, which could not give them back. What is read from the browser is
// untrusted too: a player can edit it, so a value that does not fit is no save.

// The control words (`SAVE_CTRL`), as std/host/save.wasm32.ts names them.
const WORD_REQUEST = 0;
const WORD_STATE = 1;
const WORD_LENGTH = 2;
const WORDS = 4;

const OFF = 1;
const READY = 2;
const REFUSED = 3;

const MAX_BYTES = 16384;

/** `saveNameOk`'s rule (std/host/save-place.ts): the names Windows keeps for devices, then the letters. */
const NAME = /^(?!(?:con|prn|aux|nul|com\d|lpt\d)$)[a-z\d][a-z\d-]{0,63}$/;

/** The browser's storage and what it holds under `key`, or null when the browser blocks it: even naming it throws then. */
const openStorage = (key) => {
  try {
    const storage = globalThis.localStorage;
    return { storage, value: storage.getItem(key) ?? "" };
  } catch {
    return null;
  }
};

/** Keeps `module`'s save; runtime/page-save.d.ts has the whole of it. */
export const attachSave = (module, name) => {
  const { layout, memory } = module;
  const ctrlField = layout.SAVE_CTRL;
  if (!(ctrlField?.at >= 0) || ctrlField.at % 4 !== 0 || !(ctrlField.length >= WORDS)) {
    throw new RangeError("nish: SAVE_CTRL is an Int32Array's layout entry of at least four words");
  }
  const textField = layout.SAVE_TEXT;
  if (textField === undefined || textField === null) {
    throw new Error("nish: the module has SAVE_CTRL but not SAVE_TEXT: build it with nish/host/save");
  }
  if (!Number.isInteger(textField.at) || textField.at < 0 || !(textField.length >= MAX_BYTES)) {
    throw new RangeError(`nish: SAVE_TEXT is a Uint8Array's layout entry of at least ${MAX_BYTES} bytes`);
  }
  if (name !== undefined && (typeof name !== "string" || !NAME.test(name))) {
    throw new RangeError(
      "nish: the page's `save` option is 1 to 64 lowercase letters, digits and `-`, starting with a letter or a digit, and not a Windows device name",
    );
  }
  const words = () => new Int32Array(memory.buffer, ctrlField.at, WORDS);
  const key = `nish:${name}`;
  const opened = name === undefined ? null : openStorage(key);
  if (opened === null) {
    words()[WORD_STATE] = OFF;
    return { afterStep() {}, close() {} };
  }
  const { storage, value } = opened;
  // A character is at least a byte, so a value longer than this is not encoded to learn that.
  const bytes = value.length > MAX_BYTES ? null : new TextEncoder().encode(value);
  const w = words();
  if (bytes !== null && bytes.length <= MAX_BYTES) {
    new Uint8Array(memory.buffer, textField.at, bytes.length).set(bytes);
    w[WORD_LENGTH] = bytes.length;
  }
  w[WORD_STATE] = READY;

  const store = (length) => {
    if (!(length >= 0 && length <= MAX_BYTES)) {
      return REFUSED;
    }
    try {
      // From a copy: `TextDecoder` refuses a shared memory's own bytes. Fatal,
      // so bytes that are not text are refused, not stored as other ones, and
      // a leading U+FEFF is the program's to keep.
      const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
        new Uint8Array(memory.buffer, textField.at, length).slice(),
      );
      storage.setItem(key, text);
      return READY;
    } catch {
      return REFUSED;
    }
  };
  const afterStep = () => {
    const w = words();
    if (w[WORD_REQUEST] !== 0) {
      w[WORD_REQUEST] = 0;
      w[WORD_STATE] = store(w[WORD_LENGTH]);
    }
  };
  globalThis.addEventListener?.("pagehide", afterStep);

  return {
    afterStep,
    close() {
      globalThis.removeEventListener?.("pagehide", afterStep);
      afterStep();
    },
  };
};
