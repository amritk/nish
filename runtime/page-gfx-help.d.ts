/**
 * The screen a page shows a viewer whose browser cannot run its game for lack
 * of WebGPU: how to turn it on where this browser can run it, and which
 * browsers run it where this one cannot. It serves `nish/page/gfx`,
 * `nish/page/game` and `nish/page/frame` alike. A page imports this module only
 * once `gfxSupport`, or a start, has refused, so a page that runs never
 * fetches it.
 */

import type { GfxUnsupportedReason } from "./page-gfx.js";

/** One thing for the viewer to do. */
export interface GfxHelpStep {
  /** What to do. */
  text: string;
  /**
   * The address or setting the step names, to copy: a page may not link to a
   * browser's own pages. "" when there is none.
   */
  copy: string;
}

/** A browser that runs WebGPU without a setting. */
export interface GfxHelpBrowser {
  /** The browser's name. */
  browser: string;
  /** The first major version that does. */
  version: string;
  /** The systems and hardware it does on. */
  system: string;
  /** Whether the viewer's own system is one of them. */
  here: boolean;
}

/** What the screen says. */
export interface GfxHelp {
  /**
   * "enable" where an update or a setting may give this browser WebGPU,
   * "insecure" where the page needs an https address, and "unsupported" where
   * the viewer needs another browser.
   */
  kind: "enable" | "insecure" | "unsupported";
  /** The heading. */
  title: string;
  /** The line under it. */
  lead: string;
  /** What to do, in order; empty when `kind` is "unsupported". */
  steps: GfxHelpStep[];
  /** The browsers that run WebGPU, those for the viewer's own system first. */
  browsers: GfxHelpBrowser[];
}

/**
 * The words the screen shows, for a page that draws its own. They are advice
 * by user agent, which names no GPU, so a step may not apply to every machine.
 *
 * @param reason - why the game cannot run
 * @param userAgent - the page's `navigator.userAgent`
 * @param touchPoints - the page's `navigator.maxTouchPoints`, which tells an
 *   iPad from a Mac; 0 when left out
 * @returns the screen's words
 */
export declare function gfxHelpOf(
  reason: GfxUnsupportedReason,
  userAgent: string,
  touchPoints?: number
): GfxHelp;

/**
 * Fills `target` with the screen, in place of what it held: a heading, the
 * numbered steps, a button that reloads the page, and the browsers that run
 * WebGPU. Its elements carry `gfx-help-*` classes and no style of their own.
 *
 * @param target - the element to fill
 * @param support - what `gfxSupport` answered, or what `startGfx`, `startGame` or `createPresenter` threw
 * @returns the words shown
 */
export declare function showGfxHelp(
  target: HTMLElement,
  support: { reason: GfxUnsupportedReason }
): GfxHelp;
