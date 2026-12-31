// nish/gfx/text's page half: a text box of the browser's own, that nobody
// sees, for the field that has the focus. An input method, a phone's keyboard,
// dictation and autocorrect all write in such a box and in nothing else.
// nish/page/gfx imports this file for a module whose layout has GFX_TEXT, and
// a game that takes no text never requests it. Plain ECMAScript importing
// nothing.
//
// The program says in GFX_TEXT what the field is and in GFX_TEXT_BOX what the
// box holds, and this file answers with records in GFX_TEXT_RING. However the
// box changed, the part of it that differs from before is one edit. What the
// keys are for is asked of `keydown` only for keys that type nothing: a phone
// sends it with no key in it.

// std/gfx/text.ts's words of GFX_TEXT.
const TEXT_ON = 0;
const TEXT_MASKED = 2;
const TEXT_X = 3;
const TEXT_Y = 4;
const TEXT_HEIGHT = 6;
const TEXT_FILL = 7;
const TEXT_LENGTH = 8;
const TEXT_ANCHOR = 9;
const TEXT_CURSOR = 10;
const TEXT_MOVES = 11;
const TEXT_COPIES = 12;
const TEXT_COPIED = 13;
const TEXT_TURNS = 15;
const TEXT_TOUCHED = 16;
const TEXT_LINE = 1;
// Its GFX_WROTE_ kinds.
const WROTE_EDITED = 3;
const WROTE_SELECTED = 4;
const WROTE_COMPOSING = 5;
const WROTE_PASTED = 6;
/** Its GFX_CLIPBOARD_BYTES: a longer text is refused whole. */
const TEXT_MAX = 65536;
/** The bytes of a record before its text: four little-endian words. */
const RECORD_HEAD = 16;
/** std/gfx/input.ts's GFX_EVENT_TEXT, which says when a text record came among the keys. */
const EVENT_TEXT = 25;
/**
 * How long a phone rests after a composition: browsers differ on whether an `input` still follows.
 * What is typed in that time is undone with the composition.
 */
const REST_MS = 250;
/** How much of the window a keyboard takes at least, in CSS pixels. */
const KEYBOARD_MIN = 120;

/** The keys that move the cursor, which are the field's with any modifier. */
const MOVES = /^(Arrow|Home|End|Page)/;
/** The other keys that are the field's with Control or Command. */
const COMMANDS = /^([ayz]|Enter)$/i;
/** The named keys that the box answers itself, as an edit. */
const EDITS = /^(Backspace|Delete|Insert|Enter)$/;

const BOX_STYLE =
  "position:absolute;width:1px;margin:0;border:0;padding:0;outline:0;resize:none;overflow:hidden;" +
  "white-space:pre;opacity:0;pointer-events:none;color:transparent;caret-color:transparent;background:transparent;" +
  // Under 16 pixels an iPhone zooms the page to a box it focuses.
  "font-size:16px";

/** Whether `at` is between the two halves of one character of `text`. */
const splitsPair = (text, at) => {
  const before = text.charCodeAt(at - 1);
  const after = text.charCodeAt(at);
  return before >= 0xd800 && before < 0xdc00 && after >= 0xdc00 && after < 0xe000;
};

/**
 * The one edit that makes `was` into `now`: `was` from `from` up to `to` becomes
 * `text`. In "aa" to "aaa" three edits would do. This gives the one that ends
 * where the cursor is, which is what was typed.
 *
 * @param was - the text before
 * @param now - the text after
 * @param cursor - where the cursor is in `now`
 * @returns the edit
 */
export const editBetween = (was, now, cursor) => {
  const most = Math.min(was.length, now.length - cursor);
  let kept = 0;
  while (kept < most && was[was.length - 1 - kept] === now[now.length - 1 - kept]) {
    kept++;
  }
  if (splitsPair(was, was.length - kept) || splitsPair(now, now.length - kept)) {
    kept--;
  }
  const shorter = Math.min(was.length, now.length) - kept;
  let from = 0;
  while (from < shorter && was[from] === now[from]) {
    from++;
  }
  if (splitsPair(was, from) || splitsPair(now, from)) {
    from--;
  }
  return { from, to: was.length - kept, text: now.slice(from, now.length - kept) };
};

/**
 * Keeps a hidden text box and std/gfx/text.ts's field the same. `poll()` runs
 * at the top of each frame and `after()` once the program has drawn: it is then
 * that the box follows what the program did.
 *
 * @param options - `canvas`, `storage()` giving the module's storage views,
 *   `ring` (page.mjs's byteRingOver of GFX_TEXT_RING), `input`
 *   (page-gfx.mjs's createGfxInput) and `unlock()`, called in each key's event
 * @returns what page-gfx.mjs asks of it
 */
export const createGfxText = ({ canvas, storage, ring, input, unlock }) => {
  const page = canvas.ownerDocument;
  const encoder = new TextEncoder();
  // Without `ignoreBOM` a U+FEFF at the front is dropped, and every place after it is wrong.
  const decoder = new TextDecoder("utf-8", { ignoreBOM: true });
  // The two boxes, each made when a field needs it, and the one in use.
  const boxes = {};
  let box = null;
  let listenTo = () => {};
  // The box as the program knows it.
  let was = "";
  let start = 0;
  let end = 0;
  let isBack = false;
  // The words the box followed last.
  let on = 0;
  let filled = 0;
  let moved = 0;
  let turned = 0;
  let copied = storage().GFX_TEXT[TEXT_COPIES];
  let isComposing = false;
  // Whether the program was told of the composition.
  let isTold = false;
  let resting = 0;
  // Set while this file moves the focus itself.
  let isMoving = false;
  let isShift = false;
  // Answers the clipboard of the `copy` or `cut` event that waits for the program.
  let waiting = null;

  const bytesOf = (text) => encoder.encode(text);
  // Where a place in a text is in its bytes.
  const byteAt = (text, i) => bytesOf(text.slice(0, i)).length;
  const textOf = (bytes, count) => decoder.decode(bytes.slice(0, Math.max(count, 0)));

  // A record goes with its place among the keys, or neither goes.
  const push = (wrote, from, to, bytes = new Uint8Array(0)) => {
    const size = RECORD_HEAD + bytes.length;
    if (ring.free() < size || !input.push(EVENT_TEXT, 0, 0, 0, 0, 0, 0)) {
      return false;
    }
    const record = new Uint8Array(size);
    const view = new DataView(record.buffer);
    [wrote, from, to, filled].forEach((word, i) => view.setInt32(4 * i, word, true));
    record.set(bytes, RECORD_HEAD);
    return ring.push(record);
  };

  const point = () => {
    const direction = isBack ? "backward" : "forward";
    const isThere = box.selectionStart === start && box.selectionEnd === end;
    // Setting what is set already would still end an iPhone's suggestions.
    if (!isThere || (start !== end && box.selectionDirection !== direction)) {
      box.setSelectionRange(start, end, direction);
    }
  };

  const restore = () => {
    box.value = was;
    point();
  };

  // Tells the program what changed in the box. What a full ring refuses is
  // still a change at the next frame.
  const sync = () => {
    if (box === null || on === 0) {
      return;
    }
    if (isComposing && !isTold) {
      isTold = push(WROTE_COMPOSING, 1, 0);
    }
    const now = box.value;
    if (now !== was) {
      const edit = editBetween(was, now, box.selectionEnd);
      const bytes = bytesOf(edit.text);
      if (bytes.length > TEXT_MAX) {
        restore();
        return;
      }
      if (!push(WROTE_EDITED, byteAt(was, edit.from), byteAt(was, edit.to), bytes)) {
        return;
      }
      was = now;
      start = edit.from + edit.text.length;
      end = start;
      isBack = false;
    }
    const isBackNow = box.selectionDirection === "backward" && box.selectionStart !== box.selectionEnd;
    if (box.selectionStart !== start || box.selectionEnd !== end || isBackNow !== isBack) {
      const low = byteAt(was, box.selectionStart);
      const top = byteAt(was, box.selectionEnd);
      if (!push(WROTE_SELECTED, isBackNow ? top : low, isBackNow ? low : top)) {
        return;
      }
      start = box.selectionStart;
      end = box.selectionEnd;
      isBack = isBackNow;
    }
    if (!isComposing && isTold) {
      isTold = !push(WROTE_COMPOSING, 0, 0);
    }
  };

  // Ends the rest after a composition, and tells of what happened in it.
  const settle = () => {
    if (resting !== 0) {
      clearTimeout(resting);
      resting = 0;
      isComposing = false;
    }
    sync();
  };

  const rest = () => {
    if (isComposing && resting === 0) {
      resting = setTimeout(settle, REST_MS);
    }
  };

  const focusBox = () => {
    isMoving = true;
    box.focus({ preventScroll: true });
    isMoving = false;
  };

  const refocus = () => {
    isMoving = true;
    box.blur();
    focusBox();
  };

  // Nothing else ends a composition that the box must let go of.
  const drop = () => {
    clearTimeout(resting);
    resting = 0;
    if (isComposing) {
      isComposing = false;
      if (focused() === box) {
        refocus();
      }
    }
  };

  // A key that the program is to have, as if it was pressed on the canvas.
  const strike = (e) => {
    input.keyDown(e, true);
    input.keyUp(e);
  };

  // The key as a Latin keyboard has it: a Russian one says "ф" for Control and A.
  const latin = (e) => {
    const [, letter] = /^Key([AYZ])$/.exec(e.code) ?? [];
    if (letter === undefined || e.key.charCodeAt(0) < 128) {
      return e;
    }
    const { code, repeat, shiftKey, ctrlKey, metaKey, timeStamp } = e;
    const key = letter.toLowerCase();
    return { key, code, repeat, shiftKey, ctrlKey, metaKey, timeStamp, preventDefault: () => e.preventDefault() };
  };

  const keyDown = (e) => {
    unlock();
    isShift = e.shiftKey === true;
    // 229 is a key that the input method takes.
    if (e.isComposing === true || e.keyCode === 229 || typeof e.key !== "string") {
      return;
    }
    const isCommand = (e.ctrlKey === true || e.metaKey === true) && e.altKey !== true;
    const isPlain = !isCommand && e.altKey !== true;
    const said = isCommand ? latin(e) : e;
    // A character past U+FFFF has two units, and is text, not a key's name.
    const isNamed = [...e.key].length > 1;
    const isOurs =
      MOVES.test(e.key) || (isCommand && COMMANDS.test(said.key)) || (isPlain && isNamed && !EDITS.test(e.key));
    if (isOurs) {
      settle();
      input.keyDown(said, true);
      if (e.metaKey === true) {
        // A Mac tells of no release while Command is down.
        input.keyUp(e);
      }
    }
  };

  // Enter and undo, which a phone tells of here and nowhere else.
  const before = (e) => {
    const isBreak = e.inputType === "insertLineBreak" || e.inputType === "insertParagraph";
    const isUndo = e.inputType === "historyUndo";
    if (!isBreak && !isUndo && e.inputType !== "historyRedo") {
      return;
    }
    // A break that cannot be stopped is an edit of the box, which a field of one
    // line refuses. Such a field still has to hear of the key.
    if (e.cancelable === false && !(isBreak && storage().GFX_TEXT[TEXT_LINE] !== 0)) {
      return;
    }
    e.preventDefault();
    settle();
    const { timeStamp } = e;
    strike(isBreak ? { key: "Enter", shiftKey: isShift, timeStamp } : { key: isUndo ? "z" : "y", ctrlKey: true, timeStamp });
  };

  // A browser lets a page write its clipboard while a key's event runs, and the
  // program answers a frame later, so what is written is a promise.
  const copy = (key) => (e) => {
    e.preventDefault();
    settle();
    waiting?.no();
    waiting = null;
    strike({ key, ctrlKey: true, timeStamp: e.timeStamp });
    const { ClipboardItem: Item } = globalThis;
    const { clipboard } = globalThis.navigator;
    if (typeof Item !== "function" || typeof clipboard?.write !== "function") {
      return;
    }
    const text = new Promise((yes, no) => {
      waiting = { yes, no };
    });
    // A refusal leaves the clipboard as it was, which is all that can be done.
    text.catch(() => {});
    try {
      clipboard.write([new Item({ "text/plain": text })]).catch(() => {});
    } catch {
      waiting = null;
    }
  };

  const paste = (e) => {
    e.preventDefault();
    settle();
    const text = e.clipboardData?.getData("text/plain") ?? "";
    // Its length first: a text of any size would be copied whole to count its bytes.
    if (text.length > 0 && text.length <= TEXT_MAX) {
      const bytes = bytesOf(text);
      if (bytes.length <= TEXT_MAX) {
        push(WROTE_PASTED, 0, 0, bytes);
      }
    }
  };

  // The box or the canvas that has the focus. For a canvas in a shadow root, the page names only its host.
  const focused = () => canvas.getRootNode().activeElement;

  const isOwn = (target) => target === canvas || (target !== null && (target === boxes.text || target === boxes.masked));

  const boxFor = (isMasked) => {
    const kind = isMasked ? "masked" : "text";
    if (boxes[kind] !== undefined) {
      return boxes[kind];
    }
    const made = page.createElement(isMasked ? "input" : "textarea");
    if (isMasked) {
      made.type = "password";
      made.setAttribute("autocapitalize", "off");
      made.setAttribute("autocorrect", "off");
    }
    made.setAttribute("autocomplete", "off");
    made.spellcheck = false;
    made.tabIndex = -1;
    made.style.cssText = BOX_STYLE;
    listenTo(made, "keydown", keyDown);
    listenTo(made, "keyup", input.keyUp);
    listenTo(made, "beforeinput", before);
    listenTo(made, "input", sync);
    listenTo(made, "copy", copy("c"));
    listenTo(made, "cut", copy("x"));
    listenTo(made, "paste", paste);
    listenTo(made, "compositionstart", () => {
      settle();
      isComposing = true;
      sync();
    });
    listenTo(made, "compositionend", rest);
    listenTo(made, "blur", (e) => {
      if (!isMoving) {
        // A box that is left is not always told that the composition ended.
        rest();
        if (!isOwn(e.relatedTarget)) {
          input.focus(false);
        }
      }
    });
    listenTo(made, "focus", (e) => {
      if (!isMoving && !isOwn(e.relatedTarget)) {
        input.focus(true);
      }
    });
    canvas.parentNode.appendChild(made);
    boxes[kind] = made;
    return made;
  };

  // Puts the box where the cursor is: an input method opens its window there.
  const place = (words) => {
    turned = words[TEXT_TURNS];
    const { clientWidth, clientHeight } = canvas;
    // Kept on the canvas: a box past its edge would make the page scroll.
    const inside = (at, size) => Math.min(Math.max(at, 0), Math.max(size - 1, 0));
    const left = inside((words[TEXT_X] * clientWidth) / Math.max(canvas.width, 1), clientWidth);
    const top = inside((words[TEXT_Y] * clientHeight) / Math.max(canvas.height, 1), clientHeight);
    const height = (words[TEXT_HEIGHT] * clientHeight) / Math.max(canvas.height, 1);
    box.style.left = `${canvas.offsetLeft + left}px`;
    box.style.top = `${canvas.offsetTop + top}px`;
    box.style.height = `${Math.min(Math.max(height, 1), clientHeight - top)}px`;
  };

  const turn = (words) => {
    drop();
    on = words[TEXT_ON];
    isTold = false;
    if (boxes.masked !== undefined) {
      // A password does not stay in the page. The next field fills its box again.
      boxes.masked.value = "";
      was = "";
      start = 0;
      end = 0;
    }
    if (on === 0) {
      return;
    }
    box = boxFor(words[TEXT_MASKED] !== 0);
    // Never from another part of the page: the viewer is there.
    if (isOwn(focused())) {
      focusBox();
    }
  };

  const follow = (words, bytes) => {
    if (words[TEXT_FILL] !== filled || words[TEXT_MOVES] !== moved) {
      drop();
    }
    if (words[TEXT_FILL] !== filled) {
      filled = words[TEXT_FILL];
      // A text box makes one break of a carriage return and a line feed, and
      // every place after it would be wrong.
      was = textOf(bytes, words[TEXT_LENGTH]).replaceAll("\r", " ");
      if (box.value !== was) {
        box.value = was;
      }
    }
    if (words[TEXT_MOVES] !== moved) {
      moved = words[TEXT_MOVES];
      const anchor = textOf(bytes, words[TEXT_ANCHOR]).length;
      const cursor = textOf(bytes, words[TEXT_CURSOR]).length;
      start = Math.min(anchor, cursor);
      end = Math.max(anchor, cursor);
      isBack = cursor < anchor;
      point();
    }
    if (words[TEXT_TURNS] !== turned) {
      place(words);
    }
  };

  const write = (words, bytes) => {
    if (words[TEXT_COPIES] === copied) {
      waiting?.no();
    } else {
      copied = words[TEXT_COPIES];
      const text = textOf(bytes, words[TEXT_COPIED]);
      if (waiting === null) {
        // Outside a key or a click a browser may refuse it.
        globalThis.navigator.clipboard?.writeText(text).catch(() => {});
      } else {
        waiting.yes(new Blob([text], { type: "text/plain" }));
      }
    }
    waiting = null;
  };

  return {
    /** Sends again what a full ring refused. */
    poll: () => {
      if (box !== null && on !== 0 && resting === 0) {
        sync();
      }
    },
    /** Has the box and the clipboard follow what the program did in this frame. */
    after: () => {
      const { GFX_TEXT: words, GFX_TEXT_BOX, GFX_TEXT_CLIP } = storage();
      write(words, GFX_TEXT_CLIP);
      if (words[TEXT_ON] !== on) {
        turn(words);
      }
      if (on !== 0) {
        follow(words, GFX_TEXT_BOX);
      } else if (focused() !== canvas && isOwn(focused()) && words[TEXT_TOUCHED] === 0) {
        // The browser gives a box the focus again with the window.
        canvas.focus({ preventScroll: true });
      }
    },
    /** Whether a field takes text, which then has the focus rather than the canvas. */
    hold: () => {
      if (on !== 0) {
        focusBox();
      }
      return on !== 0;
    },
    /** Whether the focus that the canvas lost or got went to or came from a box. */
    isNear: (e) => isMoving || isOwn(e?.relatedTarget ?? null),
    listen: (listener) => {
      listenTo = listener;
      // A press that moves the focus to the canvas would close a phone's keyboard.
      listener(canvas, "mousedown", (e) => {
        if (on !== 0) {
          e.preventDefault();
        }
      });
      // An iPhone opens its keyboard only for a box that gets the focus in this event.
      listener(
        canvas,
        "touchend",
        (e) => {
          const words = storage().GFX_TEXT;
          if (words[TEXT_TOUCHED] === 0) {
            return;
          }
          e.preventDefault();
          box ??= boxFor(false);
          const view = globalThis.visualViewport;
          const shown = view === null || view === undefined ? 0 : view.height * view.scale;
          if (focused() === box && globalThis.innerHeight - shown < KEYBOARD_MIN) {
            // It has the focus and no keyboard: the viewer sent that away.
            refocus();
          } else {
            focusBox();
          }
        },
        { passive: false },
      );
      listener(page, "selectionchange", () => {
        if (box !== null && focused() === box) {
          sync();
        }
      });
    },
    close: () => {
      clearTimeout(resting);
      waiting?.no();
      on = 0;
      boxes.text?.remove();
      boxes.masked?.remove();
    },
  };
};
