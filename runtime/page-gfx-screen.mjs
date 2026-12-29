// A game's screen: filling it for `App.fullscreen`, the wake lock
// `App.keepAwake` asks for, the landscape lock `App.landscape` asks for, and
// how much of each edge of the canvas the phone covers, as
// std/gfx/input.ts's GFX_SAFE_EDGES. nish/page/gfx imports this file for a
// game that sets `keepAwake` or `fullscreen`, without which `landscape` does
// nothing, or whose layout has GFX_SAFE_EDGES, and no other page requests it.
// Plain ECMAScript importing nothing; every browser object is read from
// `globalThis` when it is used.

// Laid over the viewport and never seen: its padding is what the phone
// covers, in CSS pixels, which only a style can read.
const PROBE_STYLE =
  "position:fixed;inset:0;visibility:hidden;pointer-events:none;box-sizing:border-box;padding:" +
  ["top", "right", "bottom", "left"].map((side) => `env(safe-area-inset-${side},0px)`).join(" ");

/** A computed length's CSS pixels, 0 for one that is not a positive number of them. */
const pixels = (length) => {
  const n = Number.parseFloat(length);
  return n > 0 && Number.isFinite(n) ? n : 0;
};

/** Drops a browser's answer, and its refusal. */
const quiet = (answer) => {
  Promise.resolve(answer).catch(() => {});
};

/**
 * Fills the screen, keeps it on, turns it and measures its covered edges, for
 * as long as the game runs. A browser without one of the four, or that
 * refuses it, changes nothing.
 *
 * @param options.canvas the game's canvas
 * @param options.edges gives GFX_SAFE_EDGES's four words, or null
 * @param options.fullscreen whether a press or a tap fills the screen with the canvas
 * @param options.keepAwake whether to hold a screen wake lock while the page shows
 * @param options.landscape whether to hold the screen in landscape while the canvas fills it
 * @param options.onEvent called when an edge changed, so a waiting loop draws
 */
export const createGfxScreen = ({ canvas, edges, fullscreen, keepAwake, landscape, onEvent }) => {
  let closed = false;
  /** The wake lock held; the browser drops it as the page hides. */
  let awake = null;
  /** A wake lock was asked for and the browser has not answered. */
  let asking = false;
  /** The landscape lock was asked for since the canvas last filled the screen. */
  let turned = false;
  let probe = null;

  const stayAwake = async () => {
    if (closed || asking || (awake && !awake.released)) {
      return;
    }
    if (globalThis.document?.visibilityState === "hidden") {
      return;
    }
    asking = true;
    try {
      awake = await globalThis.navigator?.wakeLock?.request("screen");
      // The game may have stopped before the browser answered.
      if (closed) {
        quiet(awake?.release?.());
      }
    } catch {
      awake = null;
    }
    asking = false;
  };

  const fills = () => (canvas.getRootNode?.() ?? globalThis.document)?.fullscreenElement === canvas;

  // A mouse's press activates the page, and a touch or a pen only where it ends.
  const fill = (mouse) => (e) => {
    if (((e.pointerType ?? "mouse") === "mouse") === mouse && !fills()) {
      quiet(canvas.requestFullscreen?.());
    }
  };

  const letTurn = () => {
    try {
      globalThis.screen?.orientation?.unlock?.();
    } catch {
      // A browser with no lock to give back.
    }
  };

  // A browser locks only a page in full screen, and drops the lock with it.
  const turn = async () => {
    if (closed || !fills()) {
      turned = false;
      return;
    }
    if (turned) {
      return;
    }
    turned = true;
    try {
      await globalThis.screen?.orientation?.lock?.("landscape");
      if (closed) {
        letTurn();
      }
    } catch {
      // The screen turns as the player holds it.
    }
  };

  /** What covers each edge of the canvas, in its own pixels: left, top, right, bottom. */
  const covered = () => {
    const box = canvas.getBoundingClientRect?.();
    const style = probe === null ? null : globalThis.getComputedStyle?.(probe);
    if (!style || !(box?.width > 0 && box?.height > 0)) {
      return [0, 0, 0, 0];
    }
    const view = probe.getBoundingClientRect();
    // From the canvas's edge to the end of the covered strip, in the
    // canvas's pixels; none where the strip stops short of the canvas.
    const side = (inset, past, length, size) =>
      inset === 0 ? 0 : Math.round((Math.min(Math.max(inset + past, 0), length) * size) / length);
    return [
      side(pixels(style.paddingLeft), view.left - box.left, box.width, canvas.width),
      side(pixels(style.paddingTop), view.top - box.top, box.height, canvas.height),
      side(pixels(style.paddingRight), box.right - view.right, box.width, canvas.width),
      side(pixels(style.paddingBottom), box.bottom - view.bottom, box.height, canvas.height),
    ];
  };

  const measure = () => {
    const words = closed ? null : edges();
    if (words === null) {
      return;
    }
    const now = covered();
    if (now.some((n, i) => n !== words[i])) {
      words.set(now);
      onEvent();
    }
  };

  const listen = (on) => {
    const doc = globalThis.document;
    if (fullscreen) {
      on(canvas, "pointerdown", fill(true));
      on(canvas, "pointerup", fill(false));
    }
    if (keepAwake) {
      on(doc, "visibilitychange", stayAwake);
      // A browser may give the lock only in a gesture, and may take it back
      // while the page shows, as it does on a low battery.
      on(canvas, "pointerdown", stayAwake);
      on(canvas, "pointerup", stayAwake);
      on(canvas, "keydown", stayAwake);
      stayAwake();
    }
    if (landscape) {
      on(doc, "fullscreenchange", turn);
      turn();
    }
    const home = doc?.body ?? doc?.documentElement;
    if (edges() !== null && typeof home?.append === "function") {
      probe = doc.createElement("div");
      probe.style.cssText = PROBE_STYLE;
      home.append(probe);
      // A half turn swaps the edges and resizes nothing.
      on(globalThis, "resize", measure);
      on(globalThis, "orientationchange", measure);
      on(globalThis.screen?.orientation, "change", measure);
      on(doc, "fullscreenchange", measure);
      on(doc, "scroll", measure);
    }
    measure();
  };

  const close = () => {
    closed = true;
    quiet(awake?.release?.());
    if (turned) {
      letTurn();
    }
    probe?.remove();
  };

  return { listen, measure, close };
};
