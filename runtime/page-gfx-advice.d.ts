/**
 * What a page says to a viewer whose browser cannot run a nish/gfx game.
 * `nish/page/gfx` imports it for `gfxSupport`'s and `startGfx`'s `advice`; a
 * page imports it itself only to word its own message.
 */

import type { GfxUnsupportedReason } from "./page-gfx.js";

/** The browser family `gfxUnsupportedAdvice` words its advice for. */
export type GfxBrowser = "firefox-linux" | "firefox-android" | "firefox" | "apple" | "chromium" | "other";

/**
 * The browser family a page's no-WebGPU advice is worded for. It decides only
 * the wording: support is tested by asking the browser, never by family.
 *
 * @param userAgent - the page's `navigator.userAgent`
 * @returns the family
 */
export declare function gfxBrowserOf(userAgent: string): GfxBrowser;

/**
 * What a page tells its viewer when a nish/gfx game cannot run: what is
 * missing, then what the viewer can do about it in the browser `userAgent`
 * names.
 *
 * @param reason - why the game cannot run
 * @param userAgent - the page's `navigator.userAgent`
 * @returns one or two sentences, or "" for any other reason
 */
export declare function gfxUnsupportedAdvice(reason: GfxUnsupportedReason, userAgent: string): string;
