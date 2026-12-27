// nish/gfx/input's page half for a mouse look: the pointer lock, the locked
// mouse's motion, keys by position and the device's orientation, as
// std/gfx/input.ts's records. nish/page/gfx imports this file for a module
// whose layout has GFX_POINTER_LOCK, and a game that reads no input never
// requests it. Plain ECMAScript importing nothing; every browser object is
// read from `globalThis` when it is used.

// std/gfx/input.ts's records and actions.
const EVENT_MOTION = 21;
const EVENT_PHYSICAL_KEY = 22;
const EVENT_LOCK = 23;
const EVENT_ORIENTATION = 24;
const ACTION_PRESS = 1;
const ACTION_RELEASE = 3;
// GFX_MOTION_FIXED and GFX_ANGLE_FIXED: the parts a pixel and a degree are sent in.
const FIXED = 256;
// The furthest one record moves an axis, as std/gfx/input.ts's native half
// holds it: what is past it goes with the next record.
const MOTION_LIMIT = 2 ** 30;
const FULL_TURN = 360;

// `KeyboardEvent.code` to the USB HID usage GFX_KEY_* names, which is also
// SDL's scancode. A run of names takes consecutive usages from its first.
const KEY_RUNS = [
  [4, Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ", (c) => `Key${c}`)],
  [30, Array.from("1234567890", (c) => `Digit${c}`)],
  [40, "Enter Escape Backspace Tab Space Minus Equal BracketLeft BracketRight Backslash".split(" ")],
  [51, "Semicolon Quote Backquote Comma Period Slash CapsLock".split(" ")],
  [58, Array.from({ length: 12 }, (_, i) => `F${i + 1}`)],
  [73, "Insert Home PageUp Delete End PageDown ArrowRight ArrowLeft ArrowDown ArrowUp".split(" ")],
  [84, "NumpadDivide NumpadMultiply NumpadSubtract NumpadAdd NumpadEnter".split(" ")],
  [89, Array.from("1234567890", (c) => `Numpad${c}`)],
  [99, ["NumpadDecimal", "IntlBackslash"]],
  [224, "ControlLeft ShiftLeft AltLeft MetaLeft ControlRight ShiftRight AltRight MetaRight".split(" ")],
];
const META_LEFT = 227;
const META_RIGHT = 231;

/** Each `KeyboardEvent.code` this half knows, with its GFX_KEY_* position. */
const KEY_POSITIONS = new Map(KEY_RUNS.flatMap(([first, codes]) => codes.map((code, i) => [code, first + i])));

const isMeta = (key) => key === META_LEFT || key === META_RIGHT;
const finite = (n) => (Number.isFinite(n) ? n : 0);
const within = (n, limit) => Math.min(Math.max(n, -limit), limit);
const isTouch = (e) => e.pointerType === "touch";

/**
 * Feeds the pointer lock, the locked mouse's motion, physical keys and the
 * device's orientation into GFX_INPUT.
 *
 * Motion is summed here and written once a frame, by `poll`, so a mouse that
 * reports a thousand times a second takes one record. A full ring takes no
 * record: the sum waits here for the next frame, and none of it is lost.
 *
 * The browser gives a pointer lock and iOS the orientation permission only
 * inside a user gesture, so `gesture` asks for both, from a press or the end
 * of one.
 *
 * @param options.canvas what the lock is taken on
 * @param options.lock gives GFX_POINTER_LOCK's one word, 1 while the program
 *   asks for the pointer, or null
 * @param options.orientation true when the page lets the program read the
 *   device's angles
 * @param options.stamp gives the time word of the record an event brings
 * @param options.push writes one record after every kept one, false when the
 *   ring is full
 * @param options.keep writes one record, or keeps it under a name until it fits
 * @param options.modifiers the modifier bits of a key event
 * @param options.onEvent called when `poll` has something to write, so a
 *   waiting loop draws
 */
export const createGfxLook = ({
  canvas,
  lock,
  orientation,
  stamp = () => undefined,
  push,
  keep,
  modifiers,
  onEvent,
}) => {
  /** The positions the program was told are down. */
  const down = new Set();
  /** Motion not yet written, in 1/256 pixel, with its fraction. */
  let dx = 0;
  let dy = 0;
  let locked = false;
  /** A lock was asked for and the browser has not answered. */
  let asking = false;
  /** The lock ended while a button may be held: its release is no new click. */
  let spent = false;
  let closed = false;
  /** The newest angles, and whether they are still to be written. */
  let angles = null;
  let turned = false;
  let permission = orientation ? "ask" : "off";

  const wanted = () => lock()?.[0] === 1;
  const holdsLock = () => (canvas.getRootNode?.() ?? globalThis.document)?.pointerLockElement === canvas;

  const letGo = () => {
    if (holdsLock()) {
      globalThis.document?.exitPointerLock?.();
    }
  };

  const motion = () => {
    const x = Math.trunc(within(dx, MOTION_LIMIT));
    const y = Math.trunc(within(dy, MOTION_LIMIT));
    if ((x !== 0 || y !== 0) && push(EVENT_MOTION, 0, 0, 0, 0, x, y)) {
      dx -= x;
      dy -= y;
    }
  };

  const release = (key, mods, at) => {
    if (down.delete(key)) {
      keep(`p:${key}`, [EVENT_PHYSICAL_KEY, key, 0, mods, ACTION_RELEASE, 0, 0, at]);
    }
  };
  const releaseAll = (e) => {
    for (const key of [...down]) {
      release(key, 0, stamp(e));
    }
  };
  const keyDown = (e) => {
    const key = KEY_POSITIONS.get(e.code);
    // macOS sends no keyup for a key pressed while Command is down, so its
    // press would never end. A repeat is no press: its key went down before
    // the page had the keyboard, or before a blur let it go.
    if (key === undefined || down.has(key) || e.repeat === true || (e.metaKey === true && !isMeta(key))) {
      return;
    }
    if (push(EVENT_PHYSICAL_KEY, key, 0, modifiers(e), ACTION_PRESS, 0, 0, stamp(e))) {
      down.add(key);
    }
  };
  const keyUp = (e) => {
    const key = KEY_POSITIONS.get(e.code);
    release(key, modifiers(e), stamp(e));
    // macOS sends no keyup for a key let go while Command is down, so all of
    // them are released with it. Elsewhere, a key still held when the Windows
    // or Super key is let go then reads as up until its next press.
    if (isMeta(key)) {
      releaseAll(e);
    }
  };

  // An older browser answers by an event, not a promise.
  const answered = () =>
    new Promise((resolve) => {
      for (const name of ["pointerlockchange", "pointerlockerror"]) {
        globalThis.document?.addEventListener?.(name, resolve, { once: true });
      }
    });
  const askLock = async () => {
    asking = true;
    try {
      await (canvas.requestPointerLock({ unadjustedMovement: true }) ?? answered());
    } catch (e) {
      // A system that cannot give raw motion refuses it by this name. A
      // plain lock still turns the camera, with the system's acceleration.
      if (e?.name === "NotSupportedError") {
        await canvas.requestPointerLock();
      }
    } finally {
      asking = false;
    }
    // Nobody is left to give back a lock that came after `close`.
    if (closed) {
      letGo();
    }
  };
  const lockChanged = () => {
    const now = holdsLock();
    if (now === locked) {
      return;
    }
    // The motion made under the lock comes before the record that ends it,
    // unless the ring is full: that motion then waits for the next poll and
    // follows the record, with none of it lost.
    motion();
    locked = now;
    spent = !locked;
    if (locked) {
      canvas.addEventListener?.(motionEvent, moved);
    } else {
      canvas.removeEventListener?.(motionEvent, moved);
    }
    keep("lock", [EVENT_LOCK, 0, 0, 0, 0, locked ? 1 : 0, 0]);
  };
  const moved = (e) => {
    if (!locked || isTouch(e)) {
      return;
    }
    dx += within(finite(e.movementX) * FIXED, MOTION_LIMIT);
    dy += within(finite(e.movementY) * FIXED, MOTION_LIMIT);
    onEvent();
  };
  // pointerrawupdate comes as the mouse reports and pointermove once a
  // frame, so the raw event has the newest motion when a frame starts.
  const motionEvent = "onpointerrawupdate" in canvas ? "pointerrawupdate" : "pointermove";

  const turn = (e) => {
    if (![e.alpha, e.beta, e.gamma].every(Number.isFinite)) {
      return;
    }
    const screen = finite(globalThis.screen?.orientation?.angle ?? globalThis.orientation);
    const next = [
      Math.round(((screen % FULL_TURN) + FULL_TURN) % FULL_TURN),
      ...[e.alpha, e.beta, e.gamma].map((angle) => Math.round(within(angle, FULL_TURN) * FIXED)),
    ];
    if (angles?.every((angle, i) => angle === next[i])) {
      return;
    }
    angles = next;
    turned = true;
    onEvent();
  };
  const hearTurns = () => {
    permission = "granted";
    globalThis.addEventListener?.("deviceorientation", turn);
  };
  // Async, so that a browser that throws here reads as one that rejects.
  const requestTurns = async () => globalThis.DeviceOrientationEvent.requestPermission();
  const askOrientation = async () => {
    permission = "asking";
    const answer = await requestTurns().catch(() => "ask");
    // A rejection means the browser saw no gesture, and the next may do. An
    // answer that comes after `close` is not acted on.
    if (permission === "asking") {
      permission = answer;
      if (answer === "granted") {
        hearTurns();
      }
    }
  };
  if (permission === "ask" && typeof globalThis.DeviceOrientationEvent?.requestPermission !== "function") {
    hearTurns();
  }

  /** Gives the pointer back once the program stops asking for it. */
  const after = () => {
    if (locked && !wanted()) {
      letGo();
    }
  };
  return {
    /** Registers the listeners through `on`, which also takes them off again. */
    listen(on) {
      on(canvas, "keydown", keyDown);
      on(canvas, "keyup", keyUp);
      on(canvas, "blur", releaseAll);
      on(globalThis.document, "pointerlockchange", lockChanged);
    },
    /** Asks for what only a user gesture may ask for: the lock and the orientation. */
    gesture(e) {
      if (permission === "ask") {
        askOrientation();
      }
      if (e.type !== "pointerup") {
        spent = false;
      }
      if (wanted() && !locked && !asking && !spent && !isTouch(e)) {
        // Refused outside a gesture, or for a second after Escape: the next click asks again.
        askLock().catch(() => {});
      }
    },
    /** Whether the locked mouse's motion stands in for `e`'s pointer record. */
    move: (e) => locked && !isTouch(e),
    /** Writes the frame's motion and angles, before the program reads its input. */
    poll() {
      motion();
      if (turned) {
        const [screen, alpha, beta, gamma] = angles;
        turned = !push(EVENT_ORIENTATION, screen, alpha, 0, 0, beta, gamma);
      }
    },
    after,
    /** Gives the pointer back and stops listening to the device. */
    close() {
      canvas.removeEventListener?.(motionEvent, moved);
      globalThis.removeEventListener?.("deviceorientation", turn);
      permission = "off";
      closed = true;
      letGo();
    },
  };
};
