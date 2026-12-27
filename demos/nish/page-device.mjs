// SPDX-License-Identifier: Apache-2.0
// The page's half of `nish/host/device` (std/host/device.wasm32.ts): vibrates
// the phone and opens the system's share sheet for a wasm module through
// three pieces of its storage. `nish/page/game` and `nish/page/gfx` attach it
// to any module whose layout has `DEVICE_CTRL`; it is not an export of its
// own.
//
// Everything read from the module's memory is untrusted: a request the page
// does not know is ignored, a vibration out of range does nothing, and each
// length is bounded by its storage before a byte is read. The address shared
// is always the page's own, never one the module names.
//
// A browser opens the sheet only close after a tap, and a step runs a little
// after the tap that caused it. So a share is asked for at once, and when the
// browser refuses for want of a tap it is kept and asked for once more inside
// the next one.

// The control words (`DEVICE_CTRL`), as std/host/device.wasm32.ts names them.
const WORD_VIBRATE = 0;
const WORD_SHARE = 1;
const WORD_STATE = 2;
const WORD_TITLE_LENGTH = 3;
const WORD_TEXT_LENGTH = 4;
const WORDS = 5;

const REQUEST_SHARE = 1;

const WAITING = 1;
const SHARED = 2;
const CANCELLED = 3;
const UNSUPPORTED = 4;

const LONGEST_MS = 1000;
const TITLE_BYTES = 1024;
const TEXT_BYTES = 1024;
/** How long a refused share waits for a tap. */
const TAP_MS = 10000;
/** What a browser counts as a tap; `touchend` comes before the `click` it causes. */
const TAPS = ["touchend", "click", "keydown"];

/** `name`'s layout entry, held to at least `least` bytes. */
const bytesField = (layout, name, least) => {
  const entry = layout[name];
  if (entry === undefined || entry === null) {
    throw new Error(`nish: the module has DEVICE_CTRL but not ${name}: build it with nish/host/device`);
  }
  if (!Number.isInteger(entry.at) || entry.at < 0 || !Number.isInteger(entry.length) || entry.length < least) {
    throw new RangeError(`nish: ${name} is a Uint8Array's layout entry of at least ${least} bytes`);
  }
  return entry;
};

/** The page's own address, read when it is shared: a page can change it without loading again. */
const pageUrl = () => globalThis.location?.href;

/** Whether this browser has a share sheet and lets this page open it: a page over plain http has none, and a frame needs `allow="web-share"`. */
const canShare = () => {
  const { navigator } = globalThis;
  return typeof navigator?.share === "function" && navigator.canShare?.({ url: pageUrl() }) !== false;
};

/** Vibrates and shares for `module`; runtime/page-device.d.ts has the whole of it. */
export const attachDevice = (module) => {
  const { layout, memory } = module;
  const ctrlField = layout.DEVICE_CTRL;
  if (!(ctrlField?.at >= 0) || ctrlField.at % 4 !== 0 || !(ctrlField.length >= WORDS)) {
    throw new RangeError("nish: DEVICE_CTRL is an Int32Array's layout entry of at least five words");
  }
  const title = bytesField(layout, "DEVICE_TITLE", TITLE_BYTES);
  const text = bytesField(layout, "DEVICE_TEXT", TEXT_BYTES);
  let view = null;
  const words = () => {
    if (view === null || view.buffer !== memory.buffer) {
      view = new Int32Array(memory.buffer, ctrlField.at, WORDS);
    }
    return view;
  };
  const supported = canShare();
  if (!supported) {
    words()[WORD_STATE] = UNSUPPORTED;
  }
  let closed = false;
  // The share under way: what it shares, and the timer of its wait for a tap.
  let sharing = null;
  let timer;

  const stopWaiting = () => {
    clearTimeout(timer);
    for (const type of TAPS) {
      globalThis.removeEventListener(type, onTap, true);
    }
  };
  const end = (state) => {
    stopWaiting();
    sharing = null;
    words()[WORD_STATE] = state;
  };
  const ask = async (refused) => {
    let state = SHARED;
    try {
      await navigator.share(sharing);
    } catch (error) {
      state = error?.name === "NotAllowedError" ? refused : CANCELLED;
    }
    if (closed) {
      return;
    }
    if (state !== WAITING) {
      end(state);
      return;
    }
    for (const type of TAPS) {
      globalThis.addEventListener(type, onTap, true);
    }
    timer = setTimeout(() => end(CANCELLED), TAP_MS);
  };
  function onTap() {
    // A touch that ends a scroll, or an Escape, is not a tap to the browser,
    // and asking inside one would spend the one more try on a refusal.
    if (navigator.userActivation?.isActive === false) {
      return;
    }
    stopWaiting();
    ask(CANCELLED);
  }

  /** The first `length` bytes at `at` as text, from a copy: `TextDecoder` refuses a shared memory's own. */
  const decode = ({ at }, length) => new TextDecoder().decode(new Uint8Array(memory.buffer, at, length).slice());

  const share = (titleLength, textLength) => {
    if (!supported) {
      end(UNSUPPORTED);
      return;
    }
    if (!(titleLength >= 0 && titleLength <= TITLE_BYTES && textLength >= 0 && textLength <= TEXT_BYTES)) {
      end(CANCELLED);
      return;
    }
    words()[WORD_STATE] = WAITING;
    sharing = { title: decode(title, titleLength), text: decode(text, textLength), url: pageUrl() };
    ask(WAITING);
  };

  return {
    beforeStep() {
      const w = words();
      const ms = w[WORD_VIBRATE];
      if (ms !== 0) {
        w[WORD_VIBRATE] = 0;
        if (ms > 0 && ms <= LONGEST_MS) {
          globalThis.navigator?.vibrate?.(ms);
        }
      }
      const request = w[WORD_SHARE];
      if (request !== 0) {
        w[WORD_SHARE] = 0;
        // The module's own `deviceShare` never asks while one is under way.
        if (request === REQUEST_SHARE && sharing === null) {
          share(w[WORD_TITLE_LENGTH], w[WORD_TEXT_LENGTH]);
        }
      }
    },
    close() {
      closed = true;
      stopWaiting();
    },
  };
};
